import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAppointmentDto } from '../appointment/dto/create-appointment.dto';
import { startOfDay, endOfDay } from 'date-fns';

export interface ConflictCheckResult {
  hasConflict: boolean;
  conflictType?:
  | 'time_overlap'
  | 'doctor_unavailable'
  | 'clinic_closed'
  | 'service_unavailable'
  | 'capacity_exceeded';
  conflictDetails?: string;
  conflictingAppointments?: any[];
}

@Injectable()
export class ConflictDetectionService {
  constructor(private prisma: PrismaService) { }

  /**
   * Comprehensive conflict detection for appointment creation
   */
  async checkAppointmentConflicts(
    dto: CreateAppointmentDto,
  ): Promise<ConflictCheckResult> {
    const appointmentDate = new Date(dto.date);
    const startOfDayDate = startOfDay(appointmentDate);
    const endOfDayDate = endOfDay(appointmentDate);

    // 1. Check if service exists and get service details
    const service = await this.prisma.service.findUnique({
      where: { id: dto.serviceId },
    });

    if (!service) {
      return {
        hasConflict: true,
        conflictType: 'service_unavailable',
        conflictDetails: `Service with ID ${dto.serviceId} not found`,
      };
    }

    // 2. Check clinic availability
    const clinicConflict = await this.checkClinicAvailability(
      dto.clinicId,
      appointmentDate,
      dto.startTime,
      dto.endTime,
    );
    if (clinicConflict.hasConflict) {
      return clinicConflict;
    }

    // 3. Check doctor availability (for clinical services)
    if (service.isClinical && dto.doctorId) {
      const doctorConflict = await this.checkDoctorAvailability(
        dto.doctorId,
        appointmentDate,
        dto.startTime,
        dto.endTime,
      );
      if (doctorConflict.hasConflict) {
        return doctorConflict;
      }
    }

    // 4. Check time slot conflicts
    const timeConflict = await this.checkTimeSlotConflicts(
      dto,
      service,
      startOfDayDate,
      endOfDayDate,
    );
    if (timeConflict.hasConflict) {
      return timeConflict;
    }

    return { hasConflict: false };
  }

  /**
   * Check if clinic is available during the requested time
   */
  private async checkClinicAvailability(
    clinicId: number,
    date: Date,
    startTime: string,
    endTime: string,
  ): Promise<ConflictCheckResult> {
    // Check for clinic
    const clinicException = await this.prisma.clinicException.findUnique({
      where: {
        clinicId_date: {
          clinicId,
          date,
        },
      },
    });

    if (clinicException) {
      if (clinicException.isAllDay) {
        return {
          hasConflict: true,
          conflictType: 'clinic_closed',
          conflictDetails: `Clinic is closed on ${date.toISOString().split('T')[0]}: ${clinicException.reason}`,
        };
      }

      // Check if appointment time overlaps with clinic exception
      if (clinicException.startTime && clinicException.endTime) {
        if (
          this.timesOverlap(
            startTime,
            endTime,
            clinicException.startTime,
            clinicException.endTime,
          )
        ) {
          return {
            hasConflict: true,
            conflictType: 'clinic_closed',
            conflictDetails: `Clinic is closed during ${clinicException.startTime}-${clinicException.endTime}: ${clinicException.reason}`,
          };
        }
      }
    }

    return { hasConflict: false };
  }

  /**
   * Check if doctor is available during the requested time
   */
  private async checkDoctorAvailability(
    doctorId: number,
    date: Date,
    startTime: string,
    endTime: string,
  ): Promise<ConflictCheckResult> {
    // Check for doctor exceptions
    const doctorException = await this.prisma.doctorException.findUnique({
      where: {
        doctorId_date: {
          doctorId,
          date,
        },
      },
    });

    if (doctorException) {
      if (doctorException.isAllDay) {
        return {
          hasConflict: true,
          conflictType: 'doctor_unavailable',
          conflictDetails: `Doctor is unavailable on ${date.toISOString().split('T')[0]}: ${doctorException.reason}`,
        };
      }

      // Check if appointment time overlaps with doctor exception
      if (doctorException.startTime && doctorException.endTime) {
        if (
          this.timesOverlap(
            startTime,
            endTime,
            doctorException.startTime,
            doctorException.endTime,
          )
        ) {
          return {
            hasConflict: true,
            conflictType: 'doctor_unavailable',
            conflictDetails: `Doctor is unavailable during ${doctorException.startTime}-${doctorException.endTime}: ${doctorException.reason}`,
          };
        }
      }
    }

    // Check doctor's regular schedule
    const dayOfWeek = date.getDay();
    const doctorSchedule = await this.prisma.doctorSchedule.findUnique({
      where: {
        doctorId_dayOfWeek: {
          doctorId,
          dayOfWeek,
        },
      },
    });

    if (!doctorSchedule || !doctorSchedule.isActive) {
      return {
        hasConflict: true,
        conflictType: 'doctor_unavailable',
        conflictDetails: 'Doctor is not scheduled to work on this day',
      };
    }

    // Check if appointment time is within doctor's working hours
    if (
      startTime < doctorSchedule.startTime ||
      endTime > doctorSchedule.endTime
    ) {
      return {
        hasConflict: true,
        conflictType: 'doctor_unavailable',
        conflictDetails: `Appointment time is outside doctor's working hours (${doctorSchedule.startTime}-${doctorSchedule.endTime})`,
      };
    }

    return { hasConflict: false };
  }

