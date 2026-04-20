import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Clear existing data
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();
  console.log('🧹 Cleared existing data');

  // Generate 10 fake users
  const users = [];
  for (let i = 0; i < 10; i++) {
    const user = await prisma.user.create({
      data: {
        email: faker.internet.email(),
        name: faker.person.fullName(),
      },
    });
    users.push(user);
    console.log(`✅ Created user: ${user.name} (${user.email})`);
  }

  // Generate 3-5 fake products for each user
  const products = [];
  for (const user of users) {
    const productCount = faker.number.int({ min: 3, max: 5 });
    for (let i = 0; i < productCount; i++) {
      const product = await prisma.product.create({
        data: {
          name: faker.commerce.productName(),
          price: parseFloat(faker.commerce.price({ min: 10, max: 1000 })),
          userId: user.id,
        },
      });
      products.push(product);
      console.log(`✅ Created product: ${product.name} ($${product.price}) for user ${user.name}`);
    }
  }

  console.log(`\n🎉 Seed completed successfully!`);
  console.log(`📊 Created ${users.length} users and ${products.length} products`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
