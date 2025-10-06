# Clinic Scheduling API - Usage Examples

This document provides comprehensive examples of how to use the Clinic Scheduling API for various scenarios.

## Table of Contents

1. [Setup and Configuration](#setup-and-configuration)
2. [Basic Clinic Setup](#basic-clinic-setup)
3. [Doctor Management](#doctor-management)
4. [Service Configuration](#service-configuration)
5. [Scheduling Examples](#scheduling-examples)
6. [Appointment Booking](#appointment-booking)
7. [Exception Handling](#exception-handling)
8. [Advanced Scenarios](#advanced-scenarios)

---

## Setup and Configuration

### 1. Start the Application

```bash
# Install dependencies
pnpm install

# Run database migrations
pnpm prisma migrate dev

# Seed the database
pnpm prisma db seed

# Start the development server
pnpm start:dev
```

The API will be available at `http://localhost:3000` and documentation at `http://localhost:3000/api/docs`.

---

## Basic Clinic Setup

### 1. Create a Clinic

```bash
curl -X POST http://localhost:3000/clinics \
  -H "Content-Type: application/json" \
  -d '{
    "name": "MedCare Clinic",
    "address": "123 Health Street, Medical City, MC 12345",
    "phone": "+1-555-0123",
    "email": "info@medcare.com",
    "workingHoursStart": "08:00",
    "workingHoursEnd": "18:00"
  }'
```

**Response:**

```json
{
  "id": 1,
  "name": "MedCare Clinic",
  "address": "123 Health Street, Medical City, MC 12345",
  "phone": "+1-555-0123",
  "email": "info@medcare.com",
  "workingHoursStart": "08:00",
  "workingHoursEnd": "18:00",
  "createdAt": "2025-01-05T10:00:00.000Z",
  "updatedAt": "2025-01-05T10:00:00.000Z"
}
```

### 2. Create Services

```bash
# Clinical Service - General Consultation
curl -X POST http://localhost:3000/services \
  -H "Content-Type: application/json" \
  -d '{
    "name": "General Consultation",
    "description": "General medical consultation with doctor",
    "duration": 30,
    "isClinical": true,
    "isParallel": false,
    "maxParallelSlots": 1,
    "bufferTime": 5,
    "price": 150.0
  }'

# Non-Clinical Service - Lab Test
curl -X POST http://localhost:3000/services \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Blood Test",
    "description": "Routine blood test",
    "duration": 15,
    "isClinical": false,
    "isParallel": true,
    "maxParallelSlots": 3,
    "bufferTime": 0,
    "price": 75.0
  }'

# Parallel Clinical Service - Vaccination
curl -X POST http://localhost:3000/services \
  -H "Content-Type: application/json" \
  -d '{
    "name": "COVID-19 Vaccination",
    "description": "COVID-19 vaccination administration",
    "duration": 20,
    "isClinical": true,
    "isParallel": true,
    "maxParallelSlots": 2,
    "bufferTime": 10,
    "price": 0.0
  }'
```

---

## Doctor Management

### 1. Create Doctors

```bash
# Doctor 1 - General Medicine
curl -X POST http://localhost:3000/doctors \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Dr. Sarah",
    "lastName": "Johnson",
    "email": "sarah.johnson@medcare.com",
    "phone": "+1-555-0124",
    "specialization": "General Medicine",
    "clinicId": 1
  }'

# Doctor 2 - Cardiology
curl -X POST http://localhost:3000/doctors \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Dr. Michael",
    "lastName": "Chen",
    "email": "michael.chen@medcare.com",
    "phone": "+1-555-0125",
    "specialization": "Cardiology",
    "clinicId": 1
  }'
```

### 2. Assign Services to Doctors

```bash
# Assign General Consultation to Dr. Sarah
curl -X POST http://localhost:3000/doctors/1/services/1

# Assign COVID-19 Vaccination to Dr. Sarah
curl -X POST http://localhost:3000/doctors/1/services/3

# Assign General Consultation to Dr. Michael
curl -X POST http://localhost:3000/doctors/2/services/1
```

### 3. Create Doctor Schedules

```bash
# Dr. Sarah - Monday to Friday, 9 AM to 5 PM
curl -X POST http://localhost:3000/doctors/schedules \
  -H "Content-Type: application/json" \
  -d '{
    "doctorId": 1,
    "dayOfWeek": 1,
    "startTime": "09:00",
    "endTime": "17:00",
    "isActive": true
  }'

# Dr. Sarah - Tuesday
curl -X POST http://localhost:3000/doctors/schedules \
  -H "Content-Type: application/json" \
  -d '{
    "doctorId": 1,
    "dayOfWeek": 2,
    "startTime": "09:00",
    "endTime": "17:00",
    "isActive": true
  }'

# Dr. Sarah - Wednesday
curl -X POST http://localhost:3000/doctors/schedules \
  -H "Content-Type: application/json" \
  -d '{
    "doctorId": 1,
    "dayOfWeek": 3,
    "startTime": "09:00",
    "endTime": "17:00",
    "isActive": true
  }'

# Dr. Sarah - Thursday
curl -X POST http://localhost:3000/doctors/schedules \
  -H "Content-Type: application/json" \
  -d '{
    "doctorId": 1,
    "dayOfWeek": 4,
    "startTime": "09:00",
    "endTime": "17:00",
    "isActive": true
  }'

# Dr. Sarah - Friday
curl -X POST http://localhost:3000/doctors/schedules \
  -H "Content-Type: application/json" \
  -d '{
    "doctorId": 1,
    "dayOfWeek": 5,
    "startTime": "09:00",
    "endTime": "17:00",
    "isActive": true
  }'

# Dr. Michael - Monday, Wednesday, Friday
curl -X POST http://localhost:3000/doctors/schedules \
  -H "Content-Type: application/json" \
  -d '{
    "doctorId": 2,
    "dayOfWeek": 1,
    "startTime": "10:00",
    "endTime": "16:00",
    "isActive": true
  }'

curl -X POST http://localhost:3000/doctors/schedules \
  -H "Content-Type: application/json" \
  -d '{
    "doctorId": 2,
    "dayOfWeek": 3,
    "startTime": "10:00",
    "endTime": "16:00",
    "isActive": true
  }'

curl -X POST http://localhost:3000/doctors/schedules \
  -H "Content-Type: application/json" \
  -d '{
    "doctorId": 2,
    "dayOfWeek": 5,
    "startTime": "10:00",
    "endTime": "16:00",
    "isActive": true
  }'
```

---

## Service Configuration

### 1. View All Services

```bash
curl -X GET http://localhost:3000/services
```

### 2. View Service Details

```bash
curl -X GET http://localhost:3000/services/1
```

### 3. Update Service

```bash
curl -X PATCH http://localhost:3000/services/1 \
  -H "Content-Type: application/json" \
  -d '{
    "price": 175.0,
    "bufferTime": 10
  }'
```

---

## Scheduling Examples

### 1. Check Available Slots for Clinical Service

```bash
# Check available slots for General Consultation on Monday
curl -X GET "http://localhost:3000/scheduling/available-slots?serviceId=1&date=2025-01-06&doctorId=1"
```

**Response:**

```json
{
  "service": "General Consultation",
  "date": "2025-01-06",
  "availableSlots": [
    "09:00",
    "09:30",
    "10:00",
    "10:30",
    "11:00",
    "11:30",
    "12:00",
    "12:30",
    "13:00",
    "13:30",
    "14:00",
    "14:30",
    "15:00",
    "15:30",
    "16:00",
    "16:30"
  ],
  "totalSlots": 16,
  "bookedSlots": 0
}
```

### 2. Check Available Slots for Non-Clinical Service

```bash
# Check available slots for Blood Test (non-clinical)
curl -X GET "http://localhost:3000/scheduling/available-slots?serviceId=2&date=2025-01-06&clinicId=1"
```

**Response:**

```json
{
  "service": "Blood Test",
  "date": "2025-01-06",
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

### 3. Check Available Slots for Parallel Service

```bash
# Check available slots for COVID-19 Vaccination (parallel)
curl -X GET "http://localhost:3000/scheduling/available-slots?serviceId=3&date=2025-01-06&doctorId=1"
```

**Response:**

```json
{
  "service": "COVID-19 Vaccination",
  "date": "2025-01-06",
  "availableSlots": [
    "09:00",
    "09:20",
    "09:40",
    "10:00",
    "10:20",
    "10:40",
    "11:00",
    "11:20",
    "11:40",
    "12:00",
    "12:20",
    "12:40",
    "13:00",
    "13:20",
    "13:40",
    "14:00",
    "14:20",
    "14:40",
    "15:00",
    "15:20",
    "15:40",
    "16:00",
    "16:20",
    "16:40"
  ],
  "totalSlots": 24,
  "bookedSlots": 0
}
```

---

## Appointment Booking

### 1. Book a Clinical Appointment

```bash
curl -X POST http://localhost:3000/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "serviceId": 1,
    "doctorId": 1,
    "patientName": "John Doe",
    "patientPhone": "+1-555-0126",
    "patientEmail": "john.doe@email.com",
    "startTime": "09:00",
    "endTime": "09:30",
    "date": "2025-01-06",
    "status": "CONFIRMED",
    "notes": "First time patient",
    "clinicId": 1
  }'
```

**Response:**

```json
{
  "id": 1,
  "serviceId": 1,
  "doctorId": 1,
  "patientName": "John Doe",
  "patientPhone": "+1-555-0126",
  "patientEmail": "john.doe@email.com",
  "startTime": "09:00",
  "endTime": "09:30",
  "date": "2025-01-06T00:00:00.000Z",
  "status": "CONFIRMED",
  "notes": "First time patient",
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
    "address": "123 Health Street, Medical City, MC 12345"
  }
}
```

### 2. Book a Non-Clinical Appointment

```bash
curl -X POST http://localhost:3000/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "serviceId": 2,
    "patientName": "Jane Smith",
    "patientPhone": "+1-555-0127",
    "patientEmail": "jane.smith@email.com",
    "startTime": "08:00",
    "endTime": "08:15",
    "date": "2025-01-06",
    "status": "CONFIRMED",
    "clinicId": 1
  }'
```

### 3. Book Multiple Parallel Appointments

```bash
# Book first vaccination appointment
curl -X POST http://localhost:3000/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "serviceId": 3,
    "doctorId": 1,
    "patientName": "Alice Johnson",
    "startTime": "09:00",
    "endTime": "09:20",
    "date": "2025-01-06",
    "clinicId": 1
  }'

# Book second vaccination appointment (parallel)
curl -X POST http://localhost:3000/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "serviceId": 3,
    "doctorId": 1,
    "patientName": "Bob Wilson",
    "startTime": "09:00",
    "endTime": "09:20",
    "date": "2025-01-06",
    "clinicId": 1
  }'

# Try to book third vaccination appointment (should fail - max capacity reached)
curl -X POST http://localhost:3000/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "serviceId": 3,
    "doctorId": 1,
    "patientName": "Charlie Brown",
    "startTime": "09:00",
    "endTime": "09:20",
    "date": "2025-01-06",
    "clinicId": 1
  }'
```

**Error Response:**

```json
{
  "statusCode": 409,
  "message": "Time slot is not available due to existing appointments or capacity limits.",
  "error": "Conflict"
}
```

### 4. View Appointments

```bash
# Get all appointments
curl -X GET http://localhost:3000/appointments

# Get appointments by date
curl -X GET "http://localhost:3000/appointments/by-date?date=2025-01-06"

# Get appointments by doctor and date
curl -X GET "http://localhost:3000/appointments/by-doctor?doctorId=1&date=2025-01-06"

# Get appointments by service and date
curl -X GET "http://localhost:3000/appointments/by-service?serviceId=1&date=2025-01-06"
```

---

## Exception Handling

### 1. Create Doctor Holiday

```bash
# Dr. Sarah takes Christmas Day off
curl -X POST http://localhost:3000/doctors/exceptions \
  -H "Content-Type: application/json" \
  -d '{
    "doctorId": 1,
    "date": "2025-12-25",
    "startTime": "00:00",
    "endTime": "23:59",
    "reason": "Christmas Holiday",
    "isAllDay": true
  }'
```

### 2. Create Partial Day Exception

```bash
# Dr. Sarah has a meeting from 2 PM to 4 PM
curl -X POST http://localhost:3000/doctors/exceptions \
  -H "Content-Type: application/json" \
  -d '{
    "doctorId": 1,
    "date": "2025-01-07",
    "startTime": "14:00",
    "endTime": "16:00",
    "reason": "Staff Meeting",
    "isAllDay": false
  }'
