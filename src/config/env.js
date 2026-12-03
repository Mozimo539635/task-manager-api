// Загрузка и проверка переменных окружения из файла .env
import 'dotenv/config';

const required = ['DATABASE_URL', 'JWT_SECRET'];

for (const key of required) {
  if (!process.env[key]) {
    console.error(`Не задана переменная окружения ${key}. Скопируйте .env.example в .env и заполните его.`);
    process.exit(1);
  }
}

export const env = {
  port: Number(process.env.PORT) || 3000,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
};
