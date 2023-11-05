import { Injectable, Logger } from '@nestjs/common';
import { SaveThreadDto } from './dto/save-thread.dto';
import { GmailService } from './gmail/gmail.service';
import { RequestUser } from './auth/auth.types';
import { EmailService } from './email/email.service';
import { GDriveService } from './gdrive/gdrive.service';
import { v4 as uuid } from 'uuid';

@Injectable()
export class AppService {
  constructor(
    private readonly gmailService: GmailService,
    private readonly emailService: EmailService,
    private readonly gDriveService: GDriveService,
  ) {}

  private getThreadFolderName(subject: string): string {
    return `Thread: ${subject}`;
  }

  private threadFileName = 'content';

  private attachmentsFolderName = 'attachments';

  private getDefaultAttachmentFileName(): string {
    return `Attachment ${uuid()}`;
  }

  private pdfMimeType = 'application/pdf';

  public async saveThread(
    dto: SaveThreadDto,
    user: RequestUser,
  ): Promise<void> {
    const { threadId, folderId: parentFolderId } = dto;

    Logger.log(`Saving thread ${threadId} to Google Drive`);

    const { googleAuthClient } = user;

    const emailEmls = await this.gmailService.getThreadEmls(
      dto.threadId,
      googleAuthClient,
    );

    // Gets both the pdf and the attachments
    const thread = await this.emailService.extractEmailsFilesAndData(emailEmls);

    // This will create a folder for this specific thread inside the parent folder
    const threadFolderId = await this.gDriveService.createFolder(
      this.getThreadFolderName(thread.subjects[0]),
      parentFolderId,
      googleAuthClient,
    );

    // Upload all attachments to a folder inside the thread folder
    const attachmentsFolderId = await this.gDriveService.createFolder(
      this.attachmentsFolderName,
      threadFolderId,
      googleAuthClient,
    );
    const uploadPromises = thread.attachments.map((attachment) => {
      return this.gDriveService.uploadFile(
        attachment.filename || this.getDefaultAttachmentFileName(),
        attachment.content,
        googleAuthClient,
        attachment.contentType,
        attachmentsFolderId,
      );
    });

    await Promise.all(uploadPromises);

    await this.gDriveService.uploadFile(
      this.threadFileName,
      thread.contentPdf,
      googleAuthClient,
      this.pdfMimeType,
      threadFolderId,
    );
  }
}
