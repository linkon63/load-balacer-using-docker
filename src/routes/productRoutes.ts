import { Router, Request, Response } from 'express';

export function createProductRoutes(productService: any): Router {
  const router = Router();

  router.get('/', async (req: Request, res: Response) => {
    try {
      const products = await productService.getAll();
      res.json(products);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch products' });
    }
  });

  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const product = await productService.getById(id);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch product' });
    }
  });

  router.get('/:id/user', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const product = await productService.getWithUser(id);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch product with user' });
    }
  });

  router.get('/user/:userId', async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
      const products = await productService.getByUserId(userId);
      res.json(products);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch products for user' });
    }
  });

  router.post('/', async (req: Request, res: Response) => {
    try {
      const { name, price, userId } = req.body;
      if (!name || !price || !userId) {
        return res.status(400).json({ error: 'Name, price, and userId are required' });
      }
      const product = await productService.createProduct({ name, price, userId });
      res.status(201).json(product);
    } catch (error) {
      res.status(500).json({ error: 'Failed to create product' });
    }
  });

  router.put('/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const { name, price, userId } = req.body;
      const product = await productService.update(id, { name, price, userId });
      res.json(product);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update product' });
    }
  });

  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const product = await productService.delete(id);
      res.json(product);
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete product' });
    }
  });

  return router;
}
