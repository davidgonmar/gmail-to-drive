import { DatabaseService } from './database.service';

export type DBTransactionClient = Omit<
  DatabaseService,
  '$connect' | '$disconnect' | '$on' | '$transaction' | '$use'
>;
