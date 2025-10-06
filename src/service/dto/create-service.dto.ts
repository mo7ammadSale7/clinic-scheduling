import {
  IsString,
  IsInt,
  IsBoolean,
  IsOptional,
  IsNumber,
  Min,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateServiceDto {
  @ApiProperty({
    description: 'Name of the service',
    example: 'General Consultation',
    maxLength: 255,
  })
  @IsString()
  name: string;

  @ApiPropertyOptional({
    description: 'Description of the service',
    example: 'General medical consultation with doctor',
    maxLength: 1000,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Duration of the service in minutes',
    example: 30,
    minimum: 1,
  })
  @Transform(({ value }) => parseInt(value))
  @IsInt()
  @Min(1)
  duration: number; // Duration in minutes

  @ApiPropertyOptional({
    description: 'Whether this is a clinical service (requires a doctor)',
    example: true,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  isClinical?: boolean;

  @ApiPropertyOptional({
    description: 'Whether this service can handle multiple patients simultaneously',
    example: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  isParallel?: boolean;

  @ApiPropertyOptional({
    description: 'Maximum number of parallel slots for parallel services',
    example: 3,
    minimum: 1,
  })
  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : value)
  @IsInt()
  @Min(1)
  maxParallelSlots?: number;

  @ApiPropertyOptional({
    description: 'Buffer time in minutes between appointments',
    example: 5,
    minimum: 0,
  })
  @IsOptional()
  @Transform(({ value }) => value ? parseInt(value) : value)
  @IsInt()
  @Min(0)
  bufferTime?: number; // Buffer time in minutes

  @ApiPropertyOptional({
    description: 'Price of the service',
    example: 150.0,
    minimum: 0,
  })
  @IsOptional()
  @Transform(({ value }) => value ? parseFloat(value) : value)
  @IsNumber()
  @Min(0)
  price?: number;
}
