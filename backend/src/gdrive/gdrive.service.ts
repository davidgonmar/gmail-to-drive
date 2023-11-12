import { google, drive_v3 as driveV3 } from 'googleapis';
import { Injectable } from '@nestjs/common';
import { Readable } from 'stream';
import { Logger } from '@nestjs/common';
import { GoogleOAuth2Client } from 'src/auth/auth.types';

@Injectable()
export class GDriveService {
  /**
   * Uploads a file to Google Drive.
   * @param fileName The name of the file to upload.
   * @param file The file to upload.
   * @param googleAuthClient The Google OAuth2 client to use to upload the file.
   * @param mimeType The MIME type of the file to upload.
   * @param folderId The ID of the folder to upload the file to.
   * @returns void
   * @throws Error if the file could not be uploaded.
   */
  async uploadFile(
    fileName: string,
    file: Buffer,
    googleAuthClient: GoogleOAuth2Client,
    mimeType: string,
    folderId: string,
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

  /**
   * Creates a folder in Google Drive.
   * @param folderName The name of the folder to create.
   * @param folderParentId The ID of the parent folder to create the folder in.
   * @param googleAuthClient The Google OAuth2 client to use to create the folder.
   * @returns The ID of the created folder.
   * @throws Error if the folder could not be created.
   */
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
