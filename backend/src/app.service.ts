import { ForbiddenException, Injectable, Logger } from '@nestjs/common';
import { SaveThreadDto } from './save-thread.dto';
import { GmailService } from './gmail/gmail.service';
import { RequestUser } from './auth/auth.types';
import { EmailService } from './email/email.service';
import { GDriveService } from './gdrive/gdrive.service';
import { v4 as uuid } from 'uuid';
import { UserService } from './user/user.service';
import { DatabaseService } from './database/database.service';

@Injectable()
export class AppService {
  constructor(
    private readonly gmailService: GmailService,
    private readonly emailService: EmailService,
    private readonly gDriveService: GDriveService,
    private readonly userService: UserService,
    private readonly dbService: DatabaseService,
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

  /**
   * Saves a thread to Google Drive.
   * @param dto The data to save the thread.
   * @param user The user that is saving the thread.
   * @returns void
   */
  public async saveThread(
    dto: SaveThreadDto,
    user: RequestUser,
  ): Promise<void> {
    await this.dbService.$transaction(
      async (txClient) => {
        const canSave = await this.userService.canSaveThreads(
          user.email,
          1,
          txClient,
        );

        if (!canSave) {
          throw new ForbiddenException(
            `User with email ${user.email} does not have enough thread saves left`,
          );
        }

        const { threadIds, folderId: parentFolderId } = dto;

        Logger.log(`Saving thread ${threadIds[0]} to Google Drive`);

        const { googleAuthClient } = user;

        const emailEmls = await this.gmailService.getThreadEmls(
          dto.threadIds[0],
          googleAuthClient,
        );

        // Gets both the pdf and the attachments
        const thread = await this.emailService.extractEmailsFilesAndData(
          emailEmls,
        );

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

        await this.userService.incrementThreadsSaved(user.email, 1, txClient);
      },
      {
        timeout: 20000,
      },
    );
  }
}
