import {
  Controller,
  Get,
  Inject,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { HealthResponse } from '@app/shared';
import { sql } from 'drizzle-orm';
import { DB, type Db } from '../db/db.module.js';

@Controller('health')
export class HealthController {
  constructor(@Inject(DB) private readonly db: Db) {}

  /** Is the API process up? */
  @Get()
  check(): HealthResponse {
    return { status: 'ok', service: 'api', time: new Date().toISOString() };
  }

  /** Can the API reach Postgres? */
  @Get('db')
  async checkDb(): Promise<HealthResponse> {
    const time = new Date().toISOString();
    try {
      await this.db.execute(sql`select 1`);
    } catch {
      throw new ServiceUnavailableException({
        status: 'down',
        service: 'db',
        time,
      } satisfies HealthResponse);
    }
    return { status: 'ok', service: 'db', time };
  }
}