```

### 3. Create Clinic Holiday

```bash
# Clinic closed for New Year's Day
curl -X POST http://localhost:3000/clinics/exceptions \
  -H "Content-Type: application/json" \
  -d '{
    "clinicId": 1,
    "date": "2025-01-01",
    "startTime": "00:00",
    "endTime": "23:59",
    "reason": "New Year Holiday",
    "isAllDay": true
  }'
```

### 4. Test Availability with Exceptions

```bash
# Check availability on Christmas Day (should return no slots)
curl -X GET "http://localhost:3000/scheduling/available-slots?serviceId=1&date=2025-12-25&doctorId=1"

# Check availability during partial day exception
curl -X GET "http://localhost:3000/scheduling/available-slots?serviceId=1&date=2025-01-07&doctorId=1"
```

---

## Advanced Scenarios

### 1. Multi-Doctor Availability

```bash
# Check availability for General Consultation without specifying doctor
curl -X GET "http://localhost:3000/scheduling/available-slots?serviceId=1&date=2025-01-06"
```

This will return slots available from all doctors who provide the service.

### 2. Weekend Appointments

```bash
# Try to book on Saturday (should show warning or no availability)
curl -X GET "http://localhost:3000/scheduling/available-slots?serviceId=1&date=2025-01-11&doctorId=1"
```

### 3. Past Date Validation

```bash
# Try to book in the past (should fail)
curl -X POST http://localhost:3000/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "serviceId": 1,
    "doctorId": 1,
    "patientName": "Test Patient",
    "startTime": "09:00",
    "endTime": "09:30",
    "date": "2024-01-01",
    "clinicId": 1
  }'
