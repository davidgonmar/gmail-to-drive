import { Injectable } from '@nestjs/common';
import { Email, EmailWithAttachments } from './email.types';
import puppeteer from 'puppeteer';
import { simpleParser } from 'mailparser';

@Injectable()
export class EmailService {
  private escapeHtml = (unsafe: string) => {
    return unsafe
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  };

  private emailTemplate(email: Email) {
    const escapedSubject = this.escapeHtml(email.subject);
    const escapedFrom = this.escapeHtml(email.from);
    const escapedTo = this.escapeHtml(email.to);
    const formattedDate = email.date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });

    const str = /*html*/ `
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Document</title>
        <style>
          :root {
            --primary: #1a202c;
            --secondary: #e2e8f0;
            --accent: #9f7aea;
            --text-primary: #2d3748;
            --text-secondary: #718096;
            --text-accent: #ffffff;
          }

          html, body {
            all: unset;
            margin: 0;
            padding: 0;
            font-family: Inter, sans-serif;
            background-color: white!important;
          }

          *, *:before, *:after {
            box-sizing: border-box;
          }

          .title {
            all: unset;
            font-size: 22px;
            font-weight: bold;
            font-family: Inter, sans-serif;
          }
          .subtitle {
            all: unset;
            font-size: 18px;
            font-weight: bold;
            font-family: Inter, sans-serif;
          }

          .regular {
            font-weight: normal;
          }

          .content {
            margin: 0;
            border: 1px solid var(--secondary);
          }

          .metadata {
            margin-bottom: 20px;
            display: flex;
            flex-direction: column;
            gap: 8px;
          }

          .wrapper {
            padding: 60px;
            margin-bottom: 60px;
            width: 100%;
          }

          .separator {
            width: 100%;
            height: 1px;
            background-color: var(--secondary);
          }

        </style>
      </head>
      <body>
        <div class='wrapper'>
          <div class='metadata'>
            <h1 class='title'>Subject: <span class='regular'>${escapedSubject}</span></h1>
            <span class='separator'></span>
            <h2 class='subtitle'>From: <span class='regular'>${escapedFrom}</span></h2>
            <h2 class='subtitle'>To: <span class='regular'>${escapedTo}</span></h2>
            <h2 class='subtitle'>Date: <span class='regular'>${formattedDate}</span></h2>
          </div>
          <div class='content'>${email.content}</div>
        </div>
      </body>
    </html>
    `;
    return str;
  }

  public async extractInfoFromEml(eml: string): Promise<EmailWithAttachments> {
    const parsedEmail = await simpleParser(eml);
    const subject = parsedEmail.subject || 'No subject';
    const from =
      (Array.isArray(parsedEmail.from?.text)
        ? parsedEmail.from?.text.join(', ')
        : parsedEmail.from?.text) || 'No from';

    const to =
      (Array.isArray(parsedEmail.to)
        ? parsedEmail.to.map((to) => to.text).join(', ')
        : parsedEmail.to?.text) || 'No to';

    const date = parsedEmail.date || new Date();

    const content =
      (parsedEmail.html ? parsedEmail.html : parsedEmail.textAsHtml) ||
      'No content';

    return {
      subject,
      from,
      to,
      content,
      date,
      attachments: parsedEmail.attachments,
    };
  }

  public async extractEmailsFilesAndData(emls: string[]) {
    const browser = await puppeteer.launch({
      headless: true,
      defaultViewport: {
        width: 1080,
        height: 1080,
      },
    });

    const emails = await Promise.all(
      emls.map(async (eml) => {
        const email = await this.extractInfoFromEml(eml);
        return email;
      }),
    );

    const allHtml = emails
      .map((email) => {
        return this.emailTemplate(email);
      })
      .join('');

    const htmlForRender = allHtml;
    const page = await browser.newPage();

    // open page in pc browser for testing purposes

    await page.setContent(htmlForRender, { timeout: 0 });

    const scrollDimension = await page.evaluate(() => {
      return {
        width: document.querySelector('.content')?.scrollWidth || 0,
        height: document.scrollingElement?.scrollHeight || 0,
      };
    });

    await page.setViewport({
      width: scrollDimension.width,
      height: scrollDimension.height,
    });

    const pdf = await page.pdf({
      printBackground: true,
      width: scrollDimension.width,
      height: scrollDimension.height + 180,
      pageRanges: '1',
    });

    await browser.close();

    return {
      contentPdf: pdf,
      attachments: emails.map((email) => email.attachments).flat(),
      subjects: emails.map((email) => email.subject),
      dates: emails.map((email) => email.date),
    };
  }
}
