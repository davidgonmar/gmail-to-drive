import { Injectable } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { DBTransactionClient } from 'src/database/database.types';

@Injectable()
export class UserService {
  constructor(private dbService: DatabaseService) {}

  private getDbClient(txClient?: DBTransactionClient) {
    return txClient || this.dbService;
  }

  /**
   * Increments the number of threads saved for a user.
   * If the user does not exist, it will be created with a threadsSaved value of 1.
   * @param email The email of the user to increment the threadsSaved value for.
   * @returns The new threadsSaved value for the user.
   */
  public async incrementThreadsSaved(
    email: string,
    txClient?: DBTransactionClient,
  ) {
    const user = await this.getDbClient(txClient).user.upsert({
      where: { email },
      update: { threadsSaved: { increment: 1 } },
      create: { email, threadsSaved: 1 },
    });
    return user.threadsSaved;
  }

  /**
   * Gets the number of threads saved for a user.
   * If the user does not exist, it will be created with a threadsSaved value of 0.
   * @param email The email of the user to get the threadsSaved value for.
   * @returns The threadsSaved value for the user.
   */
  public async getThreadsSaved(email: string) {
    let user = await this.dbService.user.findUnique({
      where: { email },
    });
    if (!user) {
      user = await this.dbService.user.create({
        data: { email, threadsSaved: 0 },
      });
    }
    return user.threadsSaved;
  }
}
