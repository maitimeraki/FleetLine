import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import { initializeSentry } from './observability/sentry.js';
import { RedactingLogger } from './observability/logger.js';

async function bootstrap() {
  initializeSentry();

  const app = await NestFactory.create(AppModule);
  app.useLogger(new RedactingLogger());
  const port = process.env.API_PORT || 3001;

  // CORS: Whitelist known origins only
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000').split(',');
  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 3600,
  });

  // Security headers with CSP
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: ["'self'", 'https://accounts.google.com', 'https://github.com', 'https://*.supabase.co'],
        },
      },
      hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
      noSniff: true,
      xssFilter: true,
    })
  );

  // HTTPS redirect in production
  if (process.env.NODE_ENV === 'production') {
    app.use((req: any, res: any, next: any) => {
      if (req.header('x-forwarded-proto') !== 'https') {
        return res.redirect(301, `https://${req.header('host')}${req.url}`);
      }
      next();
    });
  }

  // Setup Swagger/OpenAPI documentation
  try {
    const config = new DocumentBuilder()
      .setTitle('Relay Control Plane')
      .setDescription('Governed execution layer for workflows')
      .setVersion('1.0.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
        'bearer'
      )
      .build();

    const document = SwaggerModule.createDocument(app, config, {
      ignoreGlobalPrefix: false,
    });
    SwaggerModule.setup('api/docs', app, document);
    console.log(`📚 API documentation available at http://localhost:${port}/api/docs`);
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.warn('⚠️  Swagger setup failed, continuing without docs:', errorMsg);
    console.error('Debug info:', err);
  }

  await app.listen(port);
  console.log(`✅ Relay API listening on port ${port}`);
}

bootstrap().catch((err) => {
  console.error('❌ API bootstrap failed:', err);
  process.exit(1);
});
