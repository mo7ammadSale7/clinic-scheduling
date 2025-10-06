# Clinic Scheduling API Documentation

## Overview

The Clinic Scheduling API is a comprehensive system for managing complex appointment scheduling scenarios in healthcare facilities. It handles multiple doctors, various service types, parallel services, and real-time availability calculations.

## Features

- **Complex Scheduling Logic**: Handles multiple doctors, services, and appointment types
- **Parallel Services**: Support for services that can handle multiple patients simultaneously
- **Clinical vs Non-Clinical**: Different logic for services requiring doctors vs. those that don't
- **Buffer Time Management**: Configurable buffer time between appointments
- **Real-time Availability**: Calculate available slots considering all constraints
- **Doctor Schedules**: Individual doctor working hours and availability
- **Appointment Management**: Full CRUD operations for appointments
- **Exception Handling**: Support for holidays, breaks, and special closures

## Base URL

- **Development**: `http://localhost:3000`
- **Production**: `https://api.clinic-scheduling.com`

## API Documentation

Interactive API documentation is available at: `http://localhost:3000/api/docs`

## Authentication

Currently, all endpoints are public. In a production environment, implement proper authentication.

## Rate Limiting

Consider implementing rate limiting for production use.

---

## Endpoints

### Scheduling

#### Get Available Slots

**GET** `/scheduling/available-slots`

Calculate and return available appointment slots for a specific service on a given date.

**Query Parameters:**

- `serviceId` (required): ID of the service to check availability for
- `date` (required): Date in YYYY-MM-DD format
- `doctorId` (optional): Specific doctor ID for clinical services
- `clinicId` (optional): Clinic ID (required for non-clinical services)

**Example Request:**

```bash
GET /scheduling/available-slots?serviceId=1&date=2025-10-07&doctorId=1
```

**Example Response:**

```json
{
  "service": "General Consultation",
  "date": "2025-10-07",
  "availableSlots": ["09:00", "09:30", "10:00", "10:30", "11:00"],
  "totalSlots": 16,
  "bookedSlots": 2
}
```

**Status Codes:**

- `200`: Available slots retrieved successfully
- `400`: Bad request - Invalid parameters or service not found
- `404`: No doctors available for the service

---

### Appointments

#### Create Appointment

**POST** `/appointments`

Create a new appointment with comprehensive validation.

**Request Body:**

```json
{
  "serviceId": 1,
  "doctorId": 1,
  "patientName": "John Doe",
  "patientPhone": "+1-555-0123",
  "patientEmail": "john.doe@email.com",
  "startTime": "09:00",
  "endTime": "09:30",
  "date": "2025-10-07",
  "status": "CONFIRMED",
  "notes": "Patient has allergies to penicillin",
  "clinicId": 1
}
```

**Response:**

```json
{
  "id": 1,
  "serviceId": 1,
  "doctorId": 1,
  "patientName": "John Doe",
  "patientPhone": "+1-555-0123",
  "patientEmail": "john.doe@email.com",
  "startTime": "09:00",
  "endTime": "09:30",
  "date": "2025-10-07T00:00:00.000Z",
  "status": "CONFIRMED",
  "notes": "Patient has allergies to penicillin",
  "clinicId": 1,
  "createdAt": "2025-01-05T10:00:00.000Z",
  "updatedAt": "2025-01-05T10:00:00.000Z",
  "service": {
    "id": 1,
    "name": "General Consultation",
    "description": "General medical consultation with doctor",
    "duration": 30,
    "isClinical": true,
    "isParallel": false,
    "maxParallelSlots": 1,
    "bufferTime": 5,
    "price": 150.0
  },
  "doctor": {
    "id": 1,
    "firstName": "Dr. Sarah",
    "lastName": "Johnson",
    "email": "sarah.johnson@medcare.com",
    "specialization": "General Medicine"
  },
  "clinic": {
    "id": 1,
    "name": "MedCare Clinic",
    "address": "123 Health Street, Medical City"
  }
}
```

**Status Codes:**

