import { Product } from '@prisma/client';
import { productRepository } from '../repositories/ProductRepository';

export const productService = (prisma: any) => {
  const repo = productRepository(prisma);

  return {
    getById: async (id: number): Promise<Product | null> => {
      return repo.findById(id);
    },

    getAll: async (): Promise<Product[]> => {
      return repo.findAll();
    },

    create: async (data: { name: string; price: number; userId: number }): Promise<Product> => {
      return repo.create(data);
    },

    update: async (id: number, data: { name?: string; price?: number; userId?: number }): Promise<Product> => {
      return repo.update(id, data);
    },

    delete: async (id: number): Promise<Product> => {
      return repo.delete(id);
    },

    getByUserId: async (userId: number): Promise<Product[]> => {
      return repo.findByUserId(userId);
    },

    getWithUser: async (id: number): Promise<Product | null> => {
      return repo.findWithUser(id);
    },

    createProduct: async (data: { name: string; price: number; userId: number }): Promise<Product> => {
      return repo.create(data);
    },
  };
};