  /**
   * Check for time slot conflicts with existing appointments
   */
  private async checkTimeSlotConflicts(
    dto: CreateAppointmentDto,
    service: any,
    startOfDayDate: Date,
    endOfDayDate: Date,
  ): Promise<ConflictCheckResult> {
    const whereClause: any = {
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

    const existingAppointments = await this.prisma.appointment.findMany({
      where: whereClause,
    });

    if (service.isParallel) {
      // For parallel services, check if max parallel slots would be exceeded
      const overlappingAppointments = existingAppointments.filter((apt) => {
        return this.timesOverlap(
          dto.startTime,
          dto.endTime,
          apt.startTime,
          apt.endTime,
        );
      });

      if (overlappingAppointments.length >= service.maxParallelSlots) {
        return {
          hasConflict: true,
          conflictType: 'capacity_exceeded',
          conflictDetails: `Maximum parallel slots (${service.maxParallelSlots}) already booked for this time slot`,
          conflictingAppointments: overlappingAppointments,
        };
      }
    } else {
      // For non-parallel services, check for any overlap including buffer time
      const conflictingAppointments = existingAppointments.filter((apt) => {
        const aptEndWithBuffer = this.addMinutesToTimeString(
          apt.endTime,
          service.bufferTime,
        );
        return this.timesOverlap(
          dto.startTime,
          dto.endTime,
          apt.startTime,
          aptEndWithBuffer,
        );
      });

      if (conflictingAppointments.length > 0) {
        return {
          hasConflict: true,
          conflictType: 'time_overlap',
          conflictDetails: `Time slot conflicts with existing appointment(s)`,
          conflictingAppointments,
        };
      }
    }

    return { hasConflict: false };
  }

  /**
   * Check if two time ranges overlap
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
   * Helper method to add minutes to a time string
   */
  private addMinutesToTimeString(timeString: string, minutes: number): string {
    const [hours, mins] = timeString.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, mins, 0, 0);
    const newDate = new Date(date.getTime() + minutes * 60000);
    return newDate.toTimeString().slice(0, 5);
  }

  /**
   * Get detailed conflict information for debugging
   */
  async getDetailedConflictInfo(dto: CreateAppointmentDto): Promise<any> {
    const appointmentDate = new Date(dto.date);
    const startOfDayDate = startOfDay(appointmentDate);
    const endOfDayDate = endOfDay(appointmentDate);

    const service = await this.prisma.service.findUnique({
      where: { id: dto.serviceId },
    });

    const clinic = await this.prisma.clinic.findUnique({
      where: { id: dto.clinicId },
    });

    const doctor = dto.doctorId
      ? await this.prisma.doctor.findUnique({
        where: { id: dto.doctorId },
      })
      : null;

    const clinicException = await this.prisma.clinicException.findUnique({
      where: {
        clinicId_date: {
          clinicId: dto.clinicId,
          date: appointmentDate,
        },
      },
    });

    const doctorException = dto.doctorId
      ? await this.prisma.doctorException.findUnique({
        where: {
          doctorId_date: {
            doctorId: dto.doctorId,
            date: appointmentDate,
          },
        },
      })
      : null;

    const doctorSchedule = dto.doctorId
      ? await this.prisma.doctorSchedule.findUnique({
        where: {
          doctorId_dayOfWeek: {
            doctorId: dto.doctorId,
            dayOfWeek: appointmentDate.getDay(),
          },
        },
      })
      : null;

    return {
      service,
      clinic,
      doctor,
      clinicException,
      doctorException,
      doctorSchedule,
      requestedTime: {
        date: dto.date,
        startTime: dto.startTime,
        endTime: dto.endTime,
      },
    };
  }
}
