import { TaskStatus } from '@prisma/client';
import prisma from '../config/prisma';
import { HttpException } from '../utils/httpException';
import { CreateTaskInput, UpdateTaskInput } from '../validators/task.validator';

interface GetTasksOptions {
  userId: string;
  page: number;
  limit: number;
  status?: TaskStatus;
  search?: string;
}

export class TaskService {
  async getTasks({ userId, page, limit, status, search }: GetTasksOptions) {
    const skip = (page - 1) * limit;

    const where: any = { userId };

    if (status) {
      where.status = status;
    }

    if (search) {
      where.title = {
        contains: search,
        mode: 'insensitive',
      };
    }

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.task.count({ where }),
    ]);

    return {
      tasks,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page < Math.ceil(total / limit),
        hasPreviousPage: page > 1,
      },
    };
  }

  async getTaskById(id: string, userId: string) {
    const task = await prisma.task.findFirst({
      where: { id, userId },
    });

    if (!task) {
      throw new HttpException(404, 'Task not found');
    }

    return task;
  }

  async createTask(data: CreateTaskInput, userId: string) {
    const task = await prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        status: data.status || 'PENDING',
        userId,
      },
    });

    return task;
  }

  async updateTask(id: string, data: UpdateTaskInput, userId: string) {
    const existingTask = await prisma.task.findFirst({
      where: { id, userId },
    });

    if (!existingTask) {
      throw new HttpException(404, 'Task not found');
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.status !== undefined && { status: data.status }),
      },
    });

    return updatedTask;
  }

  async deleteTask(id: string, userId: string) {
    const existingTask = await prisma.task.findFirst({
      where: { id, userId },
    });

    if (!existingTask) {
      throw new HttpException(404, 'Task not found');
    }

    await prisma.task.delete({ where: { id } });
  }

  async toggleTask(id: string, userId: string) {
    const task = await prisma.task.findFirst({
      where: { id, userId },
    });

    if (!task) {
      throw new HttpException(404, 'Task not found');
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: {
        status: task.status === 'PENDING' ? 'COMPLETED' : 'PENDING',
      },
    });

    return updatedTask;
  }
}

export default new TaskService();
