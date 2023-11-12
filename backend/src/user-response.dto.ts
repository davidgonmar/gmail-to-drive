import { User } from '@prisma/client';
export class UserResponseDto {
  private readonly id: string;
  private readonly email: string;
  private readonly threadSavesLeft: number;
  private readonly lifetimeThreadsSaved: number;

  constructor(user: User) {
    this.id = user.id;
    this.email = user.email;
    this.threadSavesLeft = user.remainingThreadSaves;
    this.lifetimeThreadsSaved = user.lifetimeThreadsSaved;
  }
}
