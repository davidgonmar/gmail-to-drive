import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UseGuards,
  createParamDecorator,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { google } from 'googleapis';
import { GoogleOAuth2Client } from './auth.types';

import { z } from 'zod';
const config = {
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    redirectUri: process.env.GOOGLE_REDIRECT_URI,
  },
};

@Injectable()
export class AuthGuard implements CanActivate {
  private googleUserInfoResponseSchema = z.object({
    id: z.string(),
    email: z.string(),
    verified_email: z.boolean(),
    name: z.string(),
    given_name: z.string(),
    family_name: z.string(),
    picture: z.string(),
    locale: z.string(),
  });

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const authHeader = request.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException('No token provided');
    }
    const token = authHeader.split(' ')[1];
    if (!token) {
      throw new UnauthorizedException('Invalid token');
    }

    let googleAuthClient: GoogleOAuth2Client;
    let userInfo: z.infer<typeof this.googleUserInfoResponseSchema>;
    try {
      googleAuthClient = this.getGoogleAuthClient(token);
      const res = await google
        .oauth2({
          auth: googleAuthClient,
          version: 'v2',
        })
        .userinfo.get();
      userInfo = this.googleUserInfoResponseSchema.parse(res.data);
    } catch (e) {
      Logger.error(e);
      throw new UnauthorizedException(
        'We could not authenticate you with Google',
      );
    }

    request.user = {
      googleAuthClient,
      googleAuthToken: token,
      googleId: userInfo.id,
      email: userInfo.email,
      verifiedEmail: userInfo.verified_email,
      name: userInfo.name,
      givenName: userInfo.given_name,
      familyName: userInfo.family_name,
      picture: userInfo.picture,
      locale: userInfo.locale,
    };
    return true;
  }

  private getGoogleAuthClient(googleToken: string): GoogleOAuth2Client {
    const googleAuthClient = new google.auth.OAuth2(
      config.google.clientId,
      config.google.clientSecret,
      config.google.redirectUri,
    );
    googleAuthClient.setCredentials({
      access_token: googleToken,
    });
    return googleAuthClient;
  }
}

export const Auth = () => UseGuards(AuthGuard);

export const User = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