- `201`: Appointment created successfully
- `400`: Bad request - Validation failed or business rules violated
- `409`: Conflict - Time slot not available or appointment conflicts

#### Get All Appointments

**GET** `/appointments`

Retrieve all appointments with their associated service, doctor, and clinic information.

#### Get Appointments by Date

**GET** `/appointments/by-date?date=2025-10-07`

Retrieve all appointments for a specific date.

#### Get Appointments by Service and Date

**GET** `/appointments/by-service?serviceId=1&date=2025-10-07`

Retrieve all appointments for a specific service on a given date.

#### Get Appointments by Doctor and Date

**GET** `/appointments/by-doctor?doctorId=1&date=2025-10-07`

Retrieve all appointments for a specific doctor on a given date.

#### Get Appointment by ID

**GET** `/appointments/:id`

Retrieve a specific appointment by its ID with full details.

#### Update Appointment

**PATCH** `/appointments/:id`

Update an existing appointment. All fields are optional.

#### Delete Appointment

**DELETE** `/appointments/:id`

Permanently delete an appointment. This action cannot be undone.

---

### Doctors

#### Create Doctor

**POST** `/doctors`

Create a new doctor profile with basic information and clinic assignment.

**Request Body:**

```json
{
  "firstName": "Dr. Sarah",
  "lastName": "Johnson",
  "email": "sarah.johnson@medcare.com",
  "phone": "+1-555-0123",
  "specialization": "General Medicine",
  "clinicId": 1
}
```

#### Get All Doctors

**GET** `/doctors`

Retrieve all doctors with their associated clinic and service information.

#### Get Doctor by ID

**GET** `/doctors/:id`

Retrieve a specific doctor by ID with full details including schedules and services.

#### Update Doctor

**PATCH** `/doctors/:id`

Update an existing doctor profile. All fields are optional.

#### Delete Doctor

**DELETE** `/doctors/:id`

Permanently delete a doctor. This will also delete all associated schedules and exceptions.

#### Assign Service to Doctor

**POST** `/doctors/:id/services/:serviceId`

Assign a service to a doctor, allowing them to provide that service.

#### Remove Service from Doctor

**DELETE** `/doctors/:id/services/:serviceId`

Remove a service from a doctor.

#### Get Doctor Services

**GET** `/doctors/:id/services`

Retrieve all services that a doctor provides.

---

### Doctor Schedules

#### Create Doctor Schedule

**POST** `/doctors/schedules`

Create a new working schedule for a doctor on specific days of the week.

**Request Body:**

```json
{
  "doctorId": 1,
  "dayOfWeek": 1,
  "startTime": "09:00",
  "endTime": "17:00",
  "isActive": true
}
```

#### Get Doctor Schedules

**GET** `/doctors/:id/schedules`

Retrieve all working schedules for a specific doctor.

#### Get Specific Doctor Schedule

**GET** `/doctors/schedules/:scheduleId`

Retrieve a specific doctor schedule by its ID.

#### Update Doctor Schedule

**PATCH** `/doctors/schedules/:scheduleId`

Update an existing doctor schedule.

#### Delete Doctor Schedule

**DELETE** `/doctors/schedules/:scheduleId`

Delete a doctor schedule. This will affect availability calculations.

---

### Doctor Exceptions

#### Create Doctor Exception

**POST** `/doctors/exceptions`

Create an exception (holiday, sick leave, etc.) for a doctor on specific dates.

**Request Body:**

```json
{
  "doctorId": 1,
  "date": "2025-12-25",
  "startTime": "00:00",
  "endTime": "23:59",
  "reason": "Christmas Holiday",
  "isAllDay": true
}
```

#### Get Doctor Exceptions

**GET** `/doctors/:id/exceptions`

Retrieve all exceptions (holidays, breaks) for a specific doctor.

#### Get Specific Doctor Exception

**GET** `/doctors/exceptions/:exceptionId`

Retrieve a specific doctor exception by its ID.

#### Update Doctor Exception

