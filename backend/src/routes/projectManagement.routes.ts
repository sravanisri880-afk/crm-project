import { Router } from 'express';
import { projectManagementController } from '../controllers/projectManagement.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import {
  milestoneSchema,
  milestoneUpdateSchema,
  projectSchema,
  projectUpdateSchema,
  taskAssignmentSchema,
  taskAssignmentUpdateSchema,
  taskSchema,
  taskUpdateSchema,
} from '../validators/projectManagement.validator.js';

export const projectManagementRouter = Router();

projectManagementRouter.use(authenticate);

projectManagementRouter.get(
  '/projects/manager-options',
  projectManagementController.projectManagerOptions,
);
projectManagementRouter.get('/projects', projectManagementController.listProjects);
projectManagementRouter.get('/projects/statistics', projectManagementController.projectStats);
projectManagementRouter.post(
  '/projects',
  validateRequest(projectSchema),
  projectManagementController.createProject,
);
projectManagementRouter.put(
  '/projects/:id',
  validateRequest(projectUpdateSchema),
  projectManagementController.updateProject,
);
projectManagementRouter.delete('/projects/:id', projectManagementController.deleteProject);

projectManagementRouter.get('/tasks', projectManagementController.listTasks);
projectManagementRouter.get('/tasks/statistics', projectManagementController.taskStats);
projectManagementRouter.post(
  '/tasks',
  validateRequest(taskSchema),
  projectManagementController.createTask,
);
projectManagementRouter.put(
  '/tasks/:id',
  validateRequest(taskUpdateSchema),
  projectManagementController.updateTask,
);
projectManagementRouter.delete('/tasks/:id', projectManagementController.deleteTask);

projectManagementRouter.get('/my-tasks', projectManagementController.listMyTasks);
projectManagementRouter.get('/my-tasks/statistics', projectManagementController.myTaskStats);
projectManagementRouter.post(
  '/my-tasks',
  validateRequest(taskSchema),
  projectManagementController.createMyTask,
);
projectManagementRouter.put(
  '/my-tasks/:id',
  validateRequest(taskUpdateSchema),
  projectManagementController.updateMyTask,
);
projectManagementRouter.delete('/my-tasks/:id', projectManagementController.deleteMyTask);

projectManagementRouter.get(
  '/task-assignments',
  projectManagementController.listTaskAssignments,
);
projectManagementRouter.get(
  '/task-assignments/statistics',
  projectManagementController.taskAssignmentStats,
);
projectManagementRouter.post(
  '/task-assignments',
  validateRequest(taskAssignmentSchema),
  projectManagementController.createTaskAssignment,
);
projectManagementRouter.put(
  '/task-assignments/:id',
  validateRequest(taskAssignmentUpdateSchema),
  projectManagementController.updateTaskAssignment,
);
projectManagementRouter.delete(
  '/task-assignments/:id',
  projectManagementController.deleteTaskAssignment,
);

projectManagementRouter.get('/milestones', projectManagementController.listMilestones);
projectManagementRouter.get(
  '/milestones/statistics',
  projectManagementController.milestoneStats,
);
projectManagementRouter.post(
  '/milestones',
  validateRequest(milestoneSchema),
  projectManagementController.createMilestone,
);
projectManagementRouter.put(
  '/milestones/:id',
  validateRequest(milestoneUpdateSchema),
  projectManagementController.updateMilestone,
);
projectManagementRouter.delete(
  '/milestones/:id',
  projectManagementController.deleteMilestone,
);

projectManagementRouter.get(
  '/dashboards/projects',
  projectManagementController.projectDashboard,
);
