import {
  IsInt,
  IsString,
  IsBoolean,
  IsOptional,
  IsDateString,
  Matches,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateClinicExceptionDto {
  @ApiProperty({
    description: 'ID of the clinic',
    example: 1,
    minimum: 1,
  })
  @Transform(({ value }) => parseInt(value))
  @IsInt()
  clinicId: number;

  @ApiProperty({
    description: 'Date of the exception in YYYY-MM-DD format',
    example: '2025-12-25',
    format: 'date',
  })
  @IsDateString()
  date: string; // Format: "YYYY-MM-DD"

  @ApiPropertyOptional({
    description: 'Start time of the exception in HH:MM format (24-hour)',
    example: '09:00',
    pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'startTime must be in HH:MM format',
  })
  startTime?: string; // Format: "HH:MM"

  @ApiPropertyOptional({
    description: 'End time of the exception in HH:MM format (24-hour)',
    example: '12:00',
    pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'endTime must be in HH:MM format',
  })
  endTime?: string; // Format: "HH:MM"

  @ApiProperty({
    description: 'Reason for the exception',
    example: 'Holiday - Christmas Day',
    maxLength: 255,
  })
  @IsString()
  reason: string;

  @ApiPropertyOptional({
    description: 'Whether the exception applies to the entire day',
    example: true,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  isAllDay?: boolean;
}
