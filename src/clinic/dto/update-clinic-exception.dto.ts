import { PartialType } from '@nestjs/mapped-types';
import { CreateClinicExceptionDto } from './create-clinic-exception.dto';

export class UpdateClinicExceptionDto extends PartialType(
  CreateClinicExceptionDto,
) {}
