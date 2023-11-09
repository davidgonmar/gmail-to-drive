import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DatabaseService } from 'src/database/database.service';
import { DBTransactionClient } from 'src/database/database.types';

@Injectable()
export class UserService {
  constructor(
    private readonly dbService: DatabaseService,
    private readonly configService: ConfigService,
  ) {}

  private getDbClient(txClient?: DBTransactionClient) {
    return txClient || this.dbService;
  }

  /**
   * Gets a user by email.
   * @param email The email of the user to get.
   * @returns The user, or null if the user does not exist.
   */
  public async getUserByEmail(email: string, txClient?: DBTransactionClient) {
    return await this.getDbClient(txClient).user.findUnique({
      where: { email },
    });
  }

  /**
   * Creates a new user.
   * @param email The email of the user to create.
   * @returns The created user.
   */
  public async createUser(email: string, txClient?: DBTransactionClient) {
    return await this.getDbClient(txClient).user.create({
      data: {
        email,
        lifetimeThreadsSaved: 0,
        remainingThreadSaves: this.configService.getOrThrow<number>(
          'NEW_USER_STARTING_SAVES',
        ),
      },
    });
  }

  /**
   * Increments the number of threads saved for a user.
   * If the user does not exist, it will be created with a threadsSaved value of 1.
   * @param email The email of the user to increment the threadsSaved value for.
   * @returns The new threadsSaved value for the user.
   */
  public async incrementThreadsSaved(
    email: string,
    quantity: number = 1,
    txClient?: DBTransactionClient,
  ) {
    let user = await this.getUserByEmail(email, txClient);
    if (!user) {
      throw new NotFoundException(`User with email ${email} not found`);
    }
    if (user.remainingThreadSaves < quantity) {
      throw new ForbiddenException(
        `User with email ${email} does not have enough thread saves left`,
      );
    }

    user = await this.dbService.user.update({
      where: { email },
      data: {
        lifetimeThreadsSaved: { increment: quantity },
        remainingThreadSaves: { decrement: quantity },
      },
    });

    return {
      lifetimeThreadsSaved: user.lifetimeThreadsSaved,
      remainingThreadSaves: user.remainingThreadSaves,
    };
  }

  /**
   * Gets the number of threads saved for a user.
   * If the user does not exist, it will be created with a threadsSaved value of 0.
   * @param email The email of the user to get the threadsSaved value for.
   * @returns The threadsSaved value for the user.
   */
  public async getThreadsSaved(email: string, txClient?: DBTransactionClient) {
    let user = await this.dbService.user.findUnique({
      where: { email },
    });
    if (!user) {
      throw new NotFoundException(`User with email ${email} not found`);
    }
    return user.lifetimeThreadsSaved;
  }

  public async getThreadSavesLeft(email: string) {
    const user = await this.dbService.user.findUnique({
      where: { email },
    });
    if (!user) {
      return 0;
    }
    return 3 - user.lifetimeThreadsSaved;
  }

  public async canSaveThreads(
    email: string,
    quantity: number,
    txClient?: DBTransactionClient,
  ) {
    const user = await this.getDbClient(txClient).user.findUnique({
      where: { email },
    });
    if (!user) {
      return false;
    }
    return user.remainingThreadSaves >= quantity;
  }
}
