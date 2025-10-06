import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { AppointmentValidationService } from './appointment-validation.service';

@Injectable()
export class AppointmentService {
  constructor(
    private prisma: PrismaService,
    private appointmentValidation: AppointmentValidationService,
  ) {}

  async create(createAppointmentDto: CreateAppointmentDto) {
    // Validate appointment before creation
    await this.appointmentValidation.validateAppointmentCreation(
      createAppointmentDto,
    );

    // Create appointment in a transaction to ensure atomicity
    return this.prisma.$transaction(async (tx) => {
      return tx.appointment.create({
        data: {
          ...createAppointmentDto,
          date: new Date(createAppointmentDto.date),
        },
        include: {
          service: true,
          doctor: {
            include: {
              clinic: true,
            },
          },
          clinic: true,
        },
      });
    });
  }

  async findAll() {
    return this.prisma.appointment.findMany({
      include: {
        service: true,
        doctor: {
          include: {
            clinic: true,
          },
        },
        clinic: true,
      },
    });
  }

  async findOne(id: number) {
    return this.prisma.appointment.findUnique({
      where: { id },
      include: {
        service: true,
        doctor: {
          include: {
            clinic: true,
          },
        },
        clinic: true,
      },
    });
  }

  async update(id: number, updateAppointmentDto: UpdateAppointmentDto) {
    return this.prisma.appointment.update({
      where: { id },
      data: {
        ...updateAppointmentDto,
        ...(updateAppointmentDto.date && {
          date: new Date(updateAppointmentDto.date),
        }),
      },
      include: {
        service: true,
        doctor: {
          include: {
            clinic: true,
          },
        },
        clinic: true,
      },
    });
  }

  async remove(id: number) {
    return this.prisma.appointment.delete({
      where: { id },
    });
  }

  async findByDate(date: string) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return this.prisma.appointment.findMany({
      where: {
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      include: {
        service: true,
        doctor: true,
        clinic: true,
      },
    });
  }

  async findByServiceAndDate(serviceId: number, date: string) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return this.prisma.appointment.findMany({
      where: {
        serviceId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
        status: {
          not: 'CANCELLED',
        },
      },
      include: {
        service: true,
        doctor: true,
        clinic: true,
      },
    });
  }

  async findByDoctorAndDate(doctorId: number, date: string) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return this.prisma.appointment.findMany({
      where: {
        doctorId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
        status: {
          not: 'CANCELLED',
        },
      },
      include: {
        service: true,
        doctor: true,
        clinic: true,
      },
    });
  }
}
