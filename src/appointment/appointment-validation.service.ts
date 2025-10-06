import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { ConflictDetectionService } from '../scheduling/conflict-detection.service';
import { EdgeCaseHandlerService } from '../scheduling/edge-case-handler.service';
import { addMinutes, format, parse, startOfDay, endOfDay } from 'date-fns';
import { Appointment, Prisma, Service } from '@prisma/client';

@Injectable()
export class AppointmentValidationService {
  constructor(
    private prisma: PrismaService,
    private conflictDetection: ConflictDetectionService,
    private edgeCaseHandler: EdgeCaseHandlerService,
  ) {}

  /**
   * Validates if an appointment can be created with the given parameters
   * @param dto - The appointment creation data
   * @throws BadRequestException if validation fails
   */
  async validateAppointmentCreation(dto: CreateAppointmentDto): Promise<void> {
    // 0. Validate edge cases first
    const edgeCaseValidation =
      await this.edgeCaseHandler.validateAppointmentEdgeCases(dto);
    if (!edgeCaseValidation.isValid) {
      throw new BadRequestException(
        `Edge case validation failed: ${edgeCaseValidation.errors.join(', ')}`,
      );
    }

    // Log warnings for edge cases
    if (edgeCaseValidation.warnings.length > 0) {
      console.warn(
        'Appointment edge case warnings:',
        edgeCaseValidation.warnings,
      );
    }

    // 1. Validate service exists
    const service = await this.prisma.service.findUnique({
      where: { id: dto.serviceId },
    });

    if (!service) {
      throw new NotFoundException(`Service with ID ${dto.serviceId} not found`);
    }

    // 2. Validate clinic exists
    const clinic = await this.prisma.clinic.findUnique({
      where: { id: dto.clinicId },
    });

    if (!clinic) {
      throw new NotFoundException(`Clinic with ID ${dto.clinicId} not found`);
    }

    // 3. Validate doctor requirements for clinical services
    if (service.isClinical && !dto.doctorId) {
      throw new BadRequestException(
        'Clinical service requires a doctor to be specified',
      );
    }

    // 4. Validate doctor exists (if provided)
    if (dto.doctorId) {
      const doctor = await this.prisma.doctor.findUnique({
        where: { id: dto.doctorId },
      });

      if (!doctor) {
        throw new NotFoundException(`Doctor with ID ${dto.doctorId} not found`);
      }

      // 5. Validate doctor belongs to the clinic
      if (doctor.clinicId !== dto.clinicId) {
        throw new BadRequestException(
          'Doctor does not belong to the specified clinic',
        );
      }

      // 6. Validate doctor provides the service
      const doctorService = await this.prisma.doctorService.findUnique({
        where: {
          doctorId_serviceId: {
            doctorId: dto.doctorId,
            serviceId: dto.serviceId,
          },
        },
      });

      if (!doctorService) {
        throw new BadRequestException('Doctor does not provide this service');
      }

      // 7. Validate doctor is working on the appointment date
      await this.validateDoctorSchedule(
        dto.doctorId,
        dto.date,
        dto.startTime,
        dto.endTime,
      );
    }

    // 8. Validate time slot is available using comprehensive conflict detection
    const conflictResult =
      await this.conflictDetection.checkAppointmentConflicts(dto);
    if (conflictResult.hasConflict) {
      throw new ConflictException(conflictResult.conflictDetails);
    }

    // 9. Validate time format and duration
    this.validateTimeFormat(dto.startTime, dto.endTime, service.duration);
  }

  /**
   * Validates if a doctor is working during the specified time
   */
  private async validateDoctorSchedule(
    doctorId: number,
    date: string,
    startTime: string,
    endTime: string,
  ): Promise<void> {
    const appointmentDate = new Date(date);
    const dayOfWeek = appointmentDate.getDay(); // 0 = Sunday, 1 = Monday, etc.

    const schedules = await this.prisma.doctorSchedule.findMany({
      where: {
        doctorId,
        dayOfWeek,
        isActive: true,
      },
    });

    if (schedules.length === 0) {
      throw new BadRequestException('Doctor is not working on this day');
    }

    // Check if the appointment time falls within any of the doctor's working hours
    const isWithinWorkingHours = schedules.some((schedule) => {
      return startTime >= schedule.startTime && endTime <= schedule.endTime;
    });

    if (!isWithinWorkingHours) {
      throw new BadRequestException(
        `Appointment time (${startTime}-${endTime}) is outside doctor's working hours`,
      );
    }
  }

