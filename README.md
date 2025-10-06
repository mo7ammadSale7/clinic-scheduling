# Clinic Scheduling System

A comprehensive clinic scheduling system built with NestJS and Prisma that handles complex appointment scheduling scenarios including parallel services, multiple doctors, clinical/non-clinical services, and real-time availability calculation.

## 🚀 Features

- **Complex Scheduling Logic**: Handles multiple doctors, services, and appointment types
- **Parallel Services**: Support for services that can handle multiple patients simultaneously
- **Clinical vs Non-Clinical**: Different logic for services requiring doctors vs. those that don't
- **Buffer Time Management**: Configurable buffer time between appointments
- **Real-time Availability**: Calculate available slots considering all constraints
- **Doctor Schedules**: Individual doctor working hours and availability
- **Appointment Management**: Full CRUD operations for appointments
- **Exception Handling**: Support for holidays, breaks, and special closures
- **Comprehensive Validation**: Multi-layered validation and conflict detection
- **Interactive API Documentation**: Swagger/OpenAPI documentation
- **Edge Case Handling**: Time zone issues, midnight rollover, and other scenarios
- **Conflict Prevention**: Advanced conflict detection and prevention

## Database Schema

The system uses PostgreSQL with Prisma ORM and includes the following entities:

### Core Entities

- **Clinic**: Basic clinic information and operating hours
- **Doctor**: Doctor details, specialization, and clinic association
- **Service**: Service definitions with duration, type, and parallel capabilities
- **DoctorSchedule**: Individual doctor working hours per day
- **DoctorService**: Many-to-many relationship between doctors and services
- **Appointment**: Booked appointments with patient information
- **DoctorException**: Doctor unavailability (holidays, breaks, meetings)
- **ClinicException**: Clinic closures and special hours

### Key Service Properties

- `duration`: Service duration in minutes
- `isClinical`: Whether the service requires a doctor
- `isParallel`: Whether multiple patients can be served simultaneously
- `maxParallelSlots`: Maximum concurrent patients for parallel services
- `bufferTime`: Buffer time between appointments in minutes

## Installation & Setup

### Prerequisites

- Node.js (v18 or higher)
- PostgreSQL database
- pnpm package manager

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Database Setup

Create a PostgreSQL database and update the connection string in your environment:

```bash
# Create .env file
DATABASE_URL="postgresql://username:password@localhost:5432/clinic_scheduling?schema=public"
PORT=3000
NODE_ENV=development
```

### 3. Run Database Migrations

```bash
# Generate Prisma client
pnpm prisma:generate

# Run migrations
pnpm prisma:migrate

# Seed the database with sample data
pnpm prisma:seed
```

### 4. Start the Application

```bash
# Development mode
pnpm start:dev

# Production mode
pnpm start:prod
```

The application will be available at `http://localhost:3000`

## 📚 Documentation

> **📋 Quick Links**: For detailed API reference, see [API_DOCUMENTATION.md](API_DOCUMENTATION.md). For practical examples and usage scenarios, see [example-usage.md](example-usage.md).

### Interactive API Documentation

- **Swagger UI**: `http://localhost:3000/api/docs`
- Comprehensive API documentation with examples and schemas

### Additional Documentation

- **[📖 Complete API Documentation](API_DOCUMENTATION.md)**: Comprehensive API reference with all endpoints, data models, business rules, and detailed examples
- **[🚀 Example Usage Guide](example-usage.md)**: Step-by-step examples showing how to use the system with practical scenarios and curl commands

## API Documentation

