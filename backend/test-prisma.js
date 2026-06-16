const { PrismaClient } = require('@prisma/client');
async function main() {
  const prisma = new PrismaClient();
  console.log('Connecting...');
  await prisma.$connect();
  console.log('Connected!');
  await prisma.$disconnect();
}
main().catch(console.error);
