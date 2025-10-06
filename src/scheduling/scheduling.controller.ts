import { Controller, Get, Query, ValidationPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { SchedulingService } from './scheduling.service';
import { AvailableSlotsDto } from './dto/available-slots.dto';

@ApiTags('scheduling')
@Controller('scheduling')
export class SchedulingController {
  constructor(private readonly schedulingService: SchedulingService) {}

  @Get('available-slots')
  @ApiOperation({
    summary: 'Get available appointment slots',
    description: `
      Calculate and return available appointment slots for a specific service on a given date.

      This endpoint handles complex scheduling scenarios including:
      - **Clinical Services**: Requires a doctor, uses doctor schedules and availability
      - **Non-Clinical Services**: Uses clinic operating hours, requires clinicId
      - **Parallel Services**: Can handle multiple patients simultaneously
      - **Exception Handling**: Considers doctor/clinic holidays and breaks
      - **Buffer Time**: Accounts for service-specific buffer times

      The system automatically:
      - Merges working hours from multiple doctors (if no specific doctor requested)
      - Filters out booked time slots
      - Applies buffer time for non-parallel services
      - Respects maximum parallel capacity for parallel services
      - Considers doctor and clinic exceptions (holidays, breaks)
    `,
  })
  @ApiResponse({
    status: 200,
    description: 'Available slots retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        service: {
          type: 'string',
          description: 'Name of the service',
          example: 'General Consultation',
        },
        date: {
          type: 'string',
          description: 'Date for which slots were calculated',
          example: '2025-10-07',
        },
        availableSlots: {
          type: 'array',
          items: {
            type: 'string',
            format: 'time',
          },
          description: 'Array of available time slots in HH:MM format',
          example: ['09:00', '09:30', '10:00', '10:30', '11:00'],
        },
        totalSlots: {
          type: 'number',
          description: 'Total number of possible slots for the day',
          example: 16,
        },
        bookedSlots: {
          type: 'number',
          description: 'Number of already booked slots',
          example: 2,
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid parameters or service not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Service with ID 999 not found' },
        error: { type: 'string', example: 'Bad Request' },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Resource not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: {
          type: 'string',
          example: 'No doctors available for service General Consultation',
        },
        error: { type: 'string', example: 'Not Found' },
      },
    },
  })
  getAvailableSlots(@Query(ValidationPipe) query: AvailableSlotsDto) {
    return this.schedulingService.getAvailableSlots(query);
  }
}
