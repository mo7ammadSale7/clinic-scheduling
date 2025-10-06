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
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { DoctorService } from './doctor.service';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { UpdateDoctorDto } from './dto/update-doctor.dto';
import { CreateDoctorScheduleDto } from './dto/create-doctor-schedule.dto';
import { UpdateDoctorScheduleDto } from './dto/update-doctor-schedule.dto';
import { CreateDoctorExceptionDto } from './dto/create-doctor-exception.dto';
import { UpdateDoctorExceptionDto } from './dto/update-doctor-exception.dto';

@ApiTags('doctors')
@Controller('doctors')
export class DoctorController {
  constructor(private readonly doctorService: DoctorService) { }

  @Post()
  @ApiOperation({
    summary: 'Create a new doctor',
    description:
      'Create a new doctor profile with basic information and clinic assignment.',
  })
  @ApiResponse({
    status: 201,
    description: 'Doctor created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Validation failed',
  })
  create(@Body() createDoctorDto: CreateDoctorDto) {
    return this.doctorService.create(createDoctorDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all doctors',
    description:
      'Retrieve all doctors with their associated clinic and service information.',
  })
  @ApiResponse({
    status: 200,
    description: 'List of all doctors retrieved successfully',
  })
  findAll() {
    return this.doctorService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get doctor by ID',
    description:
      'Retrieve a specific doctor by ID with full details including schedules and services.',
  })
  @ApiParam({
    name: 'id',
    description: 'Doctor ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Doctor retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.doctorService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update a doctor',
    description: 'Update an existing doctor profile. All fields are optional.',
  })
  @ApiParam({
    name: 'id',
    description: 'Doctor ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Doctor updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDoctorDto: UpdateDoctorDto,
  ) {
    return this.doctorService.update(id, updateDoctorDto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete a doctor',
    description:
      'Permanently delete a doctor. This will also delete all associated schedules and exceptions.',
  })
  @ApiParam({
    name: 'id',
    description: 'Doctor ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Doctor deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.doctorService.remove(id);
  }

  @Post(':id/services/:serviceId')
  @ApiOperation({
    summary: 'Assign service to doctor',
    description: 'Assign a service to a doctor so they can provide it.',
  })
  @ApiParam({
    name: 'id',
    description: 'Doctor ID',
    example: 1,
    type: 'number',
  })
  @ApiParam({
    name: 'serviceId',
    description: 'Service ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Service assigned to doctor successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor or service not found',
  })
  assignService(
    @Param('id', ParseIntPipe) doctorId: number,
    @Param('serviceId', ParseIntPipe) serviceId: number,
  ) {
    return this.doctorService.assignService(doctorId, serviceId);
  }

  @Delete(':id/services/:serviceId')
  @ApiOperation({
    summary: 'Remove service from doctor',
    description: 'Remove a service from a doctor.',
  })
  @ApiParam({
    name: 'id',
    description: 'Doctor ID',
    example: 1,
    type: 'number',
  })
  @ApiParam({
    name: 'serviceId',
    description: 'Service ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Service removed from doctor successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor or service not found',
  })
  removeService(
    @Param('id', ParseIntPipe) doctorId: number,
    @Param('serviceId', ParseIntPipe) serviceId: number,
  ) {
    return this.doctorService.removeService(doctorId, serviceId);
  }

  @Get(':id/services')
  @ApiOperation({
    summary: 'Get doctor services',
    description: 'Retrieve all services provided by a specific doctor.',
  })
  @ApiParam({
    name: 'id',
    description: 'Doctor ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Doctor services retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  getServices(@Param('id', ParseIntPipe) doctorId: number) {
    return this.doctorService.getServices(doctorId);
  }

  // Doctor Schedule endpoints
  @Post('schedules')
  @ApiOperation({
    summary: 'Create a doctor schedule',
    description: 'Create a new schedule for a doctor on a specific day of the week.',
  })
  @ApiResponse({
    status: 201,
    description: 'Doctor schedule created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Validation failed',
  })
  createSchedule(@Body() createScheduleDto: CreateDoctorScheduleDto) {
    return this.doctorService.createSchedule(createScheduleDto);
  }

  @Get(':id/schedules')
  @ApiOperation({
    summary: 'Get doctor schedules',
    description: 'Retrieve all schedules for a specific doctor.',
  })
  @ApiParam({
    name: 'id',
    description: 'Doctor ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Doctor schedules retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  getSchedules(@Param('id', ParseIntPipe) doctorId: number) {
    return this.doctorService.getSchedules(doctorId);
  }

  @Get('schedules/:scheduleId')
  @ApiOperation({
    summary: 'Get doctor schedule by ID',
    description: 'Retrieve a specific doctor schedule by its ID.',
  })
  @ApiParam({
    name: 'scheduleId',
    description: 'Schedule ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Doctor schedule retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor schedule not found',
  })
  getSchedule(@Param('scheduleId', ParseIntPipe) scheduleId: number) {
    return this.doctorService.getSchedule(scheduleId);
  }

  @Patch('schedules/:scheduleId')
  @ApiOperation({
    summary: 'Update a doctor schedule',
    description: 'Update an existing doctor schedule. All fields are optional.',
  })
  @ApiParam({
    name: 'scheduleId',
    description: 'Schedule ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Doctor schedule updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor schedule not found',
  })
  updateSchedule(
    @Param('scheduleId', ParseIntPipe) scheduleId: number,
    @Body() updateScheduleDto: UpdateDoctorScheduleDto,
  ) {
    return this.doctorService.updateSchedule(scheduleId, updateScheduleDto);
  }

  @Delete('schedules/:scheduleId')
  @ApiOperation({
    summary: 'Delete a doctor schedule',
    description: 'Permanently delete a doctor schedule.',
  })
  @ApiParam({
    name: 'scheduleId',
    description: 'Schedule ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Doctor schedule deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor schedule not found',
  })
  deleteSchedule(@Param('scheduleId', ParseIntPipe) scheduleId: number) {
    return this.doctorService.deleteSchedule(scheduleId);
  }

  // Doctor Exception endpoints
  @Post('exceptions')
  @ApiOperation({
    summary: 'Create a doctor exception',
    description: 'Create a new exception for a doctor (holidays, breaks, etc.).',
  })
  @ApiResponse({
    status: 201,
    description: 'Doctor exception created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Validation failed',
  })
  createException(@Body() createExceptionDto: CreateDoctorExceptionDto) {
    return this.doctorService.createException(createExceptionDto);
  }

  @Get(':id/exceptions')
  @ApiOperation({
    summary: 'Get doctor exceptions',
    description: 'Retrieve all exceptions for a specific doctor.',
  })
  @ApiParam({
    name: 'id',
    description: 'Doctor ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Doctor exceptions retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  getExceptions(@Param('id', ParseIntPipe) doctorId: number) {
    return this.doctorService.getExceptions(doctorId);
  }

  @Get('exceptions/:exceptionId')
  @ApiOperation({
    summary: 'Get doctor exception by ID',
    description: 'Retrieve a specific doctor exception by its ID.',
  })
  @ApiParam({
    name: 'exceptionId',
    description: 'Exception ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Doctor exception retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor exception not found',
  })
  getException(@Param('exceptionId', ParseIntPipe) exceptionId: number) {
    return this.doctorService.getException(exceptionId);
  }

  @Patch('exceptions/:exceptionId')
  @ApiOperation({
    summary: 'Update a doctor exception',
    description: 'Update an existing doctor exception. All fields are optional.',
  })
  @ApiParam({
    name: 'exceptionId',
    description: 'Exception ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Doctor exception updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor exception not found',
  })
  updateException(
    @Param('exceptionId', ParseIntPipe) exceptionId: number,
    @Body() updateExceptionDto: UpdateDoctorExceptionDto,
  ) {
    return this.doctorService.updateException(exceptionId, updateExceptionDto);
  }

  @Delete('exceptions/:exceptionId')
  @ApiOperation({
    summary: 'Delete a doctor exception',
    description: 'Permanently delete a doctor exception.',
  })
  @ApiParam({
    name: 'exceptionId',
    description: 'Exception ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Doctor exception deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor exception not found',
  })
  deleteException(@Param('exceptionId', ParseIntPipe) exceptionId: number) {
    return this.doctorService.deleteException(exceptionId);
  }
}
