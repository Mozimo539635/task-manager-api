// Начальные тестовые данные. Запуск: npm run db:seed
// ВНИМАНИЕ: скрипт очищает таблицы и заполняет их заново.
import 'dotenv/config';
import argon2 from 'argon2';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Тестовые учётные записи (только для учебной демонстрации)
const ADMIN_PASSWORD = 'Admin12345';
const USER_PASSWORD = 'User12345';

async function main() {
  // Очищаем все таблицы и сбрасываем счётчики id, чтобы id начинались с 1
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "Comment", "Task", "Project", "User" RESTART IDENTITY CASCADE',
  );

  const adminHash = await argon2.hash(ADMIN_PASSWORD, { type: argon2.argon2id });
  const userHash = await argon2.hash(USER_PASSWORD, { type: argon2.argon2id });

  const admin = await prisma.user.create({
    data: { name: 'Администратор', email: 'admin@example.com', passwordHash: adminHash, role: 'admin' },
  });
  const ivan = await prisma.user.create({
    data: { name: 'Иван Петров', email: 'ivan@example.com', passwordHash: userHash, role: 'user' },
  });
  const aigerim = await prisma.user.create({
    data: { name: 'Айгерим Касымова', email: 'aigerim@example.com', passwordHash: userHash, role: 'user' },
  });

  const site = await prisma.project.create({
    data: { name: 'Сайт колледжа', description: 'Обновление сайта и новостного раздела', ownerId: admin.id },
  });
  const mobile = await prisma.project.create({
    data: { name: 'Мобильное приложение', description: 'Приложение с расписанием занятий', ownerId: admin.id },
  });

  const task1 = await prisma.task.create({
    data: {
      title: 'Сверстать главную страницу',
      description: 'Шапка, меню, блок новостей, подвал',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      dueDate: new Date('2026-12-15'),
      projectId: site.id,
      creatorId: admin.id,
      assigneeId: ivan.id,
    },
  });
  await prisma.task.create({
    data: {
      title: 'Настроить хостинг',
      status: 'TODO',
      priority: 'MEDIUM',
      projectId: site.id,
      creatorId: ivan.id,
      assigneeId: ivan.id,
    },
  });
  const task3 = await prisma.task.create({
    data: {
      title: 'Экран расписания',
      description: 'Список занятий на неделю с фильтром по группе',
      status: 'TODO',
      priority: 'HIGH',
      dueDate: new Date('2026-12-20'),
      projectId: mobile.id,
      creatorId: admin.id,
      assigneeId: aigerim.id,
    },
  });
  await prisma.task.create({
    data: {
      title: 'Иконка приложения',
      status: 'DONE',
      priority: 'LOW',
      projectId: mobile.id,
      creatorId: aigerim.id,
      assigneeId: null,
    },
  });

  await prisma.comment.createMany({
    data: [
      { text: 'Макет главной согласован, можно начинать', taskId: task1.id, authorId: admin.id },
      { text: 'Шапка и меню готовы', taskId: task1.id, authorId: ivan.id },
      { text: 'Нужен доступ к API расписания', taskId: task3.id, authorId: aigerim.id },
    ],
  });

  console.log('Тестовые данные добавлены.');
  console.log(`  admin: admin@example.com / ${ADMIN_PASSWORD}`);
  console.log(`  user:  ivan@example.com / ${USER_PASSWORD}`);
  console.log(`  user:  aigerim@example.com / ${USER_PASSWORD}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
