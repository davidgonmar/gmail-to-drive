import { Controller, Post, Body, Logger } from '@nestjs/common';
import { GmailService } from './gmail/gmail.service';
import { GDriveService } from './gdrive/gdrive.service';
import { EmailService } from './email/email.service';
import { Auth, User } from './auth/auth.guard';
import { RequestUser } from './auth/auth.types';
import { SaveThreadDto } from './dto/save-thread.dto';

@Controller()
export class AppController {
  constructor(
    private readonly gmailService: GmailService,
    private readonly gdriveService: GDriveService,
    private readonly emailService: EmailService,
  ) {}

  @Auth()
  @Post('/save-thread')
  async uploadEmailToDrive(
    @User() user: RequestUser,
    @Body() dto: SaveThreadDto,
  ): Promise<void> {
    const { threadId, folderId } = dto;

    Logger.log(`Saving thread ${threadId} to Google Drive`);

    const { googleAuthClient } = user;
    const emailEmls = await this.gmailService.getThreadEmls(
      dto.threadId,
      googleAuthClient,
    );

    const f = await this.emailService.getFilesFromEmls(emailEmls);

    const _folderId = await this.gdriveService.createFolder(
      `email_${threadId}`,
      folderId,
      googleAuthClient,
    );

    f.attachments.forEach((attachment) => {
      this.gdriveService.uploadFile(
        attachment.filename || 'attachment',
        attachment.content,
        googleAuthClient,
        attachment.contentType,
        _folderId,
      );
    });
    await this.gdriveService.uploadFile(
      `email_${threadId}.pdf`,
      f.contentPdf,
      googleAuthClient,
      'application/pdf',
      _folderId,
    );
  }
}
