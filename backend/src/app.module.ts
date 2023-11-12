import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { GmailService } from './gmail/gmail.service';
import { GDriveService } from './gdrive/gdrive.service';
import { AuthService } from './auth/auth.service';
import { DatabaseModule } from './database/database.module';
import { EmailModule } from './email/email.module';
import { AuthGuard } from './auth/auth.guard';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';
import { UserService } from './user/user.service';
import { AppService } from './app.service';

@Module({
  imports: [
    DatabaseModule,
    EmailModule,
    ConfigModule.forRoot({
      envFilePath: '.env',
      isGlobal: true,
      load: [
        () => ({
          NEW_USER_STARTING_SAVES: 30,
        }),
      ],
      validationSchema: Joi.object({
        DATABASE_URL: Joi.string().required(),
        GOOGLE_CLIENT_ID: Joi.string().required(),
        GOOGLE_CLIENT_SECRET: Joi.string().required(),
        DEVELOPER_EMAIL: Joi.string().required(),
      }),
    }),
  ],
  controllers: [AppController],
  providers: [
    GmailService,
    GDriveService,
    AuthService,
    AuthGuard,
    UserService,
    AppService,
  ],
})
export class AppModule {}
