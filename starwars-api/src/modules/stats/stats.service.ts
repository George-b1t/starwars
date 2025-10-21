import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QueryLog } from './entities/query-log.entity';
import { StatSnapshot } from './entities/stat-snapshot.entity';

type ModuleName = 'people' | 'films';
type KindName = 'list' | 'detail';

export interface StatsPayload {
  topQueries: Array<{ term: string; count: number; pct: number }>;
  avgDurationMs: number;
  popularHourUTC: number;
  totals: { count: number; byModule: Record<string, number> };
}

const TOP_N_TERMS = 5;

interface RecordQueryInput {
  module: ModuleName;
  kind: KindName;
  search?: string;
  id?: string;
  durationMs: number;
  at: string;
}

@Injectable()
export class StatsService {
  constructor(
    @InjectRepository(QueryLog) private readonly logsRepo: Repository<QueryLog>,
    @InjectRepository(StatSnapshot)
    private readonly snapsRepo: Repository<StatSnapshot>,
  ) {}

  async recordQuery(data: RecordQueryInput) {
    const log = this.logsRepo.create({
      module: data.module,
      kind: data.kind,
      search: this.normalizeTerm(data.search),
      durationMs: data.durationMs,
      createdAt: new Date(data.at),
    });
    await this.logsRepo.save(log);
  }

  async recompute() {
    const all = await this.fetchAllLogs();
    const payload = this.buildPayload(all);
    const snap = this.snapsRepo.create({ payload });
    return this.snapsRepo.save(snap);
  }

  async latest(): Promise<StatsPayload> {
    const last = await this.snapsRepo
      .createQueryBuilder('s')
      .orderBy('s.computedAt', 'DESC')
      .getOne();

    if (last) return last.payload;

    const created = await this.recompute();
    return created.payload;
  }

  private async fetchAllLogs(): Promise<QueryLog[]> {
    return this.logsRepo.createQueryBuilder('l').getMany();
  }

  private buildPayload(all: QueryLog[]): StatsPayload {
    const total = all.length;

    if (total === 0) {
      return {
        topQueries: [],
        avgDurationMs: 0,
        popularHourUTC: 0,
        totals: { count: 0, byModule: {} },
      };
    }

    const topQueries = this.computeTopQueries(all, TOP_N_TERMS, total);
    const avgDurationMs = this.computeAvgDuration(all);
    const popularHourUTC = this.computePopularHourUTC(all);
    const byModule = this.countByModule(all);

    return {
      topQueries,
      avgDurationMs,
      popularHourUTC,
      totals: { count: total, byModule },
    };
  }

  private computeTopQueries(all: QueryLog[], topN: number, totalLogs: number) {
    const counts = new Map<string, number>();

    for (const l of all) {
      const term = this.normalizeTerm(l.search);
      if (!term) continue;
      counts.set(term, (counts.get(term) ?? 0) + 1);
    }

    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, topN)
      .map(([term, count]) => ({
        term,
        count,
        pct: Number(((100 * count) / totalLogs).toFixed(2)),
      }));
  }

  private computeAvgDuration(all: QueryLog[]) {
    const sum = all.reduce((acc, l) => acc + l.durationMs, 0);
    return Math.round(sum / all.length);
  }

  private computePopularHourUTC(all: QueryLog[]) {
    const buckets = new Array<number>(24).fill(0);
    for (const l of all) {
      const h = l.createdAt.getUTCHours();
      buckets[h]++;
    }
    let bestHour = 0;
    let bestCount = -1;
    for (let h = 0; h < 24; h++) {
      if (buckets[h] > bestCount) {
        bestCount = buckets[h];
        bestHour = h;
      }
    }
    return bestHour;
  }

  private countByModule(all: QueryLog[]) {
    const out: Record<string, number> = {};
    for (const l of all) {
      out[l.module] = (out[l.module] ?? 0) + 1;
    }
    return out;
  }

  private normalizeTerm(term?: string | null) {
    return (term ?? '').toString().trim().toLowerCase();
  }
}
