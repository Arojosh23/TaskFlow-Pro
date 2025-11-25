import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // 1. Create Roles
  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: {},
    create: { name: 'admin' },
  });

  const userRole = await prisma.role.upsert({
    where: { name: 'user' },
    update: {},
    create: { name: 'user' },
  });

  console.log('Roles created: admin, user');

  // Common password for seeds
  const saltRounds = 10;
  const hashedPassword = await bcrypt.hash('password123', saltRounds);

  // 2. Create Admin User
  const admin = await prisma.user.upsert({
    where: { email: 'admin@taskflow.com' },
    update: {},
    create: {
      email: 'admin@taskflow.com',
      password: hashedPassword,
      name: 'Admin',
      roles: {
        connect: { id: adminRole.id },
      },
    },
  });

  console.log(`Created admin user: ${admin.email}`);

  // 3. Create Regular User with Tasks
  const regularUser = await prisma.user.upsert({
    where: { email: 'user@taskflow.com' },
    update: {},
    create: {
      email: 'user@taskflow.com',
      password: hashedPassword,
      name: 'Test User',
      roles: {
        connect: { id: userRole.id },
      },
      tasks: {
        create: [
          {
            title: 'Complete Project Documentation',
            description: 'Write the README and API docs',
            status: 'in-progress',
            priority: 1,
            dueDate: new Date(new Date().setDate(new Date().getDate() + 7)), // 7 days from now
          },
          {
            title: 'Review Pull Requests',
            description: 'Check code quality for feature/auth branch',
            status: 'pending',
            priority: 2,
            dueDate: new Date(new Date().setDate(new Date().getDate() + 2)), // 2 days from now
          },
        ],
      },
    },
  });

  console.log(`Created regular user: ${regularUser.email} with sample tasks`);
  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });