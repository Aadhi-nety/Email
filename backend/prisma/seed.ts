import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const defaults = [
    { name: 'Inbox', slug: 'inbox' },
    { name: 'Sent', slug: 'sent' },
    { name: 'Drafts', slug: 'drafts' },
    { name: 'Archive', slug: 'archive' },
    { name: 'Spam', slug: 'spam' }
  ];
  for (const f of defaults) {
    await prisma.folder.upsert({
      where: { slug: f.slug },
      update: {},
      create: f
    });
  }
  console.log('Seeded default folders');
}

main().finally(async () => prisma.$disconnect());



