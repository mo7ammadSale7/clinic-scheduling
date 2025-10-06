import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { AppointmentService } from './appointment.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';

@ApiTags('appointments')
@Controller('appointments')
export class AppointmentController {
  constructor(private readonly appointmentService: AppointmentService) { }

  @Post()
  @ApiOperation({
    summary: 'Create a new appointment',
    description: `
      Create a new appointment with comprehensive validation including:
      - Service availability and requirements
      - Doctor availability and service compatibility
      - Time slot availability and conflicts
      - Clinic and doctor schedule validation
      - Edge case handling (weekends, holidays, etc.)

      The system will automatically:
      - Validate that the service exists and is available
      - Check if the doctor provides the requested service (for clinical services)
      - Verify the time slot is available and doesn't conflict with existing appointments
      - Ensure the appointment is within working hours
      - Apply buffer time for non-parallel services
      - Handle parallel service capacity limits
    `,
  })
  @ApiResponse({
    status: 201,
    description: 'Appointment created successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'number', example: 1 },
        serviceId: { type: 'number', example: 1 },
        doctorId: { type: 'number', example: 1 },
        patientName: { type: 'string', example: 'John Doe' },
        patientPhone: { type: 'string', example: '+1-555-0123' },
        patientEmail: { type: 'string', example: 'john.doe@email.com' },
        startTime: { type: 'string', example: '09:00' },
        endTime: { type: 'string', example: '09:30' },
        date: { type: 'string', example: '2025-10-07T00:00:00.000Z' },
        status: { type: 'string', example: 'CONFIRMED' },
        notes: { type: 'string', example: null },
        clinicId: { type: 'number', example: 1 },
        createdAt: { type: 'string', example: '2025-01-05T10:00:00.000Z' },
        updatedAt: { type: 'string', example: '2025-01-05T10:00:00.000Z' },
        service: {
          type: 'object',
          properties: {
            id: { type: 'number', example: 1 },
            name: { type: 'string', example: 'General Consultation' },
            description: {
              type: 'string',
              example: 'General medical consultation with doctor',
            },
            duration: { type: 'number', example: 30 },
            isClinical: { type: 'boolean', example: true },
            isParallel: { type: 'boolean', example: false },
            maxParallelSlots: { type: 'number', example: 1 },
            bufferTime: { type: 'number', example: 5 },
            price: { type: 'number', example: 150.0 },
          },
        },
        doctor: {
          type: 'object',
          properties: {
            id: { type: 'number', example: 1 },
            firstName: { type: 'string', example: 'Dr. Sarah' },
            lastName: { type: 'string', example: 'Johnson' },
            email: { type: 'string', example: 'sarah.johnson@medcare.com' },
            specialization: { type: 'string', example: 'General Medicine' },
          },
        },
        clinic: {
          type: 'object',
          properties: {
            id: { type: 'number', example: 1 },
            name: { type: 'string', example: 'MedCare Clinic' },
            address: {
              type: 'string',
              example: '123 Health Street, Medical City',
            },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Validation failed or business rules violated',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: {
          type: 'string',
          example: 'Clinical service requires a doctor to be specified',
        },
        error: { type: 'string', example: 'Bad Request' },
      },
    },
  })
  @ApiResponse({
    status: 409,
    description: 'Conflict - Time slot not available or appointment conflicts',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 409 },
        message: { type: 'string', example: 'Time slot is not available' },
        error: { type: 'string', example: 'Conflict' },
      },
    },
  })
  create(@Body() createAppointmentDto: CreateAppointmentDto) {
    return this.appointmentService.create(createAppointmentDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all appointments',
    description:
      'Retrieve all appointments with their associated service, doctor, and clinic information.',
  })
  @ApiResponse({
    status: 200,
    description: 'List of all appointments retrieved successfully',
  })
  findAll() {
    return this.appointmentService.findAll();
  }

  @Get('by-date')
  @ApiOperation({
    summary: 'Get appointments by date',
    description: 'Retrieve all appointments for a specific date.',
  })
  @ApiQuery({
    name: 'date',
    description: 'Date in YYYY-MM-DD format',
    example: '2025-10-07',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description: 'Appointments for the specified date retrieved successfully',
  })
  findByDate(@Query('date') date: string) {
    return this.appointmentService.findByDate(date);
  }

  @Get('by-service')
  @ApiOperation({
    summary: 'Get appointments by service and date',
    description:
      'Retrieve all appointments for a specific service on a given date.',
  })
  @ApiQuery({
    name: 'serviceId',
    description: 'ID of the service',
    example: 1,
    required: true,
  })
  @ApiQuery({
    name: 'date',
    description: 'Date in YYYY-MM-DD format',
    example: '2025-10-07',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description:
      'Appointments for the specified service and date retrieved successfully',
  })
  findByServiceAndDate(
    @Query('serviceId', ParseIntPipe) serviceId: number,
    @Query('date') date: string,
  ) {
    return this.appointmentService.findByServiceAndDate(serviceId, date);
  }

  @Get('by-doctor')
  @ApiOperation({
    summary: 'Get appointments by doctor and date',
    description:
      'Retrieve all appointments for a specific doctor on a given date.',
  })
  @ApiQuery({
    name: 'doctorId',
    description: 'ID of the doctor',
    example: 1,
    required: true,
  })
  @ApiQuery({
    name: 'date',
    description: 'Date in YYYY-MM-DD format',
    example: '2025-10-07',
    required: true,
  })
  @ApiResponse({
    status: 200,
    description:
      'Appointments for the specified doctor and date retrieved successfully',
  })
  findByDoctorAndDate(
    @Query('doctorId', ParseIntPipe) doctorId: number,
    @Query('date') date: string,
  ) {
    return this.appointmentService.findByDoctorAndDate(doctorId, date);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get appointment by ID',
    description: 'Retrieve a specific appointment by its ID with full details.',
  })
  @ApiParam({
    name: 'id',
    description: 'Appointment ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Appointment retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Appointment not found',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.appointmentService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Update an appointment',
    description: 'Update an existing appointment. All fields are optional.',
  })
  @ApiParam({
    name: 'id',
    description: 'Appointment ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Appointment updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Appointment not found',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAppointmentDto: UpdateAppointmentDto,
  ) {
    return this.appointmentService.update(id, updateAppointmentDto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: 'Delete an appointment',
    description:
      'Permanently delete an appointment. This action cannot be undone.',
  })
  @ApiParam({
    name: 'id',
    description: 'Appointment ID',
    example: 1,
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Appointment deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Appointment not found',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.appointmentService.remove(id);
  }
}
