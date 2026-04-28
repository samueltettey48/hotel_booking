
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const { Client } = pg;

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
const client = new Client({
  connectionString,
});

const adapter = new PrismaPg(client);
const prisma = new PrismaClient({ adapter });

export default prisma;