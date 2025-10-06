import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { ClinicService } from './clinic.service';
import { CreateClinicDto } from './dto/create-clinic.dto';
import { UpdateClinicDto } from './dto/update-clinic.dto';
import { CreateClinicExceptionDto } from './dto/create-clinic-exception.dto';
import { UpdateClinicExceptionDto } from './dto/update-clinic-exception.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';

@ApiTags('clinics')
@Controller('clinics')
export class ClinicController {
  constructor(private readonly clinicService: ClinicService) { }

  @Post()
  @ApiOperation({
    summary: 'Create a new clinic',
    description: 'Create a new clinic with basic information and working hours.',
  })
  @ApiResponse({
    status: 201,
    description: 'Clinic created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Validation failed',
  })
  create(@Body() createClinicDto: CreateClinicDto) {
    return this.clinicService.create(createClinicDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all clinics',
    description: 'Retrieve all clinics with their basic information.',
  })
  @ApiResponse({
    status: 200,
    description: 'List of all clinics retrieved successfully',
  })
  findAll() {
    return this.clinicService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get clinic by ID',
    description: 'Retrieve a specific clinic by its ID with full details.',
  })
  @ApiParam({
    name: 'id',
    description: 'Clinic ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Clinic retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Clinic not found',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.clinicService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update a clinic',
    description: 'Update an existing clinic. All fields are optional.',
  })
  @ApiParam({
    name: 'id',
    description: 'Clinic ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Clinic updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Clinic not found',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateClinicDto: UpdateClinicDto,
  ) {
    return this.clinicService.update(id, updateClinicDto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete a clinic',
    description: 'Permanently delete a clinic. This action cannot be undone.',
  })
  @ApiParam({
    name: 'id',
    description: 'Clinic ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Clinic deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Clinic not found',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.clinicService.remove(id);
  }

  // Clinic Exception endpoints
  @Post('exceptions')
  @ApiOperation({
    summary: 'Create a clinic exception',
    description: 'Create a new exception for a clinic (holidays, breaks, etc.).',
  })
  @ApiResponse({
    status: 201,
    description: 'Clinic exception created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Validation failed',
  })
  createException(@Body() createExceptionDto: CreateClinicExceptionDto) {
    return this.clinicService.createException(createExceptionDto);
  }

  @Get(':id/exceptions')
  @ApiOperation({
    summary: 'Get clinic exceptions',
    description: 'Retrieve all exceptions for a specific clinic.',
  })
  @ApiParam({
    name: 'id',
    description: 'Clinic ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Clinic exceptions retrieved successfully',
  })
  getExceptions(@Param('id', ParseIntPipe) clinicId: number) {
    return this.clinicService.getExceptions(clinicId);
  }

  @Get('exceptions/:exceptionId')
  @ApiOperation({
    summary: 'Get clinic exception by ID',
    description: 'Retrieve a specific clinic exception by its ID.',
  })
  @ApiParam({
    name: 'exceptionId',
    description: 'Exception ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Clinic exception retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Clinic exception not found',
  })
  getException(@Param('exceptionId', ParseIntPipe) exceptionId: number) {
    return this.clinicService.getException(exceptionId);
  }

  @Patch('exceptions/:exceptionId')
  @ApiOperation({
    summary: 'Update a clinic exception',
    description: 'Update an existing clinic exception. All fields are optional.',
  })
  @ApiParam({
    name: 'exceptionId',
    description: 'Exception ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Clinic exception updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Clinic exception not found',
  })
  updateException(
    @Param('exceptionId', ParseIntPipe) exceptionId: number,
    @Body() updateExceptionDto: UpdateClinicExceptionDto,
  ) {
    return this.clinicService.updateException(exceptionId, updateExceptionDto);
  }

  @Delete('exceptions/:exceptionId')
  @ApiOperation({
    summary: 'Delete a clinic exception',
    description: 'Permanently delete a clinic exception.',
  })
  @ApiParam({
    name: 'exceptionId',
    description: 'Exception ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Clinic exception deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Clinic exception not found',
  })
  deleteException(@Param('exceptionId', ParseIntPipe) exceptionId: number) {
    return this.clinicService.deleteException(exceptionId);
  }
}
