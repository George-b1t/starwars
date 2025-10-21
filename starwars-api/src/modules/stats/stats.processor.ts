import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { StatsService } from './stats.service';

@Processor('query-log')
export class StatsProcessor extends WorkerHost implements OnModuleInit {
  private readonly logger = new Logger(StatsProcessor.name);

  constructor(
    private readonly stats: StatsService,
    @InjectQueue('stats') private readonly statsQueue: Queue,
  ) {
    super();
  }

  async onModuleInit() {
    await this.statsQueue.add(
      'recompute',
      {},
      {
        jobId: 'recompute',
        repeat: { every: 30 * 1000 },
        removeOnComplete: true,
        removeOnFail: true,
      },
    );
  }

  async process(job: Job) {
    if (job.name === 'record') {
      await this.stats.recordQuery(job.data);
      return;
    }
  }
}

@Processor('stats')
@Injectable()
export class StatsCronProcessor extends WorkerHost {
  private readonly logger = new Logger(StatsCronProcessor.name);

  constructor(private readonly stats: StatsService) {
    super();
  }

  async process(job: Job) {
    if (job.name === 'recompute') {
      const snap = await this.stats.recompute();
      this.logger.log(`Stats recomputed at ${snap.computedAt.toISOString()}`);
    }
  }
}
