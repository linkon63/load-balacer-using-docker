import { Router, Request, Response } from 'express';

export function createUserRoutes(userService: any): Router {
  const router = Router();

  router.get('/', async (req: Request, res: Response) => {
    try {
      const users = await userService.getAll();
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch users' });
    }
  });

  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const user = await userService.getById(id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch user' });
    }
  });

  router.get('/:id/products', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const user = await userService.getWithProducts(id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch user with products' });
    }
  });

  router.post('/', async (req: Request, res: Response) => {
    try {
      const { email, name } = req.body;
      if (!email || !name) {
        return res.status(400).json({ error: 'Email and name are required' });
      }
      const user = await userService.createUser({ email, name });
      res.status(201).json(user);
    } catch (error) {
      res.status(400).json({ error: error instanceof Error ? error.message : 'Failed to create user' });
    }
  });

  router.put('/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const { email, name } = req.body;
      const user = await userService.update(id, { email, name });
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update user' });
    }
  });

  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const user = await userService.delete(id);
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete user' });
    }
  });

  return router;
}
