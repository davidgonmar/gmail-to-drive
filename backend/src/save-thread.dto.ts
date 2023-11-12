import { IsString } from 'class-validator';

export class SaveThreadDto {
  @IsString()
  threadId: string;

  @IsString()
  folderId: string;
}
