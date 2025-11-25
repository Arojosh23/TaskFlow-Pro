import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { TasksSummaryService } from './tasks.summary.service';
import { PrismaService } from '../database/prisma.service';
import { TaskGateway } from '../realtime/task.gateway';
import { LogsService } from '../logs/logs.service';

@Module({
  imports: [ScheduleModule.forRoot()],
  providers: [TasksSummaryService, PrismaService, TaskGateway, LogsService],
})
export class ScheduleModuleApp {}