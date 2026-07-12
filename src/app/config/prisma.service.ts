import { PrismaClient } from '@prisma/client';
import { Injectable } from '#core/decorators/injectable.decorator.js';
import { OnModuleInit, OnModuleDestroy } from '#core/module/module.js';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
