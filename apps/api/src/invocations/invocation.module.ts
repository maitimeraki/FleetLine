import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { RabbitMQModule } from '../rabbitmq/rabbitmq.module.js';
import { InvocationService } from './invocation.service.js';
import { InvocationController } from './invocation.controller.js';
import Redis from 'ioredis';

@Module({
  imports: [AuthModule, RabbitMQModule],
  providers: [
    InvocationService,
    {
      provide: 'REDIS_CLIENT',
      useFactory: () => {
        const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
        return new Redis(redisUrl);
      },
    },
    {
      provide: 'RABBITMQ_PUBLISHER',
      useFactory: (rabbitMQService) => ({
        publish: (queue: string, message: any) => rabbitMQService.publish(queue, message),
      }),
      inject: ['RABBITMQ_SERVICE'],
    },
  ],
  controllers: [InvocationController],
  exports: [InvocationService],
})
export class InvocationModule {}
