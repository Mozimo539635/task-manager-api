// Единственный экземпляр Prisma Client на всё приложение
import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();
