import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import * as dotenv from 'dotenv';
dotenv.config(); // Loads .env file

async function runMigrations() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
        throw new Error("DATABASE_URL is not set in the .env file");
    }

    console.log("Connecting to the database...");
    // Create a special connection for the migration
    const migrationClient = postgres(connectionString, { max: 1 });
    const db = drizzle(migrationClient);

    console.log("Running migrations...");
    await migrate(db, { migrationsFolder: 'drizzle' });

    console.log("Migrations applied successfully!");

    // End the connection
    await migrationClient.end();
}

runMigrations().catch((err) => {
    console.error("Migration failed:", err);
    process.exit(1);
});