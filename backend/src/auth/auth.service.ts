import { Injectable } from '@nestjs/common';
import { google } from 'googleapis';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(private configService: ConfigService) {}

  /**
   * Gets a Google OAuth2 client with the given token.
   * @param googleToken The Google token to use to get the client.
   * @returns The Google OAuth2 client.
   * @throws Error if the client could not be created.
   */
  async getGoogleAuthClient(googleToken: string) {
    const googleAuthClient = new google.auth.OAuth2(
      this.configService.getOrThrow('GOOGLE_CLIENT_ID'),
      this.configService.getOrThrow('GOOGLE_CLIENT_SECRET'),
    );
    googleAuthClient.setCredentials({
      access_token: googleToken,
    });
    return googleAuthClient;
  }
}
