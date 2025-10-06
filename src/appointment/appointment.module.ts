import { Module } from '@nestjs/common';
import { AppointmentService } from './appointment.service';
import { AppointmentController } from './appointment.controller';
import { AppointmentValidationService } from './appointment-validation.service';
import { ConflictDetectionService } from '../scheduling/conflict-detection.service';
import { EdgeCaseHandlerService } from '../scheduling/edge-case-handler.service';

@Module({
  controllers: [AppointmentController],
  providers: [
    AppointmentService,
    AppointmentValidationService,
    ConflictDetectionService,
    EdgeCaseHandlerService,
  ],
  exports: [
    AppointmentService,
    AppointmentValidationService,
    ConflictDetectionService,
    EdgeCaseHandlerService,
  ],
})
export class AppointmentModule {}
