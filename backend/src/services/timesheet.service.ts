import { randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '../prisma/client.js';
import { HttpError } from '../utils/httpError.js';

export interface TimesheetInput {
  project: string;
  date: string;
  login: string;
  logout: string;
}

export interface TimesheetItem {
  id: string;
  _id: string;
  timesheetCode: string;
  employee: string;
  employeeId: string;
  employeeUserId: string;
  project: string;
  projectId: string;
  date: string;
  login: string;
  logout: string;
  hours: number;
  status: string;
  canApprove: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TimesheetApprovalOptions {
  from: string;
  to: string;
  employeeId?: string;
  project?: string;
  status?: 'pending' | 'approved' | 'incomplete' | 'reverted';
  page: number;
  limit: number;
}

export interface TimesheetWeekAction {
  employeeId: string;
  projectId: string;
  from: string;
  to: string;
}

export interface TimesheetApprovalItem {
  id: string;
  employee: string;
  employeeId: string;
  employeeUserId: string;
  employeeCode: string;
  project: string;
  projectId: string;
  projectCode: string;
  weekFrom: string;
  weekTo: string;
  totalHours: number;
  daysSubmitted: number;
  expectedWorkingDays: number;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'INCOMPLETE' | 'REVERTED';
  canApprove: boolean;
  canRevert: boolean;
  timesheetIds: string[];
}

function createCode(prefix: string): string {
  return `${prefix}-${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`;
}

function hoursBetween(login: string, logout: string): number {
  const [loginHour, loginMinute] = login.split(':').map(Number);
  const [logoutHour, logoutMinute] = logout.split(':').map(Number);
  const loginMinutes = (loginHour ?? 0) * 60 + (loginMinute ?? 0);
  const logoutMinutes = (logoutHour ?? 0) * 60 + (logoutMinute ?? 0);
  return Math.round(((logoutMinutes - loginMinutes) / 60) * 100) / 100;
}

function parseDate(date: string): Date {
  const parsed = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) {
    throw new HttpError(400, 'Invalid timesheet date');
  }
  return parsed;
}

function canViewAllTimesheets(role: string): boolean {
  return role === 'ADMIN' || role === 'SUPER_ADMIN';
}

function canApproveTimesheets(role: string): boolean {
  return canViewAllTimesheets(role) || role === 'PROJECT_MANAGER';
}

function approvalStatus(statuses: string[]): TimesheetApprovalItem['status'] {
  if (statuses.length > 0 && statuses.every((status) => status === 'APPROVED')) {
    return 'APPROVED';
  }
  if (statuses.some((status) => status === 'SUBMITTED')) {
    return 'PENDING_APPROVAL';
  }
  if (statuses.some((status) => status === 'REVERTED')) {
    return 'REVERTED';
  }
  return 'INCOMPLETE';
}

function workingDayCount(from: Date, to: Date): number {
  let count = 0;
  for (
    let cursor = new Date(from);
    cursor <= to;
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  ) {
    const day = cursor.getUTCDay();
    if (day !== 0) {
      count += 1;
    }
  }
  return count;
}

function toItem(
  timesheet: Prisma.TimesheetGetPayload<{
    include: {
      employee: {
        include: {
          user: true;
        };
      };
      project: true;
    };
  }>,
  canApprove = false,
): TimesheetItem {
  return {
    id: timesheet.id,
    _id: timesheet.id,
    timesheetCode: timesheet.timesheetCode,
    employee: timesheet.employee.employeeCode,
    employeeId: timesheet.employee.id,
    employeeUserId: timesheet.employee.userId,
    project: timesheet.project.name,
    projectId: timesheet.project.id,
    date: timesheet.date.toISOString().slice(0, 10),
    login: timesheet.login ?? '',
    logout: timesheet.logout ?? '',
    hours: timesheet.hours ? Number(timesheet.hours) : 0,
    status: timesheet.status,
    canApprove,
    createdAt: timesheet.createdAt.toISOString(),
    updatedAt: timesheet.updatedAt.toISOString(),
  };
}

async function ensureTimesheetDependencies(
  userId: string,
  projectName: string,
): Promise<{ employeeId: string; projectId: string }> {
  return prisma.$transaction(async (tx) => {
    const department = await tx.department.upsert({
      where: { code: 'DEFAULT' },
      update: {},
      create: {
        code: 'DEFAULT',
        name: 'Default Department',
        budget: 0,
        headId: userId,
      },
    });

    const customer = await tx.customer.upsert({
      where: { customerCode: `CUS-TIMESHEET-${userId.slice(-12)}` },
      update: {},
      create: {
        customerCode: `CUS-TIMESHEET-${userId.slice(-12)}`,
        name: 'Timesheet Projects',
        industry: 'Internal',
        city: 'N/A',
        ownerId: userId,
        arr: 0,
        status: 'ACTIVE',
      },
    });

    const employee = await tx.employeeProfile.upsert({
      where: { userId },
      update: {},
      create: {
        employeeCode: createCode('EMP'),
        userId,
        departmentId: department.id,
      },
    });

    let project = await tx.project.findFirst({
      where: {
        name: projectName,
        manager: {
          is: {
            role: 'PROJECT_MANAGER',
          },
        },
      },
      select: {
        id: true,
      },
    });

    if (!project) {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { role: true },
      });
      if (user?.role !== 'PROJECT_MANAGER') {
        throw new HttpError(404, 'Project not found');
      }
      project = await tx.project.create({
        data: {
          projectCode: createCode('PRJ'),
          name: projectName,
          customerId: customer.id,
          managerId: userId,
          health: 'ON_TRACK',
          end: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          status: 'ACTIVE',
        },
        select: {
          id: true,
        },
      });
    }

    return {
      employeeId: employee.id,
      projectId: project.id,
    };
  });
}

