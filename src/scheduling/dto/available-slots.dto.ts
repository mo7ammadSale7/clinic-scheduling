import { IsInt, IsOptional, IsDateString } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AvailableSlotsDto {
  @ApiProperty({
    description: 'ID of the service to check availability for',
    example: 1,
    minimum: 1,
  })
  @Transform(({ value }) => parseInt(value))
  @IsInt()
  serviceId: number;

  @ApiProperty({
    description: 'Date to check availability for in YYYY-MM-DD format',
    example: '2025-10-07',
    format: 'date',
  })
  @IsDateString()
  date: string; // Format: "YYYY-MM-DD"

  @ApiPropertyOptional({
    description:
      'Specific doctor ID to check availability for (optional for clinical services)',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : value)
  @IsInt()
  doctorId?: number;

  @ApiPropertyOptional({
    description: 'Clinic ID (required for non-clinical services)',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : value)
  @IsInt()
  clinicId?: number;
}