**PATCH** `/doctors/exceptions/:exceptionId`

Update an existing doctor exception.

#### Delete Doctor Exception

**DELETE** `/doctors/exceptions/:exceptionId`

Delete a doctor exception.

---

### Clinics

#### Create Clinic

**POST** `/clinics`

Create a new clinic with operating hours and contact information.

#### Get All Clinics

**GET** `/clinics`

Retrieve all clinics with their associated doctors and services.

#### Get Clinic by ID

**GET** `/clinics/:id`

Retrieve a specific clinic by ID with full details.

#### Update Clinic

**PATCH** `/clinics/:id`

Update an existing clinic. All fields are optional.

#### Delete Clinic

**DELETE** `/clinics/:id`

Permanently delete a clinic. This will also delete all associated doctors and appointments.

---

### Clinic Exceptions

#### Create Clinic Exception

**POST** `/clinics/exceptions`

Create an exception (holiday, maintenance, etc.) for a clinic on specific dates.

#### Get Clinic Exceptions

**GET** `/clinics/:id/exceptions`

Retrieve all exceptions for a specific clinic.

#### Get Specific Clinic Exception

**GET** `/clinics/exceptions/:exceptionId`

Retrieve a specific clinic exception by its ID.

#### Update Clinic Exception

**PATCH** `/clinics/exceptions/:exceptionId`

Update an existing clinic exception.

#### Delete Clinic Exception

**DELETE** `/clinics/exceptions/:exceptionId`

Delete a clinic exception.

---

### Services

#### Create Service

**POST** `/services`

Create a new service with duration, pricing, and scheduling rules.

#### Get All Services

**GET** `/services`

Retrieve all services with their associated doctors and clinics.

#### Get Service by ID

**GET** `/services/:id`

Retrieve a specific service by ID with full details.

#### Update Service

**PATCH** `/services/:id`

Update an existing service. All fields are optional.

#### Delete Service

**DELETE** `/services/:id`

Permanently delete a service. This will also delete all associated appointments.

---

## Data Models

### Appointment

```typescript
interface Appointment {
  id: number;
  serviceId: number;
  doctorId?: number;
  patientName: string;
  patientPhone?: string;
  patientEmail?: string;
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  date: Date;
  status: AppointmentStatus;
  notes?: string;
  clinicId: number;
  createdAt: Date;
  updatedAt: Date;
  service: Service;
  doctor?: Doctor;
  clinic: Clinic;
}
```

### Doctor

```typescript
interface Doctor {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  specialization: string;
  clinicId: number;
  createdAt: Date;
  updatedAt: Date;
  clinic: Clinic;
  schedules: DoctorSchedule[];
  services: DoctorService[];
  exceptions: DoctorException[];
}
```

### Service

```typescript
interface Service {
  id: number;
  name: string;
  description: string;
  duration: number; // in minutes
  isClinical: boolean;
  isParallel: boolean;
  maxParallelSlots: number;
  bufferTime: number; // in minutes
  price: number;
  createdAt: Date;
  updatedAt: Date;
  doctors: DoctorService[];
}
```

### Clinic

```typescript
interface Clinic {
  id: number;
  name: string;
  address: string;
  phone?: string;
  email?: string;
  workingHoursStart: string; // HH:MM format
  workingHoursEnd: string; // HH:MM format
  createdAt: Date;
  updatedAt: Date;
  doctors: Doctor[];
  appointments: Appointment[];
  exceptions: ClinicException[];
}
```

### DoctorSchedule

```typescript
interface DoctorSchedule {
  id: number;
  doctorId: number;
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  doctor: Doctor;
}
```

### DoctorException

```typescript
interface DoctorException {
  id: number;
  doctorId: number;
  date: Date;
  startTime?: string; // HH:MM format
  endTime?: string; // HH:MM format
  reason: string;
  isAllDay: boolean;
  createdAt: Date;
  updatedAt: Date;
  doctor: Doctor;
}
```

### ClinicException

