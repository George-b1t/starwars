import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';

import { QueryLog } from './entities/query-log.entity';
import { StatSnapshot } from './entities/stat-snapshot.entity';
import { StatsService } from './stats.service';
import { StatsController } from './stats.controller';
import { StatsCronProcessor, StatsProcessor } from './stats.processor';

@Module({
  imports: [
    TypeOrmModule.forFeature([QueryLog, StatSnapshot]),
    BullModule.registerQueue({ name: 'query-log' }),
    BullModule.registerQueue({ name: 'stats' }),
  ],
  providers: [StatsService, StatsProcessor, StatsCronProcessor],
  controllers: [StatsController],
  exports: [StatsService],
})
export class StatsModule {}