> **📖 For complete API reference**: See [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for detailed endpoint documentation, data models, business rules, and comprehensive examples.

### Core Endpoint: Available Slots

**GET** `/scheduling/available-slots`

Calculate available appointment slots for a specific service on a given date.

#### Query Parameters

- `serviceId` (required): ID of the service
- `date` (required): Date in YYYY-MM-DD format
- `doctorId` (optional): Specific doctor ID (for clinical services)

#### Example Request

```bash
GET /scheduling/available-slots?serviceId=3&date=2025-10-07
```

#### Example Response

```json
{
  "service": "Physical Therapy Session",
  "date": "2025-10-07",
  "availableSlots": [
    "09:00",
    "09:30",
    "10:00",
    "10:30",
    "11:00",
    "14:00",
    "14:30",
    "15:00"
  ],
  "totalSlots": 16,
  "bookedSlots": 2
}
```

### CRUD Endpoints

#### Clinics

- `GET /clinics` - List all clinics
- `POST /clinics` - Create new clinic
- `GET /clinics/:id` - Get clinic details
- `PATCH /clinics/:id` - Update clinic
- `DELETE /clinics/:id` - Delete clinic

#### Clinic Exceptions

- `POST /clinics/exceptions` - Create clinic exception
- `GET /clinics/:id/exceptions` - Get clinic exceptions
- `GET /clinics/exceptions/:exceptionId` - Get specific exception
- `PATCH /clinics/exceptions/:exceptionId` - Update exception
- `DELETE /clinics/exceptions/:exceptionId` - Delete exception

#### Doctors

- `GET /doctors` - List all doctors
- `POST /doctors` - Create new doctor
- `GET /doctors/:id` - Get doctor details
- `PATCH /doctors/:id` - Update doctor
- `DELETE /doctors/:id` - Delete doctor
- `POST /doctors/:id/services/:serviceId` - Assign service to doctor
- `DELETE /doctors/:id/services/:serviceId` - Remove service from doctor
- `GET /doctors/:id/services` - Get doctor's services

#### Doctor Schedules

- `POST /doctors/schedules` - Create doctor schedule
- `GET /doctors/:id/schedules` - Get doctor schedules
- `GET /doctors/schedules/:scheduleId` - Get specific schedule
- `PATCH /doctors/schedules/:scheduleId` - Update schedule
- `DELETE /doctors/schedules/:scheduleId` - Delete schedule

#### Doctor Exceptions

- `POST /doctors/exceptions` - Create doctor exception
- `GET /doctors/:id/exceptions` - Get doctor exceptions
- `GET /doctors/exceptions/:exceptionId` - Get specific exception
- `PATCH /doctors/exceptions/:exceptionId` - Update exception
- `DELETE /doctors/exceptions/:exceptionId` - Delete exception

#### Services

- `GET /services` - List all services
- `POST /services` - Create new service
- `GET /services/:id` - Get service details
- `PATCH /services/:id` - Update service
- `DELETE /services/:id` - Delete service
- `GET /services/:id/doctors` - Get doctors providing this service

#### Appointments

- `GET /appointments` - List all appointments
- `POST /appointments` - Create new appointment
- `GET /appointments/:id` - Get appointment details
- `PATCH /appointments/:id` - Update appointment
- `DELETE /appointments/:id` - Cancel appointment
- `GET /appointments/by-date?date=YYYY-MM-DD` - Get appointments by date
- `GET /appointments/by-service?serviceId=X&date=YYYY-MM-DD` - Get appointments by service and date
- `GET /appointments/by-doctor?doctorId=X&date=YYYY-MM-DD` - Get appointments by doctor and date

## Scheduling Algorithm

The core scheduling logic handles multiple complex scenarios:

### 1. Service Type Detection

- **Clinical Services**: Require a doctor, use doctor schedules
- **Non-Clinical Services**: Use clinic operating hours

### 2. Working Hours Calculation

- For clinical services: Merge all available doctor schedules
- For non-clinical services: Use clinic operating hours
- Handle multiple doctors providing the same service

### 3. Slot Generation

- Generate time slots based on service duration
- Respect working hours boundaries
- Handle different slot durations per service

### 4. Conflict Resolution

#### Parallel Services

- Track concurrent bookings per time slot
- Allow up to `maxParallelSlots` concurrent patients
- Example: Blood test can handle 3 patients simultaneously

#### Non-Parallel Services

- Block entire service duration + buffer time
- Prevent overlapping appointments
- Example: Consultation blocks 30 minutes + 5 minutes buffer

### 5. Availability Filtering

- Exclude booked time slots
- Apply buffer time for non-parallel services
- Respect doctor availability for clinical services

## Example Scenarios

### Scenario 1: General Consultation (Clinical, Non-Parallel)

- **Service**: General Consultation (30 min, 5 min buffer)
- **Doctor**: Dr. Sarah Johnson (9 AM - 5 PM)
- **Existing Bookings**: 9:00-9:30, 10:00-10:30
- **Available Slots**: 9:35, 10:35, 11:00, 11:30, 12:00, etc.

### Scenario 2: Blood Test (Non-Clinical, Parallel)

- **Service**: Blood Test (15 min, max 3 parallel)
- **Clinic Hours**: 8 AM - 6 PM
- **Existing Bookings**: 9:00 (2 patients), 9:15 (1 patient)
- **Available Slots**: 9:00 (1 slot left), 9:15 (2 slots left), 9:30, 9:45, etc.

### Scenario 3: Physical Therapy (Clinical, Non-Parallel)

- **Service**: Physical Therapy (45 min, 10 min buffer)
- **Doctor**: Dr. Michael Chen (9 AM - 5 PM)
- **Existing Bookings**: 10:00-10:45
- **Available Slots**: 9:00, 9:45, 10:55, 11:40, 12:25, etc.

## Development

### Project Structure

```
src/
├── prisma/           # Database configuration
├── clinic/           # Clinic management
├── doctor/           # Doctor management
├── service/          # Service management
├── appointment/      # Appointment management
├── scheduling/       # Core scheduling logic
└── main.ts          # Application entry point
```

### Key Files

- `src/scheduling/scheduling.service.ts` - Core scheduling algorithm
- `prisma/schema.prisma` - Database schema
- `prisma/seed.ts` - Sample data
- `src/scheduling/dto/available-slots.dto.ts` - API validation

### Testing the System

1. **Start the application**: `pnpm start:dev`
2. **Check available slots**:
   ```bash
   curl "http://localhost:3000/scheduling/available-slots?serviceId=1&date=2025-10-07"
   ```
3. **Create an appointment**:
   ```bash
   curl -X POST http://localhost:3000/appointments \
     -H "Content-Type: application/json" \
     -d '{
       "serviceId": 1,
       "doctorId": 1,
       "patientName": "John Doe",
       "startTime": "09:00",
       "endTime": "09:30",
       "date": "2025-10-07",
       "clinicId": 1
     }'
   ```

> **💡 For more comprehensive examples**: See [example-usage.md](example-usage.md) for detailed scenarios including parallel services, different service types, and complete workflow examples.

## Database Management

### Useful Commands

```bash
# View database in Prisma Studio
pnpm prisma:studio

# Reset database and reseed
pnpm prisma:migrate reset

# Generate new migration after schema changes
pnpm prisma:migrate dev --name your-migration-name
```

## Scalability Considerations

- **Multi-branch Support**: Clinic entity supports multiple locations
- **Service-based Architecture**: Easy to add new features and modules
- **Database Indexing**: Optimized queries for frequently accessed data
- **Parallel Processing**: Efficient handling of concurrent bookings
- **Caching Ready**: Architecture supports Redis caching for availability queries

## License

This project is licensed under the MIT License.
