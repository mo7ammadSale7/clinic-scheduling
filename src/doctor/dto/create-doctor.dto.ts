import { IsString, IsEmail, IsOptional, IsInt } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateDoctorDto {
  @ApiProperty({
    description: 'First name of the doctor',
    example: 'Sarah',
    maxLength: 100,
  })
  @IsString()
  firstName: string;

  @ApiProperty({
    description: 'Last name of the doctor',
    example: 'Johnson',
    maxLength: 100,
  })
  @IsString()
  lastName: string;

  @ApiProperty({
    description: 'Email address of the doctor',
    example: 'sarah.johnson@medcare.com',
    format: 'email',
  })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({
    description: 'Phone number of the doctor',
    example: '+1-555-0123',
    maxLength: 20,
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({
    description: 'Medical specialization of the doctor',
    example: 'General Medicine',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  specialization?: string;

  @ApiProperty({
    description: 'ID of the clinic where the doctor works',
    example: 1,
    minimum: 1,
  })
  @Transform(({ value }) => parseInt(value))
  @IsInt()
  clinicId: number;
}