async function findTimesheetById(id: string, userId?: string) {
  const timesheet = await prisma.timesheet.findFirst({
    where: {
      id,
      ...(userId
        ? {
            employee: {
              userId,
            },
          }
        : {}),
    },
    include: {
      employee: {
        include: {
          user: true,
        },
      },
      project: true,
    },
  });

  if (!timesheet) {
    throw new HttpError(404, 'Timesheet not found');
  }

  return timesheet;
}

export const timesheetService = {
  async list(
    userId: string,
    role: string,
  ): Promise<{ myTimesheets: TimesheetItem[]; total: number }> {
    const timesheets = await prisma.timesheet.findMany({
      where: {
        employee: {
          userId,
        },
      },
      include: {
        employee: {
          include: {
            user: true,
          },
        },
        project: true,
      },
      orderBy: {
        date: 'desc',
      },
    });

    return {
      myTimesheets: timesheets.map((timesheet) =>
        toItem(
          timesheet,
          role === 'ADMIN' || role === 'SUPER_ADMIN' || role === 'PROJECT_MANAGER',
        ),
      ),
      total: timesheets.length,
    };
  },

  async create(userId: string, input: TimesheetInput): Promise<TimesheetItem> {
    const hours = hoursBetween(input.login, input.logout);
    if (hours <= 0) {
      throw new HttpError(400, 'Logout must be after login');
    }

    const dependencies = await ensureTimesheetDependencies(userId, input.project);
    const date = parseDate(input.date);

    const timesheet = await prisma.timesheet.create({
      data: {
        timesheetCode: createCode('TS'),
        employeeId: dependencies.employeeId,
        projectId: dependencies.projectId,
        date,
        login: input.login,
        logout: input.logout,
        hours,
        status: 'DRAFT',
      },
      include: {
        employee: {
          include: {
            user: true,
          },
        },
        project: true,
      },
    });

    return toItem(timesheet);
  },

  async update(
    userId: string,
    id: string,
    input: TimesheetInput,
  ): Promise<TimesheetItem> {
    const existing = await findTimesheetById(id, userId);
    if (
      existing.status !== 'DRAFT' &&
      existing.status !== 'REJECTED' &&
      existing.status !== 'REVERTED'
    ) {
      throw new HttpError(409, 'Only draft, rejected, or reverted timesheets can be edited');
    }

    const hours = hoursBetween(input.login, input.logout);
    if (hours <= 0) {
      throw new HttpError(400, 'Logout must be after login');
    }

    const dependencies = await ensureTimesheetDependencies(userId, input.project);
    const timesheet = await prisma.timesheet.update({
      where: { id },
      data: {
        projectId: dependencies.projectId,
        date: parseDate(input.date),
        login: input.login,
        logout: input.logout,
        hours,
        status: 'DRAFT',
      },
      include: {
        employee: {
          include: {
            user: true,
          },
        },
        project: true,
      },
    });

    return toItem(timesheet);
  },

  async submit(userId: string, id: string): Promise<TimesheetItem> {
    const existing = await findTimesheetById(id, userId);
    if (existing.status !== 'DRAFT' && existing.status !== 'REVERTED') {
      throw new HttpError(409, 'Only draft or reverted timesheets can be submitted');
    }

    const timesheet = await prisma.timesheet.update({
      where: { id },
      data: {
        status: 'SUBMITTED',
      },
      include: {
        employee: {
          include: {
            user: true,
          },
        },
        project: true,
      },
    });

    return toItem(timesheet);
  },

  async approve(id: string): Promise<TimesheetItem> {
    const existing = await findTimesheetById(id);
    if (existing.status !== 'SUBMITTED') {
      throw new HttpError(409, 'Only submitted timesheets can be approved');
    }

    const timesheet = await prisma.timesheet.update({
      where: { id },
      data: {
        status: 'APPROVED',
      },
      include: {
        employee: {
          include: {
            user: true,
          },
        },
        project: true,
      },
    });

    return toItem(timesheet);
  },

  async revert(id: string): Promise<TimesheetItem> {
    const existing = await findTimesheetById(id);
    if (existing.status !== 'APPROVED') {
      throw new HttpError(409, 'Only approved timesheets can be reverted');
    }

    const timesheet = await prisma.timesheet.update({
      where: { id },
      data: {
        status: 'DRAFT',
      },
      include: {
        employee: {
          include: {
            user: true,
          },
        },
        project: true,
      },
    });

    return toItem(timesheet);
  },

  async listApprovals(
    auth: { userId: string; role: string },
    options: TimesheetApprovalOptions,
  ): Promise<{ approvals: TimesheetApprovalItem[]; total: number }> {
    if (!canApproveTimesheets(auth.role)) {
      throw new HttpError(403, 'Not allowed to view timesheet approvals');
    }

    const from = parseDate(options.from);
    const to = parseDate(options.to);
    if (to < from) {
      throw new HttpError(400, 'End date must not precede start date');
    }

    const projectWhere =
      auth.role === 'PROJECT_MANAGER'
        ? {
            managerId: auth.userId,
            ...(options.project ? { name: options.project } : {}),
          }
        : options.project
          ? { name: options.project }
          : undefined;

    const timesheets = await prisma.timesheet.findMany({
      where: {
        date: {
          gte: from,
          lte: to,
        },
        ...(options.employeeId ? { employeeId: options.employeeId } : {}),
        ...(projectWhere ? { project: projectWhere } : {}),
      },
      include: {
        employee: {
          include: {
            user: true,
          },
        },
        project: true,
      },
      orderBy: {
        date: 'asc',
      },
    });

    const groups = new Map<
      string,
      {
        employeeId: string;
        employeeUserId: string;
        employeeCode: string;
        employeeName: string;
        projectId: string;
        projectCode: string;
        projectName: string;
        rows: typeof timesheets;
      }
    >();

    for (const timesheet of timesheets) {
      const key = `${timesheet.employeeId}:${timesheet.projectId}`;
      const existing = groups.get(key);
      if (existing) {
        existing.rows.push(timesheet);
      } else {
        groups.set(key, {
          employeeId: timesheet.employeeId,
          employeeUserId: timesheet.employee.userId,
          employeeCode: timesheet.employee.employeeCode,
          employeeName:
            `${timesheet.employee.user.firstName} ${timesheet.employee.user.lastName}`.trim(),
          projectId: timesheet.projectId,
          projectCode: timesheet.project.projectCode,
          projectName: timesheet.project.name,
          rows: [timesheet],
        });
      }
    }

    const approvals = [...groups.values()].map((group) => {
      const status = approvalStatus(group.rows.map((row) => row.status));
      const totalHours = group.rows.reduce(
        (total, row) => total + Number(row.hours ?? 0),
        0,
      );
      return {
        id: `${group.employeeId}:${group.projectId}:${options.from}:${options.to}`,
        employee: group.employeeName,
        employeeId: group.employeeId,
        employeeUserId: group.employeeUserId,
        employeeCode: group.employeeCode,
        project: group.projectName,
        projectId: group.projectId,
        projectCode: group.projectCode,
        weekFrom: options.from,
        weekTo: options.to,
        totalHours,
        daysSubmitted: group.rows.filter(
          (row) => row.status === 'SUBMITTED' || row.status === 'APPROVED',
        ).length,
        expectedWorkingDays: workingDayCount(from, to),
        status,
        canApprove: status === 'PENDING_APPROVAL',
        canRevert: status === 'APPROVED',
        timesheetIds: group.rows.map((row) => row.id),
      } satisfies TimesheetApprovalItem;
    });

    const filtered =
      options.status === 'pending'
        ? approvals.filter((item) => item.status === 'PENDING_APPROVAL')
        : options.status === 'approved'
          ? approvals.filter((item) => item.status === 'APPROVED')
          : options.status === 'incomplete'
            ? approvals.filter((item) => item.status === 'INCOMPLETE')
            : options.status === 'reverted'
              ? approvals.filter((item) => item.status === 'REVERTED')
              : approvals;
    const skip = (options.page - 1) * options.limit;

    return {
      approvals: filtered.slice(skip, skip + options.limit),
      total: filtered.length,
    };
  },

  async approveWeek(
    auth: { userId: string; role: string },
    action: TimesheetWeekAction,
  ): Promise<void> {
    if (!canApproveTimesheets(auth.role)) {
      throw new HttpError(403, 'Not allowed to approve timesheets');
    }
    const project = await prisma.project.findFirst({
      where: {
        id: action.projectId,
        ...(auth.role === 'PROJECT_MANAGER' ? { managerId: auth.userId } : {}),
      },
      select: { id: true },
    });
    if (!project) {
      throw new HttpError(404, 'Project not found');
    }

    await prisma.timesheet.updateMany({
      where: {
        employeeId: action.employeeId,
        projectId: action.projectId,
        date: {
          gte: parseDate(action.from),
          lte: parseDate(action.to),
        },
        status: 'SUBMITTED',
      },
      data: {
        status: 'APPROVED',
      },
    });
  },

  async revertWeek(
    auth: { userId: string; role: string },
    action: TimesheetWeekAction,
  ): Promise<void> {
    if (!canApproveTimesheets(auth.role)) {
      throw new HttpError(403, 'Not allowed to revert timesheets');
    }
    const project = await prisma.project.findFirst({
      where: {
        id: action.projectId,
        ...(auth.role === 'PROJECT_MANAGER' ? { managerId: auth.userId } : {}),
      },
      select: { id: true },
    });
    if (!project) {
      throw new HttpError(404, 'Project not found');
    }

    await prisma.timesheet.updateMany({
      where: {
        employeeId: action.employeeId,
        projectId: action.projectId,
        date: {
          gte: parseDate(action.from),
          lte: parseDate(action.to),
        },
        status: 'APPROVED',
      },
      data: {
        status: 'REVERTED',
      },
    });
  },

  async delete(userId: string, id: string): Promise<void> {
    const existing = await findTimesheetById(id, userId);
    if (existing.status !== 'DRAFT') {
      throw new HttpError(409, 'Only draft timesheets can be deleted');
    }

    await prisma.timesheet.delete({
      where: { id },
    });
  },

  async projectOptions(auth: { userId: string; role: string }): Promise<string[]> {
    const projects = await prisma.project.findMany({
      where:
        auth.role === 'PROJECT_MANAGER'
          ? {
              managerId: auth.userId,
            }
          : {},
      select: {
        name: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return projects.map((project) => project.name);
  },
};
