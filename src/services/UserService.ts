import { User } from '@prisma/client';
import { userRepository } from '../repositories/UserRepository';

export const userService = (prisma: any) => {
  const repo = userRepository(prisma);

  return {
    getById: async (id: number): Promise<User | null> => {
      return repo.findById(id);
    },

    getAll: async (): Promise<User[]> => {
      return repo.findAll();
    },

    create: async (data: { email: string; name: string }): Promise<User> => {
      return repo.create(data);
    },

    update: async (id: number, data: { email?: string; name?: string }): Promise<User> => {
      return repo.update(id, data);
    },

    delete: async (id: number): Promise<User> => {
      return repo.delete(id);
    },

    getByEmail: async (email: string): Promise<User | null> => {
      return repo.findByEmail(email);
    },

    getWithProducts: async (id: number): Promise<User | null> => {
      return repo.findWithProducts(id);
    },

    createUser: async (data: { email: string; name: string }): Promise<User> => {
      const existingUser = await repo.findByEmail(data.email);
      if (existingUser) {
        throw new Error('User with this email already exists');
      }
      return repo.create(data);
    },
  };
};
