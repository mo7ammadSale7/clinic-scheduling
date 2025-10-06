import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { UpdateDoctorDto } from './dto/update-doctor.dto';
import { CreateDoctorScheduleDto } from './dto/create-doctor-schedule.dto';
import { UpdateDoctorScheduleDto } from './dto/update-doctor-schedule.dto';
import { CreateDoctorExceptionDto } from './dto/create-doctor-exception.dto';
import { UpdateDoctorExceptionDto } from './dto/update-doctor-exception.dto';

@Injectable()
export class DoctorService {
  constructor(private prisma: PrismaService) { }

  async create(createDoctorDto: CreateDoctorDto) {
    return this.prisma.doctor.create({
      data: createDoctorDto,
      include: {
        clinic: true,
        services: {
          include: {
            service: true,
          },
        },
        schedules: true,
      },
    });
  }

  async findAll() {
    return this.prisma.doctor.findMany({
      include: {
        clinic: true,
        services: {
          include: {
            service: true,
          },
        },
        schedules: true,
      },
    });
  }

  async findOne(id: number) {
    return this.prisma.doctor.findUnique({
      where: { id },
      include: {
        clinic: true,
        services: {
          include: {
            service: true,
          },
        },
        schedules: true,
      },
    });
  }

  async update(id: number, updateDoctorDto: UpdateDoctorDto) {
    return this.prisma.doctor.update({
      where: { id },
      data: updateDoctorDto,
      include: {
        clinic: true,
        services: {
          include: {
            service: true,
          },
        },
        schedules: true,
      },
    });
  }

  async remove(id: number) {
    return this.prisma.doctor.delete({
      where: { id },
    });
  }

  async assignService(doctorId: number, serviceId: number) {
    return this.prisma.doctorService.create({
      data: {
        doctorId,
        serviceId,
      },
      include: {
        doctor: true,
        service: true,
      },
    });
  }

  async removeService(doctorId: number, serviceId: number) {
    return this.prisma.doctorService.delete({
      where: {
        doctorId_serviceId: {
          doctorId,
          serviceId,
        },
      },
    });
  }

  async getServices(doctorId: number) {
    return this.prisma.doctorService.findMany({
      where: { doctorId },
      include: {
        service: true,
      },
    });
  }

  // Doctor Schedule CRUD operations
  async createSchedule(createScheduleDto: CreateDoctorScheduleDto) {
    // Validate doctor exists
    const doctor = await this.prisma.doctor.findUnique({
      where: { id: createScheduleDto.doctorId },
    });

    if (!doctor) {
      throw new NotFoundException(
        `Doctor with ID ${createScheduleDto.doctorId} not found`,
      );
    }

    // Validate time format and logic
    this.validateScheduleTime(
      createScheduleDto.startTime,
      createScheduleDto.endTime,
    );

    // Check if schedule already exists for this doctor and day
    const existingSchedule = await this.prisma.doctorSchedule.findUnique({
      where: {
        doctorId_dayOfWeek: {
          doctorId: createScheduleDto.doctorId,
          dayOfWeek: createScheduleDto.dayOfWeek,
        },
      },
    });

    if (existingSchedule) {
      throw new BadRequestException(
        `Schedule already exists for doctor ${createScheduleDto.doctorId} on day ${createScheduleDto.dayOfWeek}`,
      );
    }

    return this.prisma.doctorSchedule.create({
      data: createScheduleDto,
      include: {
        doctor: true,
      },
    });
  }

  async getSchedules(doctorId: number) {
    // Validate doctor exists
    const doctor = await this.prisma.doctor.findUnique({
      where: { id: doctorId },
    });

    if (!doctor) {
      throw new NotFoundException(`Doctor with ID ${doctorId} not found`);
    }

    return this.prisma.doctorSchedule.findMany({
      where: { doctorId },
      include: {
        doctor: true,
      },
      orderBy: { dayOfWeek: 'asc' },
    });
  }

  async getSchedule(scheduleId: number) {
    const schedule = await this.prisma.doctorSchedule.findUnique({
      where: { id: scheduleId },
      include: {
        doctor: true,
      },
    });

    if (!schedule) {
      throw new NotFoundException(`Schedule with ID ${scheduleId} not found`);
    }

    return schedule;
  }

  async updateSchedule(
    scheduleId: number,
    updateScheduleDto: UpdateDoctorScheduleDto,
  ) {
    // Validate schedule exists
    const existingSchedule = await this.prisma.doctorSchedule.findUnique({
      where: { id: scheduleId },
    });

    if (!existingSchedule) {
      throw new NotFoundException(`Schedule with ID ${scheduleId} not found`);
    }

    // Validate time format if provided
    if (updateScheduleDto.startTime || updateScheduleDto.endTime) {
      const startTime =
        updateScheduleDto.startTime || existingSchedule.startTime;
      const endTime = updateScheduleDto.endTime || existingSchedule.endTime;
      this.validateScheduleTime(startTime, endTime);
    }

    // Check for conflicts if dayOfWeek is being changed
    if (
      updateScheduleDto.dayOfWeek !== undefined &&
      updateScheduleDto.dayOfWeek !== existingSchedule.dayOfWeek
    ) {
      const conflictSchedule = await this.prisma.doctorSchedule.findUnique({
        where: {
          doctorId_dayOfWeek: {
            doctorId: existingSchedule.doctorId,
            dayOfWeek: updateScheduleDto.dayOfWeek,
          },
        },
      });

      if (conflictSchedule) {
        throw new BadRequestException(
          `Schedule already exists for doctor ${existingSchedule.doctorId} on day ${updateScheduleDto.dayOfWeek}`,
        );
      }
    }

    return this.prisma.doctorSchedule.update({
      where: { id: scheduleId },
      data: updateScheduleDto,
      include: {
        doctor: true,
      },
    });
  }