```typescript
interface ClinicException {
  id: number;
  clinicId: number;
  date: Date;
  startTime?: string; // HH:MM format
  endTime?: string; // HH:MM format
  reason: string;
  isAllDay: boolean;
  createdAt: Date;
  updatedAt: Date;
  clinic: Clinic;
}
```

## Enums

### AppointmentStatus

```typescript
enum AppointmentStatus {
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
  NO_SHOW = 'NO_SHOW',
}
```

## Error Handling

The API uses standard HTTP status codes and returns error responses in the following format:

```json
{
  "statusCode": 400,
  "timestamp": "2025-01-05T10:00:00.000Z",
  "path": "/appointments",
  "message": "Validation failed",
  "errors": ["serviceId must be a number", "patientName should not be empty"]
}
```

### Common Error Codes

- `400 Bad Request`: Invalid request data or validation errors
- `404 Not Found`: Resource not found
- `409 Conflict`: Business rule violation (e.g., time slot not available)
- `500 Internal Server Error`: Unexpected server error

## Business Rules

### Appointment Creation

1. **Service Validation**: The service must exist and be active
2. **Doctor Validation**: For clinical services, a doctor must be specified and must provide the service
3. **Time Validation**: Appointment times must be within working hours
4. **Availability Check**: The time slot must be available and not conflict with existing appointments
5. **Buffer Time**: Non-parallel services must respect buffer time between appointments
6. **Parallel Capacity**: Parallel services cannot exceed maximum parallel slots

### Scheduling Logic

1. **Clinical Services**: Use doctor schedules and availability
2. **Non-Clinical Services**: Use clinic operating hours
3. **Exception Handling**: Consider doctor and clinic exceptions (holidays, breaks)
4. **Time Slot Generation**: Generate slots based on service duration and buffer time
5. **Conflict Detection**: Check for overlapping appointments and capacity limits

### Working Hours

1. **Doctor Schedules**: Individual schedules for each day of the week
2. **Clinic Hours**: Operating hours for non-clinical services
3. **Exception Override**: Exceptions can override regular schedules
4. **Partial Day Exceptions**: Support for partial-day unavailability

## Examples

### Complete Booking Flow

1. **Check Available Slots**:

   ```bash
   GET /scheduling/available-slots?serviceId=1&date=2025-10-07&doctorId=1
   ```

2. **Create Appointment**:

   ```bash
   POST /appointments
   {
     "serviceId": 1,
     "doctorId": 1,
     "patientName": "John Doe",
     "startTime": "09:00",
     "endTime": "09:30",
     "date": "2025-10-07",
     "clinicId": 1
   }
   ```

3. **Verify Appointment**:
   ```bash
   GET /appointments/1
   ```

### Setting Up Doctor Schedule

1. **Create Doctor**:

   ```bash
   POST /doctors
   {
     "firstName": "Dr. Sarah",
     "lastName": "Johnson",
     "email": "sarah.johnson@medcare.com",
     "specialization": "General Medicine",
     "clinicId": 1
   }
   ```

2. **Assign Service**:

   ```bash
   POST /doctors/1/services/1
   ```

3. **Create Schedule**:

   ```bash
   POST /doctors/schedules
   {
     "doctorId": 1,
     "dayOfWeek": 1,
     "startTime": "09:00",
     "endTime": "17:00"
   }
   ```

4. **Add Holiday Exception**:
   ```bash
   POST /doctors/exceptions
   {
     "doctorId": 1,
     "date": "2025-12-25",
     "reason": "Christmas Holiday",
     "isAllDay": true
   }
   ```

## Rate Limiting

Consider implementing rate limiting for production use to prevent abuse.

## Security Considerations

1. **Input Validation**: All inputs are validated using class-validator
2. **SQL Injection**: Protected by Prisma ORM
3. **XSS Protection**: Input sanitization recommended for production
4. **Authentication**: Implement proper authentication for production
5. **HTTPS**: Use HTTPS in production environments

## Support

For support and questions, please contact the development team or refer to the interactive API documentation at `/api/docs`.
