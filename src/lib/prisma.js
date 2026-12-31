import { PrismaClient } from '../generated/prisma'
import { PrismaPg } from '@prisma/adapter-pg'
import { databaseUrl } from './database-url'

const globalForPrisma = globalThis

function createPrismaClient() {
  const adapter = new PrismaPg({ connectionString: databaseUrl() })
  return new PrismaClient({ adapter })
}

const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export { prisma }

// For interactive transactions. Prisma waits only 2 s by default for a
// connection to open one, and a cold Neon pooler round-trip can take longer —
// which surfaced as P2028 "Unable to start a transaction in the given time"
// on the very first checkout of a dev session. The lock-and-count bodies
// these guard finish in milliseconds; the wait is all connection setup.
export const TRANSACTION_OPTIONS = { maxWait: 15000, timeout: 20000 }
