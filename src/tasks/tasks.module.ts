import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { PrismaService } from '../database/prisma.service';
import { RealtimeModule } from '../realtime/realtime.module';

@Module({
  imports: [RealtimeModule], // Imported RealtimeModule so TaskGateway is available
  providers: [TasksService, PrismaService],
  controllers: [TasksController],
  exports: [TasksService],
})
export class TasksModule {}