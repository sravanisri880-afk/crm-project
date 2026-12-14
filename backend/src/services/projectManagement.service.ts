import { randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '../prisma/client.js';
import { HttpError } from '../utils/httpError.js';
import { emailService } from './email.service.js';

export interface AuthContext {
  userId: string;
  role: string;
}

interface ProjectInput {
  name: string;
  customer: string;
  manager: string;
  health?: string;
  end: string;
  status?: string;
}

interface TaskInput {
  title: string;
  project: string;
  assignee?: string;
  due: string;
  priority?: string;
  status?: string;
}

interface TaskAssignmentInput {
  task: string;
  assignee: string;
  role: string;
  allocated: number;
  week?: string;
}

interface MilestoneInput {
  name: string;
  project: string;
  due: string;
  status?: string;
}

function createCode(prefix: string): string {
  return `${prefix}-${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`;
}

function fullName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`.trim();
}

function parseDate(value: string): Date {
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) {
    throw new HttpError(400, 'Invalid date');
  }

  return date;
}

function currentWeekMonday(): string {
  const today = new Date();
  const day = today.getUTCDay();
  const distanceFromMonday = day === 0 ? -6 : 1 - day;
  today.setUTCDate(today.getUTCDate() + distanceFromMonday);
  return today.toISOString().slice(0, 10);
}

function canManage(role: string): boolean {
  return role === 'SUPER_ADMIN' || role === 'ADMIN' || role === 'PROJECT_MANAGER';
}

function projectScope(auth: AuthContext): Prisma.ProjectWhereInput {
  return auth.role === 'PROJECT_MANAGER' ? { managerId: auth.userId } : {};
}

async function findUserByName(name: string) {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
    },
  });
  const user = users.find((item) => fullName(item.firstName, item.lastName) === name);
  if (!user) {
    throw new HttpError(404, `User "${name}" not found`);
  }
  return user;
}

async function actorName(userId: string): Promise<string> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { firstName: true, lastName: true },
  });
  if (!user) {
    throw new HttpError(401, 'Authenticated user not found');
  }

  return fullName(user.firstName, user.lastName);
}

async function actorDetails(
  userId: string,
): Promise<{ name: string; email: string }> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { firstName: true, lastName: true, email: true },
  });
  if (!user) {
    throw new HttpError(401, 'Authenticated user not found');
  }
  return {
    name: fullName(user.firstName, user.lastName),
    email: user.email,
  };
}

async function resolveCustomer(
  tx: Prisma.TransactionClient,
  name: string,
  ownerId: string,
): Promise<string> {
  const existing = await tx.customer.findFirst({
    where: { name },
    select: { id: true },
  });
  if (existing) {
    return existing.id;
  }

  const customer = await tx.customer.create({
    data: {
      customerCode: createCode('CUS'),
      name,
      industry: 'Unknown',
      city: 'Unknown',
      ownerId,
      arr: 0,
      status: 'ACTIVE',
    },
    select: { id: true },
  });
  return customer.id;
}

async function findProjectByName(name: string, auth: AuthContext) {
  const project = await prisma.project.findFirst({
    where: {
      name,
      ...projectScope(auth),
    },
    select: { id: true, name: true },
  });
  if (!project) {
    throw new HttpError(404, `Project "${name}" not found`);
  }
  return project;
}

async function findProjectById(id: string, auth: AuthContext) {
  const project = await prisma.project.findFirst({
    where: {
      id,
      ...projectScope(auth),
    },
    select: { id: true },
  });
  if (!project) {
    throw new HttpError(404, 'Project not found');
  }
  return project;
}

async function findTaskByTitle(title: string, auth: AuthContext) {
  const task = await prisma.task.findFirst({
    where: {
      title,
      project: projectScope(auth),
    },
    select: {
      id: true,
      title: true,
      taskCode: true,
      projectId: true,
    },
  });
  if (!task) {
    throw new HttpError(404, `Task "${title}" not found`);
  }
  return task;
}

async function findTaskById(id: string, auth: AuthContext) {
  const task = await prisma.task.findFirst({
    where: {
      id,
      project: projectScope(auth),
    },
    select: { id: true },
  });
  if (!task) {
    throw new HttpError(404, 'Task not found');
  }
  return task;
}

function projectItem(project: {
  id: string;
  projectCode: string;
  name: string;
  customer: { name: string };
  customerId: string;
  manager: { firstName: string; lastName: string };
  managerId: string;
  health: string;
  end: Date;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: project.id,
    _id: project.id,
    projectCode: project.projectCode,
    name: project.name,
    customer: project.customer.name,
    customerId: project.customerId,
    manager: fullName(project.manager.firstName, project.manager.lastName),
    managerId: project.managerId,
    health: project.health,
    end: project.end.toISOString().slice(0, 10),
    status: project.status,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
  };
}

function taskItem(task: {
  id: string;
  taskCode: string;
  title: string;
  project: { name: string };
  projectId: string;
  assignee: { firstName: string; lastName: string } | null;
  assigneeId: string | null;
  priority: string;
  due: Date;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: task.id,
    _id: task.id,
    taskCode: task.taskCode,
    title: task.title,
    project: task.project.name,
    projectId: task.projectId,
    assignee: task.assignee
      ? fullName(task.assignee.firstName, task.assignee.lastName)
      : '',
    assigneeId: task.assigneeId ?? '',
    priority: task.priority,
    due: task.due.toISOString().slice(0, 10),
    status: task.status,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}

function taskAssignmentItem(assignment: {
  id: string;
  assignmentCode: string;
  task: { title: string; taskCode: string };
  taskId: string;
  assignee: { firstName: string; lastName: string };
  assigneeId: string;
  role: string;
  allocated: Prisma.Decimal;
  weekStart: Date;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: assignment.id,
    _id: assignment.id,
    assignmentCode: assignment.assignmentCode,
    task: assignment.task.title,
    taskId: assignment.taskId,
    taskCode: assignment.task.taskCode,
    assignee: fullName(assignment.assignee.firstName, assignment.assignee.lastName),
    assigneeId: assignment.assigneeId,
    role: assignment.role,
    allocated: String(assignment.allocated),
    week: assignment.weekStart.toISOString().slice(0, 10),
    weekStart: assignment.weekStart.toISOString(),
    createdAt: assignment.createdAt.toISOString(),
    updatedAt: assignment.updatedAt.toISOString(),
  };
}

function milestoneItem(milestone: {
  id: string;
  milestoneCode: string;
  name: string;
  project: { name: string };
  projectId: string;
  due: Date;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: milestone.id,
    _id: milestone.id,
    milestoneCode: milestone.milestoneCode,
    name: milestone.name,
    project: milestone.project.name,
    projectId: milestone.projectId,
    due: milestone.due.toISOString().slice(0, 10),
    status: milestone.status,
    createdAt: milestone.createdAt.toISOString(),
    updatedAt: milestone.updatedAt.toISOString(),
  };
}

async function sendTaskEmail(
  assignee: { email: string; firstName: string; lastName: string },
  taskTitle: string,
  assignedByName: string,
): Promise<void> {
  try {
    await emailService.sendTaskAssigned(
      assignee.email,
      fullName(assignee.firstName, assignee.lastName),
      taskTitle,
      assignedByName,
    );
  } catch (error) {
    console.error('Task assignment email failed', error);
  }

}

async function sendTaskStatusEmail(
  recipient: { email: string; firstName: string },
  taskTitle: string,
  oldStatus: string,
  newStatus: string,
  updatedByName: string,
): Promise<void> {
  try {
    await emailService.sendTaskStatusUpdated(
      recipient.email,
      recipient.firstName,
      taskTitle,
      oldStatus,
      newStatus,
      updatedByName,
    );
  } catch (error) {
    console.error('Task status email failed', error);
  }
}

async function sendTaskAssignmentConfirmation(
  assignedBy: { name: string; email: string },
  assigneeName: string,
  taskTitle: string,
): Promise<void> {
  try {
    await emailService.sendTaskAssignmentConfirmation(
      assignedBy.email,
      assignedBy.name,
      assigneeName,
      taskTitle,
    );
  } catch (error) {
    console.error('Task assignment confirmation email failed', error);
  }
}

export const projectManagementService = {
  async projectManagerOptions() {
    const users = await prisma.user.findMany({
      where: {
        status: 'ACTIVE',
        role: 'PROJECT_MANAGER',
      },
      select: {
        firstName: true,
        lastName: true,
        role: true,
      },
      orderBy: { firstName: 'asc' },
    });
    return users.map((user) => ({
      name: fullName(user.firstName, user.lastName),
      role: user.role,
    }));
  },

  async listProjects(auth: AuthContext) {
    const projects = await prisma.project.findMany({
      where: projectScope(auth),
      include: {
        customer: { select: { name: true } },
        manager: { select: { firstName: true, lastName: true } },
      },

      orderBy: { updatedAt: 'desc' },
    });
    return {
      projects: projects.map(projectItem),
      total: projects.length,
      page: 1,
      limit: projects.length,
      stats: {
        active: projects.filter((project) => project.status === 'IN_PROGRESS').length,
        atRisk: projects.filter((project) => project.health === 'At risk').length,
      },
    };
  },

  async projectStats(auth: AuthContext) {
    const [active, atRisk] = await Promise.all([
      prisma.project.count({
        where: {
          ...projectScope(auth),
          status: 'IN_PROGRESS',
        },
      }),
      prisma.project.count({
        where: {
          ...projectScope(auth),
          health: 'At risk',
        },
      }),
    ]);
    return { active, atRisk };
  },

  async createProject(auth: AuthContext, input: ProjectInput) {
    if (!canManage(auth.role)) {
      throw new HttpError(403, 'Not allowed to create projects');
    }
    const manager = await findUserByName(input.manager);
    if (manager.role !== 'PROJECT_MANAGER') {
      throw new HttpError(
        400,
        `Selected manager must have the PROJECT_MANAGER role`,
      );
    }
    const project = await prisma.$transaction(async (tx) => {
      const customerId = await resolveCustomer(tx, input.customer, auth.userId);
      return tx.project.create({
        data: {
          projectCode: createCode('PRJ'),
          name: input.name,
          customerId,
          managerId: manager.id,
          health: input.health ?? 'On track',
          end: parseDate(input.end),
          status: input.status ?? 'PLANNING',
        },
        include: {
          customer: { select: { name: true } },
          manager: { select: { firstName: true, lastName: true } },
        },
      });
    });
    return projectItem(project);
  },

  async updateProject(auth: AuthContext, id: string, input: Partial<ProjectInput>) {
    if (!canManage(auth.role)) {
      throw new HttpError(403, 'Not allowed to update projects');
    }
    await findProjectById(id, auth);

    const project = await prisma.$transaction(async (tx) => {
      let customerId: string | undefined;
      let managerId: string | undefined;
      if (input.customer) {
        customerId = await resolveCustomer(tx, input.customer, auth.userId);
      }
      if (input.manager) {
        const manager = await findUserByName(input.manager);
        if (manager.role !== 'PROJECT_MANAGER') {
          throw new HttpError(
            400,
            `Selected manager must have the PROJECT_MANAGER role`,
          );
        }
        managerId = manager.id;
      }

      return tx.project.update({
        where: { id },
        data: {
          ...(input.name ? { name: input.name } : {}),
          ...(customerId ? { customerId } : {}),
          ...(managerId ? { managerId } : {}),
          ...(input.health ? { health: input.health } : {}),
          ...(input.end ? { end: parseDate(input.end) } : {}),
          ...(input.status ? { status: input.status } : {}),
        },
        include: {
          customer: { select: { name: true } },
          manager: { select: { firstName: true, lastName: true } },
        },
      });
    });
    return projectItem(project);
  },

  async deleteProject(auth: AuthContext, id: string): Promise<void> {
    if (!canManage(auth.role)) {
      throw new HttpError(403, 'Not allowed to delete projects');
    }
    await findProjectById(id, auth);
    await prisma.project.delete({ where: { id } });
  },

  async listTasks(auth: AuthContext) {
    const tasks = await prisma.task.findMany({
      where: {
        project: projectScope(auth),
      },

      include: {
        project: { select: { name: true } },
        assignee: { select: { firstName: true, lastName: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
    return {
      tasks: tasks.map(taskItem),
      total: tasks.length,
      page: 1,
      limit: tasks.length,
      stats: {
        open: tasks.filter((task) => task.status !== 'COMPLETED').length,
        urgent: tasks.filter((task) => task.priority === 'URGENT').length,
      },
    };
  },

  async taskStats(auth: AuthContext) {
    const [open, urgent] = await Promise.all([
      prisma.task.count({
        where: {
          project: projectScope(auth),
          status: { not: 'COMPLETED' },
        },
      }),
      prisma.task.count({
        where: {
          project: projectScope(auth),
          priority: 'URGENT',
        },
      }),
    ]);
    return { open, urgent };
  },

  async createTask(auth: AuthContext, input: TaskInput) {
    if (!canManage(auth.role)) {
      throw new HttpError(403, 'Not allowed to create tasks');
    }
    const project = await findProjectByName(input.project, auth);
    const assignee = input.assignee ? await findUserByName(input.assignee) : undefined;
    const task = await prisma.task.create({
      data: {
        taskCode: createCode('TSK'),
        title: input.title,
        projectId: project.id,
        assigneeId: assignee?.id,
        priority: input.priority ?? 'MEDIUM',
        due: parseDate(input.due),
        status: input.status ?? 'TODO',
      },
      include: {
        project: { select: { name: true } },
        assignee: { select: { firstName: true, lastName: true } },
      },
    });

    if (assignee) {
      await sendTaskEmail(
        assignee,
        task.title,
        await actorName(auth.userId),
      );
    }
    return taskItem(task);
  },

  async updateTask(auth: AuthContext, id: string, input: Partial<TaskInput>) {
    if (!canManage(auth.role)) {
      throw new HttpError(403, 'Not allowed to update tasks');
    }
    await findTaskById(id, auth);
    const project = input.project ? await findProjectByName(input.project, auth) : undefined;
    const assignee = input.assignee ? await findUserByName(input.assignee) : undefined;
    const task = await prisma.task.update({
      where: { id },
      data: {
        ...(input.title ? { title: input.title } : {}),
        ...(project ? { projectId: project.id } : {}),
        ...(assignee ? { assigneeId: assignee.id } : {}),
        ...(input.priority ? { priority: input.priority } : {}),
        ...(input.due ? { due: parseDate(input.due) } : {}),
        ...(input.status ? { status: input.status } : {}),
      },
      include: {
        project: { select: { name: true } },
        assignee: { select: { firstName: true, lastName: true } },
      },
    });

    if (assignee) {
      await sendTaskEmail(
        assignee,
        task.title,
        await actorName(auth.userId),
      );
    }
    return taskItem(task);
  },

  async deleteTask(auth: AuthContext, id: string): Promise<void> {
    if (!canManage(auth.role)) {
      throw new HttpError(403, 'Not allowed to delete tasks');
    }
    await findTaskById(id, auth);
    await prisma.task.delete({ where: { id } });
  },

  async listMyTasks(auth: AuthContext) {
    const tasks = await prisma.task.findMany({
      where: { assigneeId: auth.userId },
      include: {
        project: { select: { name: true } },
        assignee: { select: { firstName: true, lastName: true } },
      },

      orderBy: { updatedAt: 'desc' },
    });
    return {
      myTasks: tasks.map(taskItem),
      total: tasks.length,
      page: 1,
      limit: tasks.length,
      stats: {
        open: tasks.filter((task) => task.status !== 'COMPLETED').length,
      },
    };
  },

  async myTaskStats(auth: AuthContext) {
    const open = await prisma.task.count({
      where: {
        assigneeId: auth.userId,
        status: { not: 'COMPLETED' },
      },
    });
    return { open };
  },

  async createMyTask(auth: AuthContext, input: TaskInput) {
    const project = await findProjectByName(input.project, auth);
    const task = await prisma.task.create({
      data: {
        taskCode: createCode('TSK'),
        title: input.title,
        projectId: project.id,
        assigneeId: auth.userId,
        priority: input.priority ?? 'MEDIUM',
        due: parseDate(input.due),
        status: input.status ?? 'TODO',
      },
      include: {
        project: { select: { name: true } },
        assignee: { select: { firstName: true, lastName: true } },
      },
    });
    return taskItem(task);
  },

  async updateMyTask(auth: AuthContext, id: string, input: Partial<TaskInput>) {
    const existing = await prisma.task.findFirst({
      where: { id, assigneeId: auth.userId },
      select: { id: true, projectId: true, status: true },
    });
    if (!existing) {
      throw new HttpError(404, 'Task not found');
    }

    const project = input.project ? await findProjectByName(input.project, auth) : undefined;
    const task = await prisma.task.update({
      where: { id },
      data: {
        ...(input.title ? { title: input.title } : {}),
        ...(project ? { projectId: project.id } : {}),
        ...(input.priority ? { priority: input.priority } : {}),
        ...(input.due ? { due: parseDate(input.due) } : {}),
        ...(input.status ? { status: input.status } : {}),
      },
      include: {
        project: {
          select: {
            name: true,
            manager: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
        assignee: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });
    if (input.status && input.status !== existing.status) {
      const updatedBy = await actorDetails(auth.userId);
      const recipients = [
        task.assignee,
        task.project.manager,
      ].filter(
        (recipient, index, all) =>
          Boolean(recipient) &&
          all.findIndex((item) => item?.email === recipient?.email) === index,
      );
      await Promise.all(
        recipients.map((recipient) =>
          sendTaskStatusEmail(
            recipient!,
            task.title,
            existing.status,
            task.status,
            updatedBy.name,
          ),
        ),
      );
    }
    return taskItem(task);
  },

  async deleteMyTask(auth: AuthContext, id: string): Promise<void> {
    const existing = await prisma.task.findFirst({
      where: { id, assigneeId: auth.userId },
      select: { id: true, projectId: true },
    });
    if (!existing) {
      throw new HttpError(404, 'Task not found');
    }
    await prisma.$transaction(async (tx) => {
      await tx.taskAssignment.deleteMany({ where: { taskId: id } });
      await tx.timesheet.deleteMany({
        where: {
          projectId: existing.projectId,
          employee: { userId: auth.userId },
        },
      });
      await tx.task.delete({ where: { id } });
    });
  },

  async listTaskAssignments(auth: AuthContext) {
    const assignments = await prisma.taskAssignment.findMany({
      where: {
        task: {
          project: projectScope(auth),
        },

      },
      include: {
        task: { select: { title: true, taskCode: true } },
        assignee: { select: { firstName: true, lastName: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
    return {
      taskAssignments: assignments.map(taskAssignmentItem),
      total: assignments.length,
      page: 1,
      limit: assignments.length,
      stats: {
        hoursThisWeek: assignments.reduce(
          (total, assignment) => total + Number(assignment.allocated),
          0,
        ),
      },
    };
  },

  async taskAssignmentStats(auth: AuthContext) {
    const result = await prisma.taskAssignment.aggregate({
      where: {
        task: {
          project: projectScope(auth),
        },
      },
      _sum: { allocated: true },
    });
    return {
      hoursThisWeek: Number(result._sum.allocated ?? 0),
    };
  },

  async createTaskAssignment(auth: AuthContext, input: TaskAssignmentInput) {
    if (!canManage(auth.role)) {
      throw new HttpError(403, 'Not allowed to assign tasks');
    }
    const task = await findTaskByTitle(input.task, auth);
    const assignee = await findUserByName(input.assignee);
    if (assignee.role !== input.role) {
      throw new HttpError(
        400,
        `Selected role must match ${input.assignee}'s registered role`,
      );
    }
    const assignment = await prisma.$transaction(async (tx) => {
      await tx.task.update({
        where: { id: task.id },
        data: { assigneeId: assignee.id },
      });
      return tx.taskAssignment.create({
        data: {
          assignmentCode: createCode('TA'),
          taskId: task.id,
          assigneeId: assignee.id,
          role: input.role,
          allocated: input.allocated,
          weekStart: parseDate(input.week ?? currentWeekMonday()),
        },
        include: {
          task: { select: { title: true, taskCode: true } },
          assignee: { select: { firstName: true, lastName: true } },
        },
      });
    });

    const assignedBy = await actorDetails(auth.userId);
    await sendTaskEmail(assignee, task.title, assignedBy.name);
    await sendTaskAssignmentConfirmation(
      assignedBy,
      fullName(assignee.firstName, assignee.lastName),
      task.title,
    );
    return taskAssignmentItem(assignment);
  },

  async updateTaskAssignment(
    auth: AuthContext,
    id: string,
    input: Partial<TaskAssignmentInput>,
  ) {
    if (!canManage(auth.role)) {
      throw new HttpError(403, 'Not allowed to update task assignments');
    }
    const existingAssignment = await prisma.taskAssignment.findFirst({
      where: {
        id,
        task: {
          project: projectScope(auth),
        },
      },
      select: {
        taskId: true,
      },
    });
    if (!existingAssignment) {
      throw new HttpError(404, 'Task assignment not found');
    }
    const task = input.task ? await findTaskByTitle(input.task, auth) : undefined;
    const assignee = input.assignee ? await findUserByName(input.assignee) : undefined;
    if (assignee && input.role && assignee.role !== input.role) {
      throw new HttpError(
        400,
        `Selected role must match ${input.assignee}'s registered role`,
      );
    }
    const assignment = await prisma.$transaction(async (tx) => {
      if (assignee) {
        await tx.task.update({
          where: { id: task?.id ?? existingAssignment.taskId },
          data: { assigneeId: assignee.id },
        });
      }
      return tx.taskAssignment.update({
        where: { id },
        data: {
          ...(task ? { taskId: task.id } : {}),
          ...(assignee ? { assigneeId: assignee.id } : {}),
          ...(input.role ? { role: input.role } : {}),
          ...(input.allocated ? { allocated: input.allocated } : {}),
          ...(input.week ? { weekStart: parseDate(input.week) } : {}),
        },
        include: {
          task: { select: { title: true, taskCode: true } },
          assignee: { select: { firstName: true, lastName: true } },
        },
      });
    });

    if (assignee) {
      await sendTaskEmail(
        assignee,
        assignment.task.title,
        await actorName(auth.userId),
      );
    }
    return taskAssignmentItem(assignment);
  },

  async deleteTaskAssignment(auth: AuthContext, id: string): Promise<void> {
    if (!canManage(auth.role)) {
      throw new HttpError(403, 'Not allowed to delete task assignments');
    }
    const existingAssignment = await prisma.taskAssignment.findFirst({
      where: {
        id,
        task: {
          project: projectScope(auth),
        },
      },
      select: { id: true },
    });
    if (!existingAssignment) {
      throw new HttpError(404, 'Task assignment not found');
    }
    await prisma.taskAssignment.delete({ where: { id } });
  },

  async listMilestones(auth: AuthContext) {
    const milestones = await prisma.milestone.findMany({
      where: {
        project: projectScope(auth),
      },

      include: {
        project: { select: { name: true } },
      },
      orderBy: { due: 'asc' },
    });
    return {
      milestones: milestones.map(milestoneItem),
      total: milestones.length,
      page: 1,
      limit: milestones.length,
      stats: {
        delayed: milestones.filter((milestone) => milestone.status === 'DELAYED').length,
      },
    };
  },

  async milestoneStats(auth: AuthContext) {
    const delayed = await prisma.milestone.count({
      where: {
        project: projectScope(auth),
        status: 'DELAYED',
      },
    });
    return { delayed };
  },

  async createMilestone(auth: AuthContext, input: MilestoneInput) {
    if (!canManage(auth.role)) {
      throw new HttpError(403, 'Not allowed to create milestones');
    }
    const project = await findProjectByName(input.project, auth);
    const milestone = await prisma.milestone.create({
      data: {
        milestoneCode: createCode('MS'),
        name: input.name,
        projectId: project.id,
        due: parseDate(input.due),
        status: input.status ?? 'PENDING',
      },
      include: {
        project: { select: { name: true } },
      },
    });
    return milestoneItem(milestone);
  },

  async updateMilestone(
    auth: AuthContext,
    id: string,
    input: Partial<MilestoneInput>,
  ) {
    if (!canManage(auth.role)) {
      throw new HttpError(403, 'Not allowed to update milestones');
    }
    const existingMilestone = await prisma.milestone.findFirst({
      where: {
        id,
        project: projectScope(auth),
      },
      select: { id: true },
    });
    if (!existingMilestone) {
      throw new HttpError(404, 'Milestone not found');
    }
    const project = input.project ? await findProjectByName(input.project, auth) : undefined;
    const milestone = await prisma.milestone.update({
      where: { id },
      data: {
        ...(input.name ? { name: input.name } : {}),
        ...(project ? { projectId: project.id } : {}),
        ...(input.due ? { due: parseDate(input.due) } : {}),
        ...(input.status ? { status: input.status } : {}),
      },
      include: {
        project: { select: { name: true } },
      },
    });
    return milestoneItem(milestone);
  },

  async deleteMilestone(auth: AuthContext, id: string): Promise<void> {
    if (!canManage(auth.role)) {
      throw new HttpError(403, 'Not allowed to delete milestones');
    }
    const existingMilestone = await prisma.milestone.findFirst({
      where: {
        id,
        project: projectScope(auth),
      },
      select: { id: true },
    });
    if (!existingMilestone) {
      throw new HttpError(404, 'Milestone not found');
    }
    await prisma.milestone.delete({ where: { id } });
  },

  async projectDashboard(auth: AuthContext) {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setUTCHours(0, 0, 0, 0);
    weekStart.setUTCDate(weekStart.getUTCDate() - ((weekStart.getUTCDay() + 6) % 7));
    const weekEnd = new Date(weekStart);
    weekEnd.setUTCDate(weekEnd.getUTCDate() + 7);

    const [projects, delayedMilestonesCount, delayedMilestone, tasks, hours] =
      await Promise.all([
      prisma.project.findMany({
        where: projectScope(auth),
        select: {
          name: true,
          customer: { select: { name: true } },
          health: true,
          status: true,
        },
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.milestone.count({
        where: {
          status: 'DELAYED',
          project: projectScope(auth),
        },
      }),
      prisma.milestone.findFirst({
        where: {
          status: 'DELAYED',
          project: projectScope(auth),
        },
        select: { name: true },
        orderBy: { due: 'asc' },
      }),
      prisma.task.findMany({
        where: {
          project: projectScope(auth),
        },
        select: { priority: true, status: true },
      }),
      prisma.timesheet.aggregate({
        where: {
          project: projectScope(auth),
          date: { gte: weekStart, lt: weekEnd },
        },
        _sum: { hours: true },
      }),
      ]);

    const activeProjects = projects.filter(
      (project) => project.status === 'IN_PROGRESS',
    ).length;
    const onHold = projects.filter((project) => project.status === 'ON_HOLD').length;
    const openTasks = tasks.filter((task) => task.status !== 'COMPLETED').length;
    const urgentTasks = tasks.filter(
      (task) => task.status !== 'COMPLETED' && task.priority === 'URGENT',
    ).length;

    return {
      stats: {
        activeProjects,
        onHold,
        delayedMilestones: delayedMilestonesCount,
        delayedMilestoneHint: delayedMilestone?.name ?? 'None delayed',
        hoursThisWeek: Number(hours._sum.hours ?? 0),
        openTasks,
        urgentTasks,
      },
      trends: [
        { label: 'On track', value: projects.filter((p) => p.health === 'On track').length },
        { label: 'At risk', value: projects.filter((p) => p.health === 'At risk').length },
        { label: 'Closed', value: projects.filter((p) => p.health === 'Closed').length },
      ],
      projects: projects.map((project) => ({
        name: project.name,
        customer: project.customer.name,
        health: project.health,
        status: project.status,
      })),
    };
  },
};
