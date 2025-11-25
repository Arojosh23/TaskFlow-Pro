import { Resolver, Query, Mutation, Args, Context, ObjectType, Field, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dtos/create-task.dto';
import { UpdateTaskDto } from './dtos/update-task.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ObjectType()
class TaskModel {
  @Field(() => ID)
  id!: string;

  @Field()
  title!: string;

  @Field({ nullable: true })
  description?: string;

  @Field()
  status!: string;

  @Field()
  priority!: number;

  @Field({ nullable: true })
  dueDate?: Date;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}

@Resolver(() => TaskModel)
@UseGuards(JwtAuthGuard)
export class TasksResolver {
  constructor(private readonly tasksService: TasksService) {}

  @Query(() => [TaskModel])
  async tasks(@Context() context: any) {
    const userId = context.req.user.userId;
    // The service returns { data: [...], meta: ... }, so we return .data to match [TaskModel]
    const result = await this.tasksService.findAllForUser(userId, {});
    return result.data;
  }

  @Query(() => TaskModel)
  async task(@Args('id') id: string, @Context() context: any) {
    const userId = context.req.user.userId;
    return this.tasksService.findOneForUser(userId, id);
  }

  @Mutation(() => TaskModel)
  async createTask(
    @Args('data', { type: () => CreateTaskDto }) data: CreateTaskDto,
    @Context() context: any,
  ) {
    const userId = context.req.user.userId;
    return this.tasksService.create(userId, data);
  }

  @Mutation(() => TaskModel)
  async updateTask(
    @Args('id') id: string,
    @Args('data', { type: () => UpdateTaskDto }) data: UpdateTaskDto,
    @Context() context: any,
  ) {
    const userId = context.req.user.userId;
    return this.tasksService.updateForUser(userId, id, data);
  }

  @Mutation(() => Boolean)
  async deleteTask(@Args('id') id: string, @Context() context: any) {
    const userId = context.req.user.userId;
    await this.tasksService.removeForUser(userId, id);
    return true;
  }
}