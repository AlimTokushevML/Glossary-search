import { drizzle } from 'drizzle-orm/neon-http';

const db = drizzle(process.env.POSTGRESQL_DB_API!);
export default db;