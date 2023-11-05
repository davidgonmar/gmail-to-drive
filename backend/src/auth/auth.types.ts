import { google } from 'googleapis';

export type GoogleOAuth2Client = typeof google.auth.OAuth2.prototype;

export interface RequestUser {
  googleAuthClient: GoogleOAuth2Client;
  googleId: string;
  email: string;
  verifiedEmail: boolean;
  name: string;
  givenName: string;
  familyName: string;
  picture: string;
  locale: string;
  googleAuthToken: string;
}