```

### 4. Update Appointment

```bash
# Update appointment status
curl -X PATCH http://localhost:3000/appointments/1 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "COMPLETED",
    "notes": "Patient seen successfully"
  }'
```

### 5. Cancel Appointment

```bash
# Cancel appointment
curl -X PATCH http://localhost:3000/appointments/1 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "CANCELLED",
    "notes": "Patient cancelled"
  }'
```

### 6. Delete Appointment

```bash
# Delete appointment permanently
curl -X DELETE http://localhost:3000/appointments/1
```

---

## Error Handling Examples

### 1. Invalid Service ID

```bash
curl -X GET "http://localhost:3000/scheduling/available-slots?serviceId=999&date=2025-01-06"
```

**Response:**

```json
{
  "statusCode": 400,
  "message": "Service with ID 999 not found",
  "error": "Bad Request"
}
```

### 2. Missing Required Fields

```bash
curl -X POST http://localhost:3000/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "serviceId": 1,
    "patientName": "Test Patient"
  }'
```

**Response:**

```json
{
  "statusCode": 400,
  "message": [
    "doctorId should not be empty",
    "startTime should not be empty",
    "endTime should not be empty",
    "date should not be empty",
    "clinicId should not be empty"
  ],
  "error": "Bad Request"
}
```

### 3. Time Slot Conflict

```bash
# Try to book the same time slot twice
curl -X POST http://localhost:3000/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "serviceId": 1,
    "doctorId": 1,
    "patientName": "Another Patient",
    "startTime": "09:00",
    "endTime": "09:30",
    "date": "2025-01-06",
    "clinicId": 1
  }'
