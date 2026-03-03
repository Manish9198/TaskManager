import { Request, Response, NextFunction } from 'express';
import { TaskStatus } from '@prisma/client';
import taskService from '../services/task.service';

export class TaskController {
  async getTasks(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 10));
      const status = req.query.status as TaskStatus | undefined;
      const search = req.query.search as string | undefined;

      const result = await taskService.getTasks({ userId, page, limit, status, search });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getTaskById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const task = await taskService.getTaskById(req.params.id, req.user!.userId);

      res.status(200).json({
        success: true,
        data: { task },
      });
    } catch (error) {
      next(error);
    }
  }

  async createTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const task = await taskService.createTask(req.body, req.user!.userId);

      res.status(201).json({
        success: true,
        message: 'Task created successfully',
        data: { task },
      });
    } catch (error) {
      next(error);
    }
  }

  async updateTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const task = await taskService.updateTask(req.params.id, req.body, req.user!.userId);

      res.status(200).json({
        success: true,
        message: 'Task updated successfully',
        data: { task },
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await taskService.deleteTask(req.params.id, req.user!.userId);

      res.status(200).json({
        success: true,
        message: 'Task deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async toggleTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const task = await taskService.toggleTask(req.params.id, req.user!.userId);

      res.status(200).json({
        success: true,
        message: `Task marked as ${task.status}`,
        data: { task },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new TaskController();
