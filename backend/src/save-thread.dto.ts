import { IsString } from 'class-validator';

export class SaveThreadDto {
  @IsString({ each: true })
  threadIds: string[];

  @IsString()
  folderId: string;
}
