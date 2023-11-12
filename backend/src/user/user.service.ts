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
   * @param txClient The transaction client to use for the query.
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
   * @param txClient The transaction client to use for the query.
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
   * Increments the threadsSaved value for a user, and decrements the remainingThreadSaves value.
   * @param email The email of the user to increment the threadsSaved value for.
   * @param quantity The number of threads to increment the threadsSaved value by.
   * @param txClient The transaction client to use for the query.
   * @returns The new lifetimeThreadsSaved and remainingThreadSaves values for the user.
   * @throws NotFoundException if the user does not exist.
   * @throws ForbiddenException if the user does not have enough remainingThreadSaves.
   */
  public async incrementThreadsSaved(
    email: string,
    quantity: number,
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
   * Gets the lifetimeThreadsSaved and remainingThreadSaves values for a user.
   * If the user does not exist, it will be created with a threadsSaved value of 0.
   * @param email The email of the user to get the threadsSaved value for.
   * @param txClient The transaction client to use for the query.
   * @returns The lifetimeThreadsSaved and remainingThreadSaves values for the user.
   * @throws NotFoundException if the user does not exist.
   */
  public async getThreadsSaved(email: string, txClient?: DBTransactionClient) {
    const user = await this.getUserByEmail(email, txClient);
    if (!user) {
      throw new NotFoundException(`User with email ${email} not found`);
    }
    return {
      lifetimeThreadsSaved: user.lifetimeThreadsSaved,
      remainingThreadSaves: user.remainingThreadSaves,
    };
  }

  /**
   * Checks if a user has enough remainingThreadSaves to save the given number of threads.
   * @param email The email of the user to check.
   * @param quantity The number of threads that will be saved.
   * @param txClient The transaction client to use for the query.
   * @returns True if the user has enough remainingThreadSaves, false otherwise.
   */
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
