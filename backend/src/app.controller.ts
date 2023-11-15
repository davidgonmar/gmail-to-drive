import {
  Controller,
  Post,
  Body,
  Get,
  ForbiddenException,
} from '@nestjs/common';
import { Auth, User } from './auth/auth.guard';
import { RequestUser } from './auth/auth.types';
import { SaveThreadDto } from './save-thread.dto';
import { AppService } from './app.service';
import { UserResponseDto } from './user-response.dto';
import { UserService } from './user/user.service';
import { ConfigService } from '@nestjs/config';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly userService: UserService,
    private readonly configService: ConfigService,
  ) {}

  @Auth()
  @Post('/save-threads')
  async saveThread(
    @User() reqUser: RequestUser,
    @Body() dto: SaveThreadDto,
  ): Promise<void> {
    await this.appService.saveThread(dto, reqUser);
  }

  @Auth()
  @Get('/users/me')
  async getUser(@User() reqUser: RequestUser): Promise<UserResponseDto> {
    const user = await this.userService.getUserByEmail(reqUser.email);
    if (!user) {
      throw new ForbiddenException(`Could not find user`);
    }
    return new UserResponseDto(user);
  }

  @Auth()
  @Get('/developer-email')
  async getDeveloperEmail(): Promise<{ developerEmail: string }> {
    return {
      developerEmail: this.configService.getOrThrow<string>('DEVELOPER_EMAIL'),
    };
  }
}
