import { ServiceUnavailableException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { healthResponseSchema } from '@app/shared';
import { DB } from '../db/db.module.js';
import { HealthController } from './health.controller.js';

async function controllerWith(execute: () => Promise<unknown>) {
  const moduleRef = await Test.createTestingModule({
    controllers: [HealthController],
    providers: [{ provide: DB, useValue: { execute } }],
  }).compile();
  return moduleRef.get(HealthController);
}

describe('HealthController', () => {
  it('says the API is up', async () => {
    const controller = await controllerWith(async () => []);
    const answer = controller.check();
    expect(healthResponseSchema.parse(answer)).toMatchObject({
      status: 'ok',
      service: 'api',
    });
  });

  it('says the database is up when the query works', async () => {
    const controller = await controllerWith(async () => []);
    await expect(controller.checkDb()).resolves.toMatchObject({
      status: 'ok',
      service: 'db',
    });
  });

  it('answers 503 when the database cannot be reached', async () => {
    const controller = await controllerWith(async () => {
      throw new Error('connection refused');
    });
    await expect(controller.checkDb()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
