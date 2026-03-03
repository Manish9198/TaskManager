import { Router } from 'express';
import taskController from '../controllers/task.controller';
import { authenticate, validate } from '../middlewares/auth.middleware';
import {
  createTaskSchema,
  updateTaskSchema,
  taskParamsSchema,
  taskQuerySchema,
} from '../validators/task.validator';

const router = Router();

// All task routes require authentication
router.use(authenticate);

router.get('/', validate(taskQuerySchema), taskController.getTasks.bind(taskController));
router.post('/', validate(createTaskSchema), taskController.createTask.bind(taskController));
router.get('/:id', validate(taskParamsSchema), taskController.getTaskById.bind(taskController));
router.patch('/:id', validate(updateTaskSchema), taskController.updateTask.bind(taskController));
router.delete('/:id', validate(taskParamsSchema), taskController.deleteTask.bind(taskController));
router.patch('/:id/toggle', validate(taskParamsSchema), taskController.toggleTask.bind(taskController));

export default router;
