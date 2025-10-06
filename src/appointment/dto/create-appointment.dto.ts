import {
  IsString,
  IsInt,
  IsOptional,
  IsEmail,
  IsDateString,
  IsEnum,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AppointmentStatus } from '@prisma/client';

export class CreateAppointmentDto {
  @ApiProperty({
    description: 'ID of the service for the appointment',
    example: 1,
    minimum: 1,
  })
  @Transform(({ value }) => parseInt(value))
  @IsInt()
  serviceId: number;

  @ApiPropertyOptional({
    description: 'ID of the doctor (required for clinical services)',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : value)
  @IsInt()
  doctorId?: number;

  @ApiProperty({
    description: 'Full name of the patient',
    example: 'John Doe',
    maxLength: 255,
  })
  @IsString()
  patientName: string;

  @ApiPropertyOptional({
    description: 'Patient phone number',
    example: '+1-555-0123',
    maxLength: 20,
  })
  @IsOptional()
  @IsString()
  patientPhone?: string;

  @ApiPropertyOptional({
    description: 'Patient email address',
    example: 'john.doe@email.com',
    format: 'email',
  })
  @IsOptional()
  @IsEmail()
  patientEmail?: string;

  @ApiProperty({
    description: 'Appointment start time in HH:MM format (24-hour)',
    example: '09:00',
    pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$',
  })
  @IsString()
  startTime: string; // Format: "HH:MM"

  @ApiProperty({
    description: 'Appointment end time in HH:MM format (24-hour)',
    example: '09:30',
    pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$',
  })
  @IsString()
  endTime: string; // Format: "HH:MM"

  @ApiProperty({
    description: 'Appointment date in YYYY-MM-DD format',
    example: '2025-10-07',
    format: 'date',
  })
  @IsDateString()
  date: string; // Format: "YYYY-MM-DD"

  @ApiPropertyOptional({
    description: 'Appointment status',
    enum: AppointmentStatus,
    example: AppointmentStatus.CONFIRMED,
    default: AppointmentStatus.CONFIRMED,
  })
  @IsOptional()
  @IsEnum(AppointmentStatus)
  status?: AppointmentStatus;

  @ApiPropertyOptional({
    description: 'Additional notes for the appointment',
    example: 'Patient has allergies to penicillin',
    maxLength: 1000,
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    description: 'ID of the clinic where the appointment will take place',
    example: 1,
    minimum: 1,
  })
  @Transform(({ value }) => parseInt(value))
  @IsInt()
  clinicId: number;
}
