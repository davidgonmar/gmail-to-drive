import { google, drive_v3 as driveV3 } from 'googleapis';
import { AuthService } from 'src/auth/auth.service';
import { Injectable } from '@nestjs/common';
import { Readable } from 'stream';
import { Logger } from '@nestjs/common';
import { GoogleOAuth2Client } from 'src/auth/auth.types';

@Injectable()
export class GDriveService {
  constructor(private authService: AuthService) {}

  async uploadFile(
    fileName: string,
    file: Buffer,
    googleAuthClient: GoogleOAuth2Client,
    mimeType: string,
    folderId?: string,
  ): Promise<void> {
    const fileMetadata: driveV3.Schema$File = {
      name: fileName,
      mimeType,
      parents: folderId ? [folderId] : undefined,
    };

    const media = {
      mimeType,
      body: this.createReadableStream(file),
    };
    const driveClient = google.drive({
      version: 'v3',
      auth: googleAuthClient,
    });

    const response = await driveClient.files.create({
      requestBody: fileMetadata,
      media: media,
    });

    Logger.log('File uploaded:', response.data);
  }

  async createFolder(
    folderName: string,
    folderParentId: string,
    googleAuthClient: GoogleOAuth2Client,
  ): Promise<string> {
    const fileMetadata: driveV3.Schema$File = {
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [folderParentId],
    };

    const driveClient = google.drive({
      version: 'v3',
      auth: googleAuthClient,
    });

    const response = await driveClient.files.create({
      requestBody: fileMetadata,
    });

    if (!response.data.id) throw new Error('Folder creation failed');

    Logger.log('Folder created:', JSON.stringify(response.data));

    return response.data.id;
  }

  private createReadableStream(buffer: Buffer): Readable {
    const stream = new Readable();
    stream.push(buffer);
    stream.push(null);
    return stream;
  }
}