```

**Response:**

```json
{
  "statusCode": 409,
  "message": "Time slot is not available due to existing appointments or capacity limits.",
  "error": "Conflict"
}
```

---

## Testing the API

### 1. Health Check

```bash
curl -X GET http://localhost:3000/
```

### 2. View API Documentation

Open your browser and navigate to: `http://localhost:3000/api/docs`

### 3. Test with Postman

Import the following collection into Postman:

```json
{
  "info": {
    "name": "Clinic Scheduling API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Get Available Slots",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "{{baseUrl}}/scheduling/available-slots?serviceId=1&date=2025-01-06&doctorId=1",
          "host": ["{{baseUrl}}"],
          "path": ["scheduling", "available-slots"],
          "query": [
            { "key": "serviceId", "value": "1" },
            { "key": "date", "value": "2025-01-06" },
            { "key": "doctorId", "value": "1" }
          ]
        }
      }
    },
    {
      "name": "Create Appointment",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"serviceId\": 1,\n  \"doctorId\": 1,\n  \"patientName\": \"John Doe\",\n  \"startTime\": \"09:00\",\n  \"endTime\": \"09:30\",\n  \"date\": \"2025-01-06\",\n  \"clinicId\": 1\n}"
        },
        "url": {
          "raw": "{{baseUrl}}/appointments",
          "host": ["{{baseUrl}}"],
          "path": ["appointments"]
        }
      }
    }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3000"
    }
  ]
}
```

