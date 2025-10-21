import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Index,
} from 'typeorm';

@Entity('query_logs')
export class QueryLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ type: 'text' })
  module: 'people' | 'films';

  @Index()
  @Column({ type: 'text' })
  kind: 'list' | 'detail';

  @Index()
  @Column({ type: 'text', default: '' })
  search: string;

  @Column({ type: 'integer' })
  durationMs: number;

  @CreateDateColumn()
  createdAt: Date;
}
