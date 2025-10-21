import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('stat_snapshots')
export class StatSnapshot {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn()
  computedAt: Date;

  @Column({ type: 'simple-json' })
  payload: {
    topQueries: Array<{ term: string; count: number; pct: number }>;
    avgDurationMs: number;
    popularHourUTC: number;
    totals: { count: number; byModule: Record<string, number> };
  };
}
