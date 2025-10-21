import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { ScheduleModule } from '@nestjs/schedule';
import { BullModule } from '@nestjs/bullmq';
import { TypeOrmModule } from '@nestjs/typeorm';

import { SwapiModule } from './modules/swapi/swapi.module';
import { StatsModule } from './modules/stats/stats.module';
import { CacheModule } from '@nestjs/cache-manager';

@Module({
  imports: [
    SwapiModule,
    StatsModule,

    ConfigModule.forRoot({ isGlobal: true }),
    HttpModule.register({ global: true }),
    ScheduleModule.forRoot(),

    CacheModule.register({
      isGlobal: true,
      ttl: 20,
      max: 500,
    }),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => ({
        connection: {
          host: cfg.get('REDIS_HOST'),
          port: Number(cfg.get('REDIS_PORT') ?? 6379),
        },
      }),
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => ({
        type: 'sqlite',
        database: cfg.get('DB_PATH') ?? './data/app.db',
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),
  ],
})
export class AppModule {}
