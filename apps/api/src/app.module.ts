import { Module, MiddlewareConsumer } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { initializeDatabase } from './db/index.js';
import { AppController } from './app.controller.js';
import { AuthModule } from './auth/auth.module.js';
import { CapabilitiesModule } from './capabilities/capabilities.module.js';
import { RabbitMQModule } from './rabbitmq/rabbitmq.module.js';
import { InvocationModule } from './invocations/invocation.module.js';
import { ApprovalModule } from './approvals/approval.module.js';
import { RedactionMiddleware } from './observability/redaction.middleware.js';

@Module({
  imports: [
    ConfigModule.forRoot(),
    ThrottlerModule.forRoot([
      {
        name: 'global',
        ttl: 60000,
        limit: 100,
      },
      {
        name: 'auth',
        ttl: 60000,
        limit: 5,
      },
    ]),
    AuthModule,
    CapabilitiesModule,
    RabbitMQModule,
    InvocationModule,
    ApprovalModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {
  constructor() {
    initializeDatabase();
  }

  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RedactionMiddleware).forRoutes('*');
  }
}
