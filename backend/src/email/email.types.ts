export interface Email {
  subject: string;
  from: string;
  to: string;
  content: string;
  date: Date;
}

export interface EmailWithAttachments extends Email {
  attachments: Attachment[];
}

export type Attachment = {
  contentType: string;
  filename?: string;
  contentDisposition: string;
  contentId?: string;
  content: Buffer;
};
