import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Req,
  UseGuards,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadsService } from './uploads.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post(':taskId')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @Req() req: any,
    @Param('taskId') taskId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.uploadsService.upload(req.user.userId, taskId, file);
  }

  @Get(':taskId')
  async getAttachments(@Req() req: any, @Param('taskId') taskId: string) {
    return this.uploadsService.findForTask(req.user.userId, taskId);
  }

  @Delete('file/:id')
  async removeAttachment(@Req() req: any, @Param('id') id: string) {
    return this.uploadsService.remove(req.user.userId, id);
  }
}