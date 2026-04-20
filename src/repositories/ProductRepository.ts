import { PrismaClient, Product } from '@prisma/client';

export const productRepository = (prisma: PrismaClient) => ({
  findById: async (id: number): Promise<Product | null> => {
    return prisma.product.findUnique({
      where: { id },
    });
  },

  findAll: async (): Promise<Product[]> => {
    console.log("Hello Products");
    // For testing large payload - generate fake data
    const count = 10000; // 10,000 fake products
    const fakeProducts = [];
    for (let i = 0; i < count; i++) {
      fakeProducts.push({
        id: i + 1,
        name: `Product ${i}`,
        price: Math.floor(Math.random() * 1000) + 10,
        userId: (i % 100) + 1, // Distribute among 100 users
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
    console.log('fake product', fakeProducts)
    return fakeProducts as Product[];
  },

  create: async (data: { name: string; price: number; userId: number }): Promise<Product> => {
    return prisma.product.create({
      data,
    });
  },

  update: async (id: number, data: { name?: string; price?: number; userId?: number }): Promise<Product> => {
    return prisma.product.update({
      where: { id },
      data,
    });
  },

  delete: async (id: number): Promise<Product> => {
    return prisma.product.delete({
      where: { id },
    });
  },

  findByUserId: async (userId: number): Promise<Product[]> => {
    return prisma.product.findMany({
      where: { userId },
    });
  },

  findWithUser: async (id: number): Promise<Product | null> => {
    return prisma.product.findUnique({
      where: { id },
      include: { user: true },
    });
  },
});