  /**
   * Validates if the time slot is available for booking
   * Uses a more robust approach with row-level locking to prevent race conditions
   */
  private async validateSlotAvailability(
    dto: CreateAppointmentDto,
    service: any,
  ): Promise<void> {
    const appointmentDate = new Date(dto.date);
    const startOfDayDate = startOfDay(appointmentDate);
    const endOfDayDate = endOfDay(appointmentDate);

    // Use a transaction with row-level locking to prevent race conditions
    const hasConflict = await this.prisma.$transaction(async (tx) => {
      // Get existing appointments with row-level locking
      const whereClause: Prisma.AppointmentWhereInput = {
        serviceId: dto.serviceId,
        date: {
          gte: startOfDayDate,
          lte: endOfDayDate,
        },
        status: {
          not: 'CANCELLED',
        },
      };

      // For clinical services, also filter by doctor
      if (dto.doctorId) {
        whereClause.doctorId = dto.doctorId;
      }

      // For non-clinical services, filter by clinic
      if (dto.clinicId) {
        whereClause.clinicId = dto.clinicId;
      }

      // Use findMany with FOR UPDATE to lock the rows
      const existingAppointments = await tx.appointment.findMany({
        where: whereClause,
        // Note: Prisma doesn't support FOR UPDATE directly, but the transaction
        // provides isolation. For true row-level locking, we'd need raw SQL.
      });

      // Check for conflicts
      return this.checkTimeConflict(
        dto.startTime,
        dto.endTime,
        existingAppointments,
        service,
      );
    });

    if (hasConflict) {
      throw new ConflictException('Time slot is not available');
    }
  }

  /**
   * Checks if there's a time conflict with existing appointments
   */
  private checkTimeConflict(
    startTime: string,
    endTime: string,
    existingAppointments: Appointment[],
    service: Service,
  ): boolean {
    if (service.isParallel) {
      // For parallel services, check if max parallel slots would be exceeded
      const overlappingAppointments = existingAppointments.filter((apt) => {
        return this.timesOverlap(
          startTime,
          endTime,
          apt.startTime,
          apt.endTime,
        );
      });

      return overlappingAppointments.length >= service.maxParallelSlots;
    } else {
      // For non-parallel services, check for any overlap including buffer time
      return existingAppointments.some((apt) => {
        const aptEndWithBuffer = this.addMinutesToTimeString(
          apt.endTime,
          service.bufferTime,
        );
        return this.timesOverlap(
          startTime,
          endTime,
          apt.startTime,
          aptEndWithBuffer,
        );
      });
    }
  }

  /**
   * Checks if two time ranges overlap
   */
  private timesOverlap(
    start1: string,
    end1: string,
    start2: string,
    end2: string,
  ): boolean {
    return (
      (start1 <= start2 && end1 > start2) ||
      (start1 < end2 && end1 >= end2) ||
      (start1 >= start2 && end1 <= end2)
    );
  }

  /**
   * Validates time format and duration
   */
  private validateTimeFormat(
    startTime: string,
    endTime: string,
    expectedDuration: number,
  ): void {
    // Validate time format (HH:MM)
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;

    if (!timeRegex.test(startTime) || !timeRegex.test(endTime)) {
      throw new BadRequestException('Time must be in HH:MM format');
    }

    // Calculate actual duration
    const start = parse(startTime, 'HH:mm', new Date());
    const end = parse(endTime, 'HH:mm', new Date());
    const actualDuration = (end.getTime() - start.getTime()) / (1000 * 60); // in minutes

    if (actualDuration !== expectedDuration) {
      throw new BadRequestException(
        `Appointment duration (${actualDuration} minutes) does not match service duration (${expectedDuration} minutes)`,
      );
    }

    // Validate that end time is after start time
    if (end <= start) {
      throw new BadRequestException('End time must be after start time');
    }
  }

  /**
   * Helper method to add minutes to a time string
   */
  private addMinutesToTimeString(timeString: string, minutes: number): string {
    const [hours, mins] = timeString.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, mins, 0, 0);
    const newDate = addMinutes(date, minutes);
    return format(newDate, 'HH:mm');
  }
}
