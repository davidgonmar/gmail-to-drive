import { Injectable } from '@nestjs/common';
import { google } from 'googleapis';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(private configService: ConfigService) {}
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