  async deleteSchedule(scheduleId: number) {
    // Validate schedule exists
    const schedule = await this.prisma.doctorSchedule.findUnique({
      where: { id: scheduleId },
    });

    if (!schedule) {
      throw new NotFoundException(`Schedule with ID ${scheduleId} not found`);
    }

    return this.prisma.doctorSchedule.delete({
      where: { id: scheduleId },
    });
  }

  private validateScheduleTime(startTime: string, endTime: string): void {
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);

    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;

    if (endMinutes <= startMinutes) {
      throw new BadRequestException('End time must be after start time');
    }

    // Validate reasonable working hours (at least 1 hour, max 12 hours)
    const duration = endMinutes - startMinutes;
    if (duration < 60) {
      throw new BadRequestException('Working hours must be at least 1 hour');
    }
    if (duration > 720) {
      throw new BadRequestException('Working hours cannot exceed 12 hours');
    }
  }

  // Doctor Exception CRUD operations
  async createException(createExceptionDto: CreateDoctorExceptionDto) {
    // Validate doctor exists
    const doctor = await this.prisma.doctor.findUnique({
      where: { id: createExceptionDto.doctorId },
    });

    if (!doctor) {
      throw new NotFoundException(
        `Doctor with ID ${createExceptionDto.doctorId} not found`,
      );
    }

    // Validate time format if provided
    if (createExceptionDto.startTime && createExceptionDto.endTime) {
      this.validateExceptionTime(
        createExceptionDto.startTime,
        createExceptionDto.endTime,
      );
    }

    // Check if exception already exists for this doctor and date
    const existingException = await this.prisma.doctorException.findUnique({
      where: {
        doctorId_date: {
          doctorId: createExceptionDto.doctorId,
          date: new Date(createExceptionDto.date),
        },
      },
    });

    if (existingException) {
      throw new BadRequestException(
        `Exception already exists for doctor ${createExceptionDto.doctorId} on date ${createExceptionDto.date}`,
      );
    }

    return this.prisma.doctorException.create({
      data: {
        ...createExceptionDto,
        date: new Date(createExceptionDto.date),
      },
      include: {
        doctor: true,
      },
    });
  }

  async getExceptions(doctorId: number) {
    // Validate doctor exists
    const doctor = await this.prisma.doctor.findUnique({
      where: { id: doctorId },
    });

    if (!doctor) {
      throw new NotFoundException(`Doctor with ID ${doctorId} not found`);
    }

    return this.prisma.doctorException.findMany({
      where: { doctorId },
      include: {
        doctor: true,
      },
      orderBy: { date: 'asc' },
    });
  }

  async getException(exceptionId: number) {
    const exception = await this.prisma.doctorException.findUnique({
      where: { id: exceptionId },
      include: {
        doctor: true,
      },
    });

    if (!exception) {
      throw new NotFoundException(`Exception with ID ${exceptionId} not found`);
    }

    return exception;
  }

  async updateException(
    exceptionId: number,
    updateExceptionDto: UpdateDoctorExceptionDto,
  ) {
    // Validate exception exists
    const existingException = await this.prisma.doctorException.findUnique({
      where: { id: exceptionId },
    });

    if (!existingException) {
      throw new NotFoundException(`Exception with ID ${exceptionId} not found`);
    }

    // Validate time format if provided
    if (updateExceptionDto.startTime && updateExceptionDto.endTime) {
      this.validateExceptionTime(
        updateExceptionDto.startTime,
        updateExceptionDto.endTime,
      );
    }

    // Check for conflicts if date is being changed
    if (
      updateExceptionDto.date &&
      updateExceptionDto.date !==
      existingException.date.toISOString().split('T')[0]
    ) {
      const conflictException = await this.prisma.doctorException.findUnique({
        where: {
          doctorId_date: {
            doctorId: existingException.doctorId,
            date: new Date(updateExceptionDto.date),
          },
        },
      });

      if (conflictException) {
        throw new BadRequestException(
          `Exception already exists for doctor ${existingException.doctorId} on date ${updateExceptionDto.date}`,
        );
      }
    }

    return this.prisma.doctorException.update({
      where: { id: exceptionId },
      data: {
        ...updateExceptionDto,
        ...(updateExceptionDto.date && {
          date: new Date(updateExceptionDto.date),
        }),
      },
      include: {
        doctor: true,
      },
    });
  }

  async deleteException(exceptionId: number) {
    // Validate exception exists
    const exception = await this.prisma.doctorException.findUnique({
      where: { id: exceptionId },
    });

    if (!exception) {
      throw new NotFoundException(`Exception with ID ${exceptionId} not found`);
    }

    return this.prisma.doctorException.delete({
      where: { id: exceptionId },
    });
  }

  private validateExceptionTime(startTime: string, endTime: string): void {
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);

    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;

    if (endMinutes <= startMinutes) {
      throw new BadRequestException('End time must be after start time');
    }
  }
}
