import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable validation pipes globally
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Enable CORS
  app.enableCors();

  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle('Clinic Scheduling API')
    .setDescription(
      `
      A comprehensive clinic scheduling system that handles complex appointment scheduling scenarios
      including parallel services, multiple doctors, clinical/non-clinical services, and real-time
      availability calculation.

      ## Features
      - **Complex Scheduling Logic**: Handles multiple doctors, services, and appointment types
      - **Parallel Services**: Support for services that can handle multiple patients simultaneously
      - **Clinical vs Non-Clinical**: Different logic for services requiring doctors vs. those that don't
      - **Buffer Time Management**: Configurable buffer time between appointments
      - **Real-time Availability**: Calculate available slots considering all constraints
      - **Doctor Schedules**: Individual doctor working hours and availability
      - **Appointment Management**: Full CRUD operations for appointments
      - **Exception Handling**: Support for holidays, breaks, and special closures

      ## Authentication
      Currently, all endpoints are public. In a production environment, implement proper authentication.

      ## Rate Limiting
      Consider implementing rate limiting for production use.
    `,
    )
    .setVersion('1.0.0')
    .setContact(
      'Clinic Scheduling Team',
      'https://github.com/mo7ammadSale7/clinic-scheduling',
      'mo.alsaleh.othman@gmail.com',
    )
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    .addTag('clinics', 'Clinic management operations')
    .addTag('doctors', 'Doctor management and scheduling')
    .addTag('services', 'Service management and configuration')
    .addTag('appointments', 'Appointment booking and management')
    .addTag('scheduling', 'Core scheduling and availability logic')
    .addServer('http://localhost:3000', 'Development server')
    .addServer('https://api.clinic-scheduling.com', 'Production server')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'Clinic Scheduling API Documentation',
    customfavIcon: '/favicon.ico',
    customJs: [
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui-bundle.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui-standalone-preset.min.js',
    ],
    customCssUrl: [
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui.min.css',
    ],
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      filter: true,
      showExtensions: true,
      showCommonExtensions: true,
    },
  });

  await app.listen(process.env.PORT ?? 3000);
  console.log(
    `🚀 Application is running on: http://localhost:${process.env.PORT ?? 3000}`,
  );
  console.log(
    `📚 API Documentation available at: http://localhost:${process.env.PORT ?? 3000}/api/docs`,
  );
}
bootstrap().catch((error) => {
  console.error('Application failed to start:', error);
  process.exit(1);
});
