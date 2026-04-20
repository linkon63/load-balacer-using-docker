import { PrismaClient, User } from '@prisma/client';

export const userRepository = (prisma: PrismaClient) => ({
  findById: async (id: number): Promise<User | null> => {
    return prisma.user.findUnique({
      where: { id },
    });
  },

  findAll: async (): Promise<User[]> => {
    console.log("Hello Users");
    // For testing large payload - generate fake data
    const count = 10000; // 10,000 fake users
    const fakeUsers = [];
    for (let i = 0; i < count; i++) {
      fakeUsers.push({
        id: i + 1,
        email: `user${i}@example.com`,
        name: `User ${i}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
    return fakeUsers as User[];
  },

  create: async (data: { email: string; name: string }): Promise<User> => {
    return prisma.user.create({
      data,
    });
  },

  update: async (id: number, data: { email?: string; name?: string }): Promise<User> => {
    return prisma.user.update({
      where: { id },
      data,
    });
  },

  delete: async (id: number): Promise<User> => {
    return prisma.user.delete({
      where: { id },
    });
  },

  findByEmail: async (email: string): Promise<User | null> => {
    return prisma.user.findUnique({
      where: { email },
    });
  },

  findWithProducts: async (id: number): Promise<User | null> => {
    return prisma.user.findUnique({
      where: { id },
      include: { products: true },
    });
  },
});
