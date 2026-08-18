import { Module } from '@nestjs/common';
import { initializeDatabase } from './db/index.js';
import { AppController } from './app.controller.js';
import { AuthModule } from './auth/auth.module.js';

@Module({
  imports: [AuthModule],
  controllers: [AppController],
  providers: [],
})
export class AppModule {
  constructor() {
    initializeDatabase();
  }
}
