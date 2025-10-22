import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as authSchema from './schema/auth';
import * as ticketsSchema from './schema/tickets';

export const db = drizzle(process.env.DATABASE_URL!, {
  schema: {
    ...authSchema,
    ...ticketsSchema,
  },
});

export * from './schema/auth';
export * from './schema/tickets';