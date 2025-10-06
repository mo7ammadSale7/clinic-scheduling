import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateClinicDto } from './dto/create-clinic.dto';
import { UpdateClinicDto } from './dto/update-clinic.dto';
import { CreateClinicExceptionDto } from './dto/create-clinic-exception.dto';
import { UpdateClinicExceptionDto } from './dto/update-clinic-exception.dto';

@Injectable()
export class ClinicService {
  constructor(private prisma: PrismaService) { }

  async create(createClinicDto: CreateClinicDto) {
    return this.prisma.clinic.create({
      data: createClinicDto,
    });
  }

  async findAll() {
    return this.prisma.clinic.findMany({
      include: {
        doctors: {
          include: {
            services: {
              include: {
                service: true,
              },
            },
          },
        },
      },
    });
  }

  async findOne(id: number) {
    return this.prisma.clinic.findUnique({
      where: { id },
      include: {
        doctors: {
          include: {
            services: {
              include: {
                service: true,
              },
            },
            schedules: true,
          },
        },
      },
    });
  }

  async update(id: number, updateClinicDto: UpdateClinicDto) {
    return this.prisma.clinic.update({
      where: { id },
      data: updateClinicDto,
    });
  }

  async remove(id: number) {
    return this.prisma.clinic.delete({
      where: { id },
    });
  }

  // Clinic Exception CRUD operations
  async createException(createExceptionDto: CreateClinicExceptionDto) {
    // Validate clinic exists
    const clinic = await this.prisma.clinic.findUnique({
      where: { id: createExceptionDto.clinicId },
    });

    if (!clinic) {
      throw new NotFoundException(
        `Clinic with ID ${createExceptionDto.clinicId} not found`,
      );
    }

    // Validate time format if provided
    if (createExceptionDto.startTime && createExceptionDto.endTime) {
      this.validateExceptionTime(
        createExceptionDto.startTime,
        createExceptionDto.endTime,
      );
    }

    // Check if exception already exists for this clinic and date
    const existingException = await this.prisma.clinicException.findUnique({
      where: {
        clinicId_date: {
          clinicId: createExceptionDto.clinicId,
          date: new Date(createExceptionDto.date),
        },
      },
    });

    if (existingException) {
      throw new BadRequestException(
        `Exception already exists for clinic ${createExceptionDto.clinicId} on date ${createExceptionDto.date}`,
      );
    }

    return this.prisma.clinicException.create({
      data: {
        ...createExceptionDto,
        date: new Date(createExceptionDto.date),
      },
      include: {
        clinic: true,
      },
    });
  }

  async getExceptions(clinicId: number) {
    // Validate clinic exists
    const clinic = await this.prisma.clinic.findUnique({
      where: { id: clinicId },
    });

    if (!clinic) {
      throw new NotFoundException(`Clinic with ID ${clinicId} not found`);
    }

    return this.prisma.clinicException.findMany({
      where: { clinicId },
      include: {
        clinic: true,
      },
      orderBy: { date: 'asc' },
    });
  }

  async getException(exceptionId: number) {
    const exception = await this.prisma.clinicException.findUnique({
      where: { id: exceptionId },
      include: {
        clinic: true,
      },
    });

    if (!exception) {
      throw new NotFoundException(`Exception with ID ${exceptionId} not found`);
    }

    return exception;
  }

  async updateException(
    exceptionId: number,
    updateExceptionDto: UpdateClinicExceptionDto,
  ) {
    // Validate exception exists
    const existingException = await this.prisma.clinicException.findUnique({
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
      const conflictException = await this.prisma.clinicException.findUnique({
        where: {
          clinicId_date: {
            clinicId: existingException.clinicId,
            date: new Date(updateExceptionDto.date),
          },
        },
      });

      if (conflictException) {
        throw new BadRequestException(
          `Exception already exists for clinic ${existingException.clinicId} on date ${updateExceptionDto.date}`,
        );
      }
    }

    return this.prisma.clinicException.update({
      where: { id: exceptionId },
      data: {
        ...updateExceptionDto,
        ...(updateExceptionDto.date && {
          date: new Date(updateExceptionDto.date),
        }),
      },
      include: {
        clinic: true,
      },
    });
  }

  async deleteException(exceptionId: number) {
    // Validate exception exists
    const exception = await this.prisma.clinicException.findUnique({
      where: { id: exceptionId },
    });

    if (!exception) {
      throw new NotFoundException(`Exception with ID ${exceptionId} not found`);
    }

    return this.prisma.clinicException.delete({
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
