// Точка входа: запуск HTTP-сервера
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import app from './app.js';

const server = app.listen(env.port, () => {
  console.log(`Сервер запущен: http://localhost:${env.port}/api`);
});

// Корректное завершение: закрываем сервер и соединение с БД
async function shutdown() {
  console.log('Остановка сервера...');
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
