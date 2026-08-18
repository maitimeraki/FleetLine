import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = process.env.API_PORT || 3001;

  await app.listen(port);
  console.log(`✅ Relay API listening on port ${port}`);
}

bootstrap().catch((err) => {
  console.error('❌ API bootstrap failed:', err);
  process.exit(1);
});
