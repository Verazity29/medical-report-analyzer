// Load env vars before Prisma reads DATABASE_URL.
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

// Create a PostgreSQL adapter from the connection string.
const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL
});

// Shared Prisma client instance used across the app.
const prisma = new PrismaClient({ adapter });

export default prisma;