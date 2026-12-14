import type { RequestHandler } from 'express';
import { projectManagementService } from '../services/projectManagement.service.js';
import { HttpError } from '../utils/httpError.js';

function requireAuth(request: Parameters<RequestHandler>[0]) {
  if (!request.user) {
    throw new HttpError(401, 'Authentication required');
  }
  return request.user;
}

export const projectManagementController = {
  projectManagerOptions: (async (_request, response) => {
    response.json({
      success: true,
      data: {
        managers: await projectManagementService.projectManagerOptions(),
      },
    });
  }) satisfies RequestHandler,

  listProjects: (async (request, response) => {
    response.json({
      success: true,
      data: await projectManagementService.listProjects(requireAuth(request)),
    });
  }) satisfies RequestHandler,

  projectStats: (async (request, response) => {
    response.json({
      success: true,
      data: { stats: await projectManagementService.projectStats(requireAuth(request)) },
    });
  }) satisfies RequestHandler,

  createProject: (async (request, response) => {
    const project = await projectManagementService.createProject(
      requireAuth(request),
      request.body,
    );
    response.status(201).json({ success: true, data: { project } });
  }) satisfies RequestHandler,

  updateProject: (async (request, response) => {
    const project = await projectManagementService.updateProject(
      requireAuth(request),
      String(request.params.id),
      request.body,
    );
    response.json({ success: true, data: { project } });
  }) satisfies RequestHandler,

  deleteProject: (async (request, response) => {
    await projectManagementService.deleteProject(
      requireAuth(request),
      String(request.params.id),
    );
    response.json({ success: true, data: undefined });
  }) satisfies RequestHandler,

  listTasks: (async (request, response) => {
    response.json({
      success: true,
      data: await projectManagementService.listTasks(requireAuth(request)),
    });
  }) satisfies RequestHandler,

  taskStats: (async (request, response) => {
    response.json({
      success: true,
      data: { stats: await projectManagementService.taskStats(requireAuth(request)) },
    });
  }) satisfies RequestHandler,

  createTask: (async (request, response) => {
    const task = await projectManagementService.createTask(
      requireAuth(request),
      request.body,
    );
    response.status(201).json({ success: true, data: { task } });
  }) satisfies RequestHandler,

  updateTask: (async (request, response) => {
    const task = await projectManagementService.updateTask(
      requireAuth(request),
      String(request.params.id),
      request.body,
    );
    response.json({ success: true, data: { task } });
  }) satisfies RequestHandler,

  deleteTask: (async (request, response) => {
    await projectManagementService.deleteTask(
      requireAuth(request),
      String(request.params.id),
    );
    response.json({ success: true, data: undefined });
  }) satisfies RequestHandler,

  listMyTasks: (async (request, response) => {
    response.json({
      success: true,
      data: await projectManagementService.listMyTasks(requireAuth(request)),
    });
  }) satisfies RequestHandler,

  myTaskStats: (async (request, response) => {
    response.json({
      success: true,
      data: { stats: await projectManagementService.myTaskStats(requireAuth(request)) },
    });
  }) satisfies RequestHandler,

  createMyTask: (async (request, response) => {
    const task = await projectManagementService.createMyTask(
      requireAuth(request),
      request.body,
    );
    response.status(201).json({ success: true, data: { myTask: task } });
  }) satisfies RequestHandler,

  updateMyTask: (async (request, response) => {
    const task = await projectManagementService.updateMyTask(
      requireAuth(request),
      String(request.params.id),
      request.body,
    );
    response.json({ success: true, data: { myTask: task } });
  }) satisfies RequestHandler,

  deleteMyTask: (async (request, response) => {
    await projectManagementService.deleteMyTask(
      requireAuth(request),
      String(request.params.id),
    );
    response.json({ success: true, data: undefined });
  }) satisfies RequestHandler,

  listTaskAssignments: (async (request, response) => {
    response.json({
      success: true,
      data: await projectManagementService.listTaskAssignments(requireAuth(request)),
    });
  }) satisfies RequestHandler,

  taskAssignmentStats: (async (request, response) => {
    response.json({
      success: true,
      data: {
        stats: await projectManagementService.taskAssignmentStats(requireAuth(request)),
      },
    });
  }) satisfies RequestHandler,

  createTaskAssignment: (async (request, response) => {
    const assignment = await projectManagementService.createTaskAssignment(
      requireAuth(request),
      request.body,
    );
    response.status(201).json({
      success: true,
      data: { taskAssignment: assignment },
    });
  }) satisfies RequestHandler,

  updateTaskAssignment: (async (request, response) => {
    const assignment = await projectManagementService.updateTaskAssignment(
      requireAuth(request),
      String(request.params.id),
      request.body,
    );
    response.json({
      success: true,
      data: { taskAssignment: assignment },
    });
  }) satisfies RequestHandler,

  deleteTaskAssignment: (async (request, response) => {
    await projectManagementService.deleteTaskAssignment(
      requireAuth(request),
      String(request.params.id),
    );
    response.json({ success: true, data: undefined });
  }) satisfies RequestHandler,

  listMilestones: (async (request, response) => {
    response.json({
      success: true,
      data: await projectManagementService.listMilestones(requireAuth(request)),
    });
  }) satisfies RequestHandler,

  milestoneStats: (async (request, response) => {
    response.json({
      success: true,
      data: { stats: await projectManagementService.milestoneStats(requireAuth(request)) },
    });
  }) satisfies RequestHandler,

  createMilestone: (async (request, response) => {
    const milestone = await projectManagementService.createMilestone(
      requireAuth(request),
      request.body,
    );
    response.status(201).json({ success: true, data: { milestone } });
  }) satisfies RequestHandler,

  updateMilestone: (async (request, response) => {
    const milestone = await projectManagementService.updateMilestone(
      requireAuth(request),
      String(request.params.id),
      request.body,
    );
    response.json({ success: true, data: { milestone } });
  }) satisfies RequestHandler,

  deleteMilestone: (async (request, response) => {
    await projectManagementService.deleteMilestone(
      requireAuth(request),
      String(request.params.id),
    );
    response.json({ success: true, data: undefined });
  }) satisfies RequestHandler,

  projectDashboard: (async (request, response) => {
    response.json({
      success: true,
      data: await projectManagementService.projectDashboard(requireAuth(request)),
    });
  }) satisfies RequestHandler,
};
