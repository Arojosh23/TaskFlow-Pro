import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthCredentialsDto } from '../common/dtos/auth-credentials.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('/register')
  async register(@Body() dto: AuthCredentialsDto) {
    return this.authService.register(dto);
  }

  @Post('/login')
  async login(@Body() dto: AuthCredentialsDto) {
    return this.authService.login(dto);
  }
}