---

## Best Practices

### 1. Always Check Availability First

Before creating an appointment, always check if the time slot is available:

```bash
# Step 1: Check availability
curl -X GET "http://localhost:3000/scheduling/available-slots?serviceId=1&date=2025-01-06&doctorId=1"

# Step 2: Book appointment if slot is available
curl -X POST http://localhost:3000/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "serviceId": 1,
    "doctorId": 1,
    "patientName": "John Doe",
    "startTime": "09:00",
    "endTime": "09:30",
    "date": "2025-01-06",
    "clinicId": 1
  }'
```

### 2. Handle Errors Gracefully

Always check the response status and handle errors appropriately:

```javascript
try {
  const response = await fetch('/appointments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(appointmentData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message);
  }

  const appointment = await response.json();
  console.log('Appointment created:', appointment);
} catch (error) {
  console.error('Failed to create appointment:', error.message);
}
```

### 3. Use Proper Date Formats

Always use ISO date format (YYYY-MM-DD) for dates:

```bash
# Correct
curl -X GET "http://localhost:3000/scheduling/available-slots?serviceId=1&date=2025-01-06"

# Incorrect
curl -X GET "http://localhost:3000/scheduling/available-slots?serviceId=1&date=01/06/2025"
```

### 4. Validate Input Data

Ensure all required fields are provided and properly formatted:

```json
{
  "serviceId": 1, // Required: Must be a valid service ID
  "doctorId": 1, // Required for clinical services
  "patientName": "John Doe", // Required: Non-empty string
  "startTime": "09:00", // Required: HH:MM format
  "endTime": "09:30", // Required: HH:MM format
  "date": "2025-01-06", // Required: YYYY-MM-DD format
  "clinicId": 1 // Required: Must be a valid clinic ID
}
```

This comprehensive guide should help you understand and use the Clinic Scheduling API effectively. For more detailed information, refer to the interactive API documentation at `/api/docs`.
