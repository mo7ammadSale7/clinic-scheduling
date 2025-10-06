import { PartialType } from '@nestjs/mapped-types';
import { CreateDoctorExceptionDto } from './create-doctor-exception.dto';

export class UpdateDoctorExceptionDto extends PartialType(
  CreateDoctorExceptionDto,
) {}
