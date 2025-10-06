# Example Usage

This document demonstrates how to use the Clinic Scheduling System with practical examples.

## Setup Instructions

1. **Set up the database**:

   ```bash
   # Create a PostgreSQL database
   createdb clinic_scheduling

   # Update your .env file with the correct DATABASE_URL
   DATABASE_URL="postgresql://username:password@localhost:5432/clinic_scheduling?schema=public"
   ```

2. **Run migrations and seed data**:

   ```bash
   pnpm prisma:migrate
   pnpm prisma:seed
   ```

3. **Start the application**:
   ```bash
   pnpm start:dev
   ```

## Example API Calls

### 1. Get Available Slots for a Service

**Request**:

```bash
curl "http://localhost:3000/scheduling/available-slots?serviceId=1&date=2025-10-07"
```

**Response**:

```json
{
  "service": "General Consultation",
  "date": "2025-10-07",
  "availableSlots": [
    "09:00",
    "09:30",
    "10:00",
    "10:30",
    "11:00",
    "11:30",
    "12:00",
    "14:00",
    "14:30",
    "15:00",
    "15:30",
    "16:00",
    "16:30"
  ],
  "totalSlots": 13,
  "bookedSlots": 0
}
```

### 2. Get Available Slots for a Specific Doctor

**Request**:

```bash
curl "http://localhost:3000/scheduling/available-slots?serviceId=1&date=2025-10-07&doctorId=1"
```

### 3. Create an Appointment

**Request**:

```bash
curl -X POST http://localhost:3000/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "serviceId": 1,
    "doctorId": 1,
    "patientName": "John Doe",
    "patientPhone": "+1-555-0123",
    "patientEmail": "john.doe@email.com",
    "startTime": "09:00",
    "endTime": "09:30",
    "date": "2025-10-07",
    "clinicId": 1,
    "status": "CONFIRMED"
  }'
```

**Response**:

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
  "notes": null,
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

### 4. Check Available Slots After Booking

**Request**:

```bash
curl "http://localhost:3000/scheduling/available-slots?serviceId=1&date=2025-10-07"
```

**Response** (note that 09:00 is no longer available):

```json
{
  "service": "General Consultation",
  "date": "2025-10-07",
  "availableSlots": [
    "09:35",
    "10:00",
    "10:30",
    "11:00",
    "11:30",
    "12:00",
    "14:00",
    "14:30",
    "15:00",
    "15:30",
    "16:00",
    "16:30"
  ],
  "totalSlots": 13,
  "bookedSlots": 1
}
```

### 5. Test Parallel Service (Blood Test)

**Request**:

```bash
curl "http://localhost:3000/scheduling/available-slots?serviceId=2&date=2025-10-07"
```

**Response**:

```json
{
  "service": "Blood Test",
  "date": "2025-10-07",
  "availableSlots": [
    "08:00",
    "08:15",
    "08:30",
    "08:45",
    "09:00",
    "09:15",
    "09:30",
    "09:45",
    "10:00",
    "10:15",
    "10:30",
    "10:45",
    "11:00",
    "11:15",
    "11:30",
    "11:45",
    "12:00",
    "12:15",
    "12:30",
    "12:45",
    "13:00",
    "13:15",
    "13:30",
    "13:45",
    "14:00",
    "14:15",
    "14:30",
    "14:45",
    "15:00",
    "15:15",
    "15:30",
    "15:45",
    "16:00",
    "16:15",
    "16:30",
    "16:45",
    "17:00",
    "17:15",
    "17:30",
    "17:45"
  ],
  "totalSlots": 40,
  "bookedSlots": 0
}
```

### 6. Create Multiple Parallel Appointments

```bash
# Book 3 patients for the same time slot (max parallel slots for blood test)
curl -X POST http://localhost:3000/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "serviceId": 2,
    "patientName": "Patient 1",
    "startTime": "09:00",
    "endTime": "09:15",
    "date": "2025-10-07",
    "clinicId": 1
  }'

curl -X POST http://localhost:3000/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "serviceId": 2,
    "patientName": "Patient 2",
    "startTime": "09:00",
    "endTime": "09:15",
    "date": "2025-10-07",
    "clinicId": 1
  }'

curl -X POST http://localhost:3000/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "serviceId": 2,
    "patientName": "Patient 3",
    "startTime": "09:00",
    "endTime": "09:15",
    "date": "2025-10-07",
    "clinicId": 1
  }'
```

### 7. Check Available Slots After Parallel Bookings

**Request**:

```bash
curl "http://localhost:3000/scheduling/available-slots?serviceId=2&date=2025-10-07"
```

**Response** (09:00 is no longer available as it reached max parallel slots):

```json
{
  "service": "Blood Test",
  "date": "2025-10-07",
  "availableSlots": [
    "08:00",
    "08:15",
    "08:30",
    "08:45",
    "09:15",
    "09:30",
    "09:45",
    "10:00",
    "10:15",
    "10:30",
    "10:45",
    "11:00",
    "11:15",
    "11:30",
    "11:45",
    "12:00",
    "12:15",
    "12:30",
    "12:45",
    "13:00",
    "13:15",
    "13:30",
    "13:45",
    "14:00",
    "14:15",
    "14:30",
    "14:45",
    "15:00",
    "15:15",
    "15:30",
    "15:45",
    "16:00",
    "16:15",
    "16:30",
    "16:45",
    "17:00",
    "17:15",
    "17:30",
    "17:45"
  ],
  "totalSlots": 40,
  "bookedSlots": 3
}
```

## Testing Different Scenarios

### Scenario 1: Non-Clinical Service

```bash
# Get available slots for X-Ray (non-clinical, parallel)
curl "http://localhost:3000/scheduling/available-slots?serviceId=4&date=2025-10-07"
```

### Scenario 2: Physical Therapy (Long Duration with Buffer)

```bash
# Get available slots for Physical Therapy (45 min + 10 min buffer)
curl "http://localhost:3000/scheduling/available-slots?serviceId=3&date=2025-10-07"
```

### Scenario 3: Cardiology Consultation (Long Duration)

```bash
# Get available slots for Cardiology (60 min + 15 min buffer)
curl "http://localhost:3000/scheduling/available-slots?serviceId=5&date=2025-10-07"
```

## Viewing Data

### List All Services

```bash
curl http://localhost:3000/services
```

### List All Doctors

```bash
curl http://localhost:3000/doctors
```

### List All Appointments for a Date

```bash
curl "http://localhost:3000/appointments/by-date?date=2025-10-07"
```

### View Database in Prisma Studio

```bash
pnpm prisma:studio
```

This will open a web interface at `http://localhost:5555` where you can view and edit the database data.

## Troubleshooting

1. **Database Connection Issues**: Ensure PostgreSQL is running and the DATABASE_URL is correct
2. **Migration Issues**: Run `pnpm prisma:migrate reset` to reset the database
3. **Type Errors**: Run `pnpm prisma:generate` to regenerate the Prisma client
4. **Port Conflicts**: Change the PORT in your .env file if 3000 is already in use
