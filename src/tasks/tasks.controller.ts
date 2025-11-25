import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  UseInterceptors,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CreateTaskDto } from './dtos/create-task.dto';
import { UpdateTaskDto } from './dtos/update-task.dto';
import { PaginationDto } from '../common/dtos/pagination.dto';
import { HttpCacheInterceptor } from '../common/interceptors/cache.interceptor';

@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateTaskDto) {
    return this.tasksService.create(req.user.userId, dto);
  }

  @UseInterceptors(HttpCacheInterceptor)
  @Get()
  findAllForUser(
    @Req() req: any,
    @Query() pagination: PaginationDto,
  ) {
    // The service only expects 2 arguments: userId and paginationDto.
    // 'status' and 'search' are now included inside the pagination object
    // thanks to the updated PaginationDto.
    return this.tasksService.findAllForUser(req.user.userId, pagination);
  }

  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles('admin')
  findAllAdmin(@Query() pagination: PaginationDto) {
    return this.tasksService.adminFindAll(pagination);
  }

  @Get(':id')
  findOne(@Req() req: any, @Param('id') id: string) {
    return this.tasksService.findOneForUser(req.user.userId, id);
  }

  @Patch(':id')
  update(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.tasksService.updateForUser(req.user.userId, id, dto);
  }

  @Delete(':id')
  remove(@Req() req: any, @Param('id') id: string) {
    return this.tasksService.removeForUser(req.user.userId, id);
  }
}