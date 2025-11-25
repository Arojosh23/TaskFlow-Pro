import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../database/prisma.service';
import { TaskGateway } from '../realtime/task.gateway';
import { LogsService } from '../logs/logs.service';

@Injectable()
export class TasksSummaryService {
  private readonly logger = new Logger(TasksSummaryService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly taskGateway: TaskGateway,
    private readonly logsService: LogsService,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async handleCron() {
    try {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);

      const tasks = await this.prisma.task.findMany({
        where: {
          dueDate: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
      });

      const summary = {
        generatedAt: new Date(),
        totalDueToday: tasks.length,
        pendingCount: tasks.filter((t) => t.status === 'pending').length,
        inProgressCount: tasks.filter((t) => t.status === 'in-progress').length,
        completedCount: tasks.filter((t) => t.status === 'done').length,
        tasks: tasks.map((t) => ({
          id: t.id,
          title: t.title,
          status: t.status,
          priority: t.priority,
          dueDate: t.dueDate,
        })),
      };

      this.logger.log(
        `Daily Summary Generated: ${summary.totalDueToday} tasks due today.`,
      );

      // Save to MongoDB via LogsService
      await this.logsService.createLog({
        action: 'DAILY_TASK_SUMMARY',
        payload: summary,
      });

      // Emit via WebSocket
      // Using 'any' cast to avoid TS error if method definition is lagging behind
      if ((this.taskGateway as any).emitDailySummary) {
        (this.taskGateway as any).emitDailySummary(summary);
      } else {
        this.logger.warn(
          'emitDailySummary method not found on TaskGateway yet.',
        );
      }
    } catch (error) {
      this.logger.error('Error running daily task summary cron job', error);
    }
  }
}