import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AvailableSlotsDto } from './dto/available-slots.dto';
import { format, addMinutes, parse, startOfDay, endOfDay } from 'date-fns';

@Injectable()
export class SchedulingService {
  constructor(private prisma: PrismaService) {}

  async getAvailableSlots(query: AvailableSlotsDto) {
    const { serviceId, date, doctorId, clinicId } = query;

    // 1. Fetch service details
    const service = await this.prisma.service.findUnique({
      where: { id: serviceId },
    });

    if (!service) {
      throw new BadRequestException(`Service with ID ${serviceId} not found`);
    }

    // 2. Get working hours based on service type
    let workingHours: { start: string; end: string }[] = [];

    if (service.isClinical) {
      // For clinical services, get doctor schedules
      if (doctorId) {
        // Specific doctor requested
        const doctorSchedule = await this.getDoctorScheduleForDate(
          doctorId,
          date,
        );
        if (doctorSchedule.length === 0) {
          return {
            service: service.name,
            date,
            availableSlots: [],
            message: 'Doctor is not available on this date',
          };
        }
        workingHours = doctorSchedule;
      } else {
        // Get all doctors who provide this service
        const doctors = await this.prisma.doctorService.findMany({
          where: { serviceId },
          include: { doctor: true },
        });

        if (doctors.length === 0) {
          throw new BadRequestException(
            `No doctors available for service ${service.name}`,
          );
        }

        // Get working hours for all doctors
        const allWorkingHours: { start: string; end: string }[] = [];
        for (const doctorService of doctors) {
          const doctorSchedule = await this.getDoctorScheduleForDate(
            doctorService.doctorId,
            date,
          );
          allWorkingHours.push(...doctorSchedule);
        }
        workingHours = this.mergeWorkingHours(allWorkingHours);
      }
    } else {
      // For non-clinical services, use clinic hours
      if (!clinicId) {
        throw new BadRequestException(
          'Clinic ID is required for non-clinical services',
        );
      }

      const clinic = await this.prisma.clinic.findUnique({
        where: { id: clinicId },
      });

      if (!clinic) {
        throw new BadRequestException(`Clinic with ID ${clinicId} not found`);
      }

      // Check for clinic exceptions
      const appointmentDate = new Date(date);
      const clinicException = await this.prisma.clinicException.findUnique({
        where: {
          clinicId_date: {
            clinicId,
            date: appointmentDate,
          },
        },
      });

      // If there's an all-day clinic exception, clinic is closed
      if (clinicException && clinicException.isAllDay) {
        throw new BadRequestException('Clinic is closed on this date');
      }

      workingHours = [
        {
          start: clinic.workingHoursStart,
          end: clinic.workingHoursEnd,
        },
      ];

      // If there's a partial-day clinic exception, adjust working hours
      if (
        clinicException &&
        !clinicException.isAllDay &&
        clinicException.startTime &&
        clinicException.endTime
      ) {
        workingHours = this.adjustWorkingHoursForException(
          workingHours,
          clinicException,
        );
      }
    }

    // 3. Generate all possible time slots
    const allSlots = this.generateTimeSlots(workingHours, service.duration);

    // 4. Get existing appointments
    const existingAppointments = await this.getExistingAppointments(
      serviceId,
      date,
      doctorId,
      clinicId,
    );

    // 5. Filter available slots based on service type and existing appointments
    const availableSlots = this.filterAvailableSlots(
      allSlots,
      existingAppointments,
      service,
    );

    return {
      service: service.name,
      date,
      availableSlots: availableSlots.map((slot) => this.formatTime(slot)),
      totalSlots: allSlots.length,
      bookedSlots: existingAppointments.length,
    };
  }

  private async getDoctorScheduleForDate(doctorId: number, date: string) {
    const appointmentDate = new Date(date);
    const dayOfWeek = appointmentDate.getDay(); // 0 = Sunday, 1 = Monday, etc.

    // Check for doctor exceptions first
    const exception = await this.prisma.doctorException.findUnique({
      where: {
        doctorId_date: {
          doctorId,
          date: appointmentDate,
        },
      },
    });

    // If there's an all-day exception, doctor is not available
    if (exception && exception.isAllDay) {
      return [];
    }

    // Get regular schedules
    const schedules = await this.prisma.doctorSchedule.findMany({
      where: {
        doctorId,
        dayOfWeek,
        isActive: true,
      },
    });

    let workingHours = schedules.map((schedule) => ({
      start: schedule.startTime,
      end: schedule.endTime,
    }));

    // If there's a partial-day exception, adjust working hours
    if (
      exception &&
      !exception.isAllDay &&
      exception.startTime &&
      exception.endTime
    ) {
      workingHours = this.adjustWorkingHoursForException(
        workingHours,
        exception,
      );
    }

    return workingHours;
  }

  private mergeWorkingHours(workingHours: { start: string; end: string }[]) {
    // Sort by start time
    const sorted = workingHours.sort((a, b) => a.start.localeCompare(b.start));

    if (sorted.length === 0) return [];

    const merged = [sorted[0]];

    for (let i = 1; i < sorted.length; i++) {
      const current = sorted[i];
      const last = merged[merged.length - 1];

      // If current start time is before or equal to last end time, merge
      if (current.start <= last.end) {
        last.end = current.end > last.end ? current.end : last.end;
      } else {
        merged.push(current);
      }
    }

    return merged;
  }

  private generateTimeSlots(
    workingHours: { start: string; end: string }[],
    slotDuration: number,
  ): Date[] {
    const slots: Date[] = [];
    const baseDate = new Date('2000-01-01'); // Use a base date for time calculations

    for (const hours of workingHours) {
      const startTime = parse(hours.start, 'HH:mm', baseDate);
      const endTime = parse(hours.end, 'HH:mm', baseDate);

      let currentTime = startTime;
      while (currentTime < endTime) {
        slots.push(new Date(currentTime));
        currentTime = addMinutes(currentTime, slotDuration);
      }
    }

    return slots;
  }

  private async getExistingAppointments(
    serviceId: number,
    date: string,
    doctorId?: number,
    clinicId?: number,
  ) {
    const startOfDayDate = startOfDay(new Date(date));
    const endOfDayDate = endOfDay(new Date(date));

    const whereClause: any = {
      serviceId,
      date: {
        gte: startOfDayDate,
        lte: endOfDayDate,
      },
      status: {
        not: 'CANCELLED',
      },
    };

    if (doctorId) {
      whereClause.doctorId = doctorId;
    }

    if (clinicId) {
      whereClause.clinicId = clinicId;
    }

    return this.prisma.appointment.findMany({
      where: whereClause,
    });
  }

  private filterAvailableSlots(
    allSlots: Date[],
    existingAppointments: any[],
    service: any,
  ): Date[] {
    const availableSlots: Date[] = [];

    for (const slot of allSlots) {
      const slotTime = this.formatTime(slot);
      const slotEndTime = this.formatTime(addMinutes(slot, service.duration));

      if (service.isParallel) {
        // For parallel services, check if max parallel slots reached
        const parallelBookings = existingAppointments.filter((apt) => {
          const aptStart = apt.startTime;
          const aptEnd = apt.endTime;

          // Check if appointment overlaps with this slot
          return (
            (aptStart <= slotTime && aptEnd > slotTime) ||
            (aptStart < slotEndTime && aptEnd >= slotEndTime) ||
            (aptStart >= slotTime && aptEnd <= slotEndTime)
          );
        });

        if (parallelBookings.length < service.maxParallelSlots) {
          availableSlots.push(slot);
        }
      } else {
        // For non-parallel services, check for conflicts including buffer time
        const hasConflict = existingAppointments.some((apt) => {
          const aptStart = apt.startTime;
          const aptEnd = apt.endTime;

          // Add buffer time to appointment end
          const aptEndWithBuffer = this.addMinutesToTimeString(
            aptEnd,
            service.bufferTime,
          );

          // Check if appointment (with buffer) overlaps with this slot
          return (
            (aptStart <= slotTime && aptEndWithBuffer > slotTime) ||
            (aptStart < slotEndTime && aptEndWithBuffer >= slotEndTime) ||
            (aptStart >= slotTime && aptEndWithBuffer <= slotEndTime)
          );
        });

        if (!hasConflict) {
          availableSlots.push(slot);
        }
      }
    }

    return availableSlots;
  }

  private formatTime(date: Date): string {
    return format(date, 'HH:mm');
  }

  private addMinutesToTimeString(timeString: string, minutes: number): string {
    const [hours, mins] = timeString.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, mins, 0, 0);
    const newDate = addMinutes(date, minutes);
    return format(newDate, 'HH:mm');
  }

  /**
   * Adjusts working hours to account for exceptions (breaks, partial closures)
   */
  private adjustWorkingHoursForException(
    workingHours: { start: string; end: string }[],
    exception: any,
  ): { start: string; end: string }[] {
    const adjustedHours: { start: string; end: string }[] = [];

    for (const hours of workingHours) {
      const exceptionStart = exception.startTime;
      const exceptionEnd = exception.endTime;

      // If exception is completely outside working hours, keep original hours
      if (exceptionEnd <= hours.start || exceptionStart >= hours.end) {
        adjustedHours.push(hours);
        continue;
      }

      // If exception covers entire working period, skip this period
      if (exceptionStart <= hours.start && exceptionEnd >= hours.end) {
        continue;
      }

      // If exception starts after working hours start, add period before exception
      if (exceptionStart > hours.start) {
        adjustedHours.push({
          start: hours.start,
          end: exceptionStart,
        });
      }

      // If exception ends before working hours end, add period after exception
      if (exceptionEnd < hours.end) {
        adjustedHours.push({
          start: exceptionEnd,
          end: hours.end,
        });
      }
    }

    return adjustedHours;
  }
}
