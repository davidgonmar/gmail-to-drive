import { Controller, Post, Body, Logger } from '@nestjs/common';
import { GmailService } from './gmail/gmail.service';
import { GDriveService } from './gdrive/gdrive.service';
import { EmailService } from './email/email.service';
import { Auth, User } from './auth/auth.guard';
import { RequestUser } from './auth/auth.types';
import { SaveThreadDto } from './dto/save-thread.dto';
import { UserService } from './user/user.service';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(
    private readonly userService: UserService,
    private readonly appService: AppService,
  ) {}

  @Auth()
  @Post('/save-thread')
  async saveThread(
    @User() user: RequestUser,
    @Body() dto: SaveThreadDto,
  ): Promise<void> {
    await this.appService.saveThread(dto, user);
  }
}
