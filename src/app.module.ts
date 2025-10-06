import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { ClinicModule } from './clinic/clinic.module';
import { DoctorModule } from './doctor/doctor.module';
import { ServiceModule } from './service/service.module';
import { AppointmentModule } from './appointment/appointment.module';
import { SchedulingModule } from './scheduling/scheduling.module';
import { CommonModule } from './common/common.module';

@Module({
  imports: [
    CommonModule,
    PrismaModule,
    ClinicModule,
    DoctorModule,
    ServiceModule,
    AppointmentModule,
    SchedulingModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
