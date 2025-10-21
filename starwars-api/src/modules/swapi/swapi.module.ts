import { Module } from '@nestjs/common';
import { SwapiService } from './swapi.service';
import { SwapiController } from './swapi.controller';
import { BullModule } from '@nestjs/bullmq';

@Module({
  imports: [BullModule.registerQueue({ name: 'query-log' })],
  controllers: [SwapiController],
  providers: [SwapiService],
  exports: [SwapiService],
})
export class SwapiModule {}
