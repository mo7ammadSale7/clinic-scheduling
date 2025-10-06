import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Create clinic
  const clinic = await prisma.clinic.create({
    data: {
      name: 'MedCare Clinic',
      address: '123 Health Street, Medical City',
      phone: '+1-555-0123',
      email: 'info@medcare.com',
      workingHoursStart: '08:00',
      workingHoursEnd: '18:00',
    },
  });

  console.log('✅ Created clinic:', clinic.name);

  // Create services
  const services = await Promise.all([
    prisma.service.create({
      data: {
        name: 'General Consultation',
        description: 'General medical consultation with doctor',
        duration: 30,
        isClinical: true,
        isParallel: false,
        maxParallelSlots: 1,
        bufferTime: 5,
        price: 150.0,
      },
    }),
    prisma.service.create({
      data: {
        name: 'Blood Test',
        description: 'Laboratory blood test',
        duration: 15,
        isClinical: false,
        isParallel: true,
        maxParallelSlots: 3,
        bufferTime: 0,
        price: 75.0,
      },
    }),
    prisma.service.create({
      data: {
        name: 'Physical Therapy Session',
        description: 'Physical therapy and rehabilitation',
        duration: 45,
        isClinical: true,
        isParallel: false,
        maxParallelSlots: 1,
        bufferTime: 10,
        price: 200.0,
      },
    }),
    prisma.service.create({
      data: {
        name: 'X-Ray',
        description: 'Medical imaging service',
        duration: 20,
        isClinical: false,
        isParallel: true,
        maxParallelSlots: 2,
        bufferTime: 5,
        price: 120.0,
      },
    }),
    prisma.service.create({
      data: {
        name: 'Cardiology Consultation',
        description: 'Specialized heart consultation',
        duration: 60,
        isClinical: true,
        isParallel: false,
        maxParallelSlots: 1,
        bufferTime: 15,
        price: 300.0,
      },
    }),
  ]);

  console.log('✅ Created services:', services.length);

  // Create doctors
  const doctors = await Promise.all([
    prisma.doctor.create({
      data: {
        firstName: 'Dr. Sarah',
        lastName: 'Johnson',
        email: 'sarah.johnson@medcare.com',
        phone: '+1-555-0124',
        specialization: 'General Medicine',
        clinicId: clinic.id,
      },
    }),
    prisma.doctor.create({
      data: {
        firstName: 'Dr. Michael',
        lastName: 'Chen',
        email: 'michael.chen@medcare.com',
        phone: '+1-555-0125',
        specialization: 'Physical Therapy',
        clinicId: clinic.id,
      },
    }),
    prisma.doctor.create({
      data: {
        firstName: 'Dr. Emily',
        lastName: 'Rodriguez',
        email: 'emily.rodriguez@medcare.com',
        phone: '+1-555-0126',
        specialization: 'Cardiology',
        clinicId: clinic.id,
      },
    }),
  ]);

  console.log('✅ Created doctors:', doctors.length);

  // Create doctor schedules (Monday to Friday, 9 AM to 5 PM)
  const doctorSchedules: Promise<any>[] = [];
  for (const doctor of doctors) {
    for (let day = 1; day <= 5; day++) {
      // Monday to Friday
      doctorSchedules.push(
        prisma.doctorSchedule.create({
          data: {
            doctorId: doctor.id,
            dayOfWeek: day,
            startTime: '09:00',
            endTime: '17:00',
            isActive: true,
          },
        }),
      );
    }
  }

  await Promise.all(doctorSchedules);
  console.log('✅ Created doctor schedules');

  // Create doctor-service relationships
  const doctorServices = [
    // Dr. Sarah Johnson - General Medicine
    { doctorId: doctors[0].id, serviceId: services[0].id }, // General Consultation
    { doctorId: doctors[0].id, serviceId: services[1].id }, // Blood Test (can supervise)

    // Dr. Michael Chen - Physical Therapy
    { doctorId: doctors[1].id, serviceId: services[2].id }, // Physical Therapy Session

    // Dr. Emily Rodriguez - Cardiology
    { doctorId: doctors[2].id, serviceId: services[4].id }, // Cardiology Consultation
    { doctorId: doctors[2].id, serviceId: services[0].id }, // General Consultation
  ];

  await Promise.all(
    doctorServices.map(({ doctorId, serviceId }) =>
      prisma.doctorService.create({
        data: { doctorId, serviceId },
      }),
    ),
  );

  console.log('✅ Created doctor-service relationships');

  // Create sample appointments
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const sampleAppointments = [
    {
      serviceId: services[0].id, // General Consultation
      doctorId: doctors[0].id,
      patientName: 'John Doe',
      patientPhone: '+1-555-1001',
      patientEmail: 'john.doe@email.com',
      startTime: '09:00',
      endTime: '09:30',
      date: tomorrow,
      status: 'CONFIRMED' as const,
      clinicId: clinic.id,
    },
    {
      serviceId: services[2].id, // Physical Therapy
      doctorId: doctors[1].id,
      patientName: 'Jane Smith',
      patientPhone: '+1-555-1002',
      patientEmail: 'jane.smith@email.com',
      startTime: '10:00',
      endTime: '10:45',
      date: tomorrow,
      status: 'CONFIRMED' as const,
      clinicId: clinic.id,
    },
    {
      serviceId: services[1].id, // Blood Test
      doctorId: null, // Non-clinical
      patientName: 'Bob Wilson',
      patientPhone: '+1-555-1003',
      patientEmail: 'bob.wilson@email.com',
      startTime: '11:00',
      endTime: '11:15',
      date: tomorrow,
      status: 'CONFIRMED' as const,
      clinicId: clinic.id,
    },
  ];

  await Promise.all(
    sampleAppointments.map((appointment) =>
      prisma.appointment.create({ data: appointment }),
    ),
  );

  console.log('✅ Created sample appointments');

  console.log('🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
