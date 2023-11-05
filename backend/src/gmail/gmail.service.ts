import { google } from 'googleapis';
import { AuthService } from 'src/auth/auth.service';
import { Injectable } from '@nestjs/common';
import { GoogleOAuth2Client } from 'src/auth/auth.types';
@Injectable()
export class GmailService {
  constructor(private authService: AuthService) {}

  /**
   * Get the emails in a thread, in EML format.
   * @param threadId The ID of the thread to get emails from.
   * @param sessionToken The session token of the user.
   * @returns The emails in the thread, in EML format.
   */
  async getThreadEmls(threadId: string, googleAuthClient: GoogleOAuth2Client) {
    const gmail = google.gmail({
      version: 'v1',
      auth: googleAuthClient,
    });

    const ids =
      (
        await gmail.users.threads.get({
          userId: 'me',
          id: threadId,
          format: 'minimal',
        })
      ).data.messages
        ?.map((msg) => msg.id)
        .filter((val): val is string => typeof val === 'string') || [];

    const emails = (
      await Promise.all(
        ids.map(async (id) => {
          if (typeof id !== 'string') {
            return null;
          }
          const email = await gmail.users.messages.get({
            userId: 'me',
            id,
            format: 'raw',
          });
          return email.data.raw || null;
        }),
      )
    )
      .filter((raw) => raw !== null)
      .map((raw) => Buffer.from(raw as string, 'base64').toString('utf-8'));

    return emails;
  }
}
