import { IsString, IsOptional, IsEmail, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateClinicDto {
  @ApiProperty({
    description: 'Name of the clinic',
    example: 'MedCare Clinic',
    maxLength: 255,
  })
  @IsString()
  name: string;

  @ApiPropertyOptional({
    description: 'Address of the clinic',
    example: '123 Health Street, Medical City',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({
    description: 'Phone number of the clinic',
    example: '+1-555-0123',
    maxLength: 20,
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({
    description: 'Email address of the clinic',
    example: 'info@medcare.com',
    format: 'email',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    description: 'Working hours start time in HH:MM format (24-hour)',
    example: '08:00',
    pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'workingHoursStart must be in HH:MM format',
  })
  workingHoursStart?: string;

  @ApiPropertyOptional({
    description: 'Working hours end time in HH:MM format (24-hour)',
    example: '17:00',
    pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'workingHoursEnd must be in HH:MM format',
  })
  workingHoursEnd?: string;
}
