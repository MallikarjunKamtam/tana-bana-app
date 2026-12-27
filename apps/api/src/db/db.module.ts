import {
  Global,
  Injectable,
  Module,
  type OnModuleDestroy,
} from '@nestjs/common';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { env } from '../config/env.js';
import * as schema from './schema.js';

/** Injection token for the Drizzle database. Use `@Inject(DB)`. */
export const DB = Symbol('DB');
export type Db = NodePgDatabase<typeof schema>;

@Injectable()
class DbPool implements OnModuleDestroy {
  // pg connects on the first query, so creating the pool needs no database.
  readonly pool = new pg.Pool({ connectionString: env.DATABASE_URL });

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}

@Global()
@Module({
  providers: [
    DbPool,
    {
      provide: DB,
      inject: [DbPool],
      useFactory: (holder: DbPool): Db =>
        drizzle({ client: holder.pool, schema }),
    },
  ],
  exports: [DB],
})
export class DbModule {}
