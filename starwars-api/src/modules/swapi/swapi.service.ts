import { HttpService } from '@nestjs/axios';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { map, retry, timeout } from 'rxjs/operators';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import type { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';

function pLimit(concurrency: number) {
  let active = 0;
  const queue: Array<() => void> = [];

  const next = () => {
    active--;
    if (queue.length) queue.shift()!();
  };

  return async function runWithLimit<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const run = () => {
        active++;
        fn()
          .then((v) => {
            resolve(v);
            next();
          })
          .catch((e: Error) => {
            reject(e);
            next();
          });
      };
      if (active < concurrency) run();
      else queue.push(run);
    });
  };
}

type ModuleKind = 'people' | 'films';

type PeopleMinimal = { url: string; id?: string; name?: string };
type FilmMinimal = { url: string; id?: string; title?: string };
type MinimalMeta = PeopleMinimal | FilmMinimal;

type SwapiPeople = {
  name: string;
  films: string[] | FilmMinimal[];
  url: string;
};

type SwapiFilm = {
  title: string;
  characters: string[] | PeopleMinimal[];
  url: string;
};

type SwapiListResponse<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

@Injectable()
export class SwapiService {
  private readonly logger = new Logger(SwapiService.name);

  private readonly baseUrl: string;
  private readonly httpRetryCount = 2;
  private readonly httpTimeoutMs = 4_000;
  private readonly httpRetryDelayMs = 250;
  private readonly concurrency = 5;
  private readonly cacheTTLms = 10 * 60 * 1_000;

  constructor(
    private readonly http: HttpService,
    private readonly cfg: ConfigService,
    @InjectQueue('query-log') private readonly logQueue: Queue,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {
    this.baseUrl =
      this.cfg.get<string>('SWAPI_BASE_URL') ?? 'https://swapi.dev/api';
  }

  private async requestJson<T>(url: string): Promise<T> {
    return firstValueFrom(
      this.http.get<T>(url).pipe(
        timeout({ each: this.httpTimeoutMs }),
        retry({ count: this.httpRetryCount, delay: this.httpRetryDelayMs }),
        map((res) => res.data),
      ),
    );
  }

  async list(module: ModuleKind, search?: string) {
    const url = new URL(`${this.baseUrl}/${module}/`);
    if (search) url.searchParams.set('search', search);

    const startedAt = Date.now();
    try {
      const data = await this.requestJson<
        SwapiListResponse<SwapiPeople | SwapiFilm>
      >(url.toString());
      this.logger.debug(`list ${module} (${search ?? 'no-search'}) ok`);
      return data;
    } finally {
      const durationMs = Date.now() - startedAt;
      await this.logQueue.add(
        'record',
        {
          module,
          kind: 'list',
          search: search ?? '',
          durationMs,
          at: new Date().toISOString(),
        },
        { removeOnComplete: 1000, removeOnFail: 1000 },
      );
    }
  }

  async detail(module: ModuleKind, id: string) {
    const url = `${this.baseUrl}/${module}/${id}/`;

    const startedAt = Date.now();
    try {
      const data = await this.requestJson<SwapiPeople | SwapiFilm>(url);

      if (module === 'people' && Array.isArray((data as SwapiPeople).films)) {
        (data as SwapiPeople).films = await this.expandUrls(
          (data as SwapiPeople).films as string[],
          'films',
        );
      } else if (
        module === 'films' &&
        Array.isArray((data as SwapiFilm).characters)
      ) {
        (data as SwapiFilm).characters = await this.expandUrls(
          (data as SwapiFilm).characters as string[],
          'people',
        );
      }

      this.logger.debug(`detail ${module}/${id} ok`);
      return data;
    } finally {
      const durationMs = Date.now() - startedAt;
      await this.logQueue.add(
        'record',
        {
          module,
          kind: 'detail',
          id,
          durationMs,
          at: new Date().toISOString(),
        },
        { removeOnComplete: 1000, removeOnFail: 1000 },
      );
    }
  }

  private async expandUrls(
    urls: string[],
    expectedKind: ModuleKind,
  ): Promise<MinimalMeta[]> {
    const unique = Array.from(new Set(urls)).filter(Boolean);
    const limit = pLimit(this.concurrency);

    const results = await Promise.allSettled(
      unique.map((u) => limit(() => this.fetchMinimalMeta(u, expectedKind))),
    );

    const byUrl = new Map<string, MinimalMeta>();
    results.forEach((res, idx) => {
      const u = unique[idx];
      if (res.status === 'fulfilled' && res.value) byUrl.set(u, res.value);
      else byUrl.set(u, { url: u });
    });

    return urls.map((u) => byUrl.get(u)!);
  }

  private async fetchMinimalMeta(
    url: string,
    expectedKind: ModuleKind,
  ): Promise<MinimalMeta> {
    const cacheKey = `swapi:min:${url}`;
    const cached = await this.cache.get<MinimalMeta>(cacheKey);
    if (cached) return cached;

    const data = await this.requestJson<Partial<SwapiPeople & SwapiFilm>>(
      url,
    ).catch((err) => {
      this.logger.warn(`expand failed for ${url}: ${err?.message ?? err}`);
      return null;
    });

    if (!data) return { url };

    const inferred: ModuleKind = url.includes('/people/') ? 'people' : 'films';

    if (inferred !== expectedKind) {
      this.logger.verbose(
        `Kind mismatch for ${url}: expected ${expectedKind}, got ${inferred}`,
      );
    }

    const idMatch = url.match(/\/(\d+)\/?$/);
    const id = idMatch?.[1];

    const minimal: MinimalMeta =
      inferred === 'people'
        ? { url, id, name: (data as SwapiPeople).name }
        : { url, id, title: (data as SwapiFilm).title };

    await this.cache.set(cacheKey, minimal, this.cacheTTLms);
    return minimal;
  }
}
