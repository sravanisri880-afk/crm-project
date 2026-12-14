import { randomUUID } from 'node:crypto';
import { hash } from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { prisma } from '../prisma/client.js';
import { HttpError } from '../utils/httpError.js';
import { emailService } from './email.service.js';

interface TaskAssignmentInput {
  task: string;
  assignee: string;
  role: string;
  allocated: number;
  week?: string;
}

interface TicketInput {
  subject: string;
  project: string;
  description: string;
  priority: string;
  status?: string;
  assignedTo?: string;
}

interface TicketAssignmentInput {
  ticket: string;
  employee: string;
  description: string;
  status?: string;
}

interface MyLeaveInput {
  type: string;
  from: string;
  to: string;
}

interface EmployeeInput {
  name: string;
  designation: string;
  email: string;
  phone: string;
  role?: string;
  status?: string;
}

interface LeaveInput {
  employee: string;
  type: string;
  from: string;
  to: string;
  status?: string;
}

function code(prefix: string): string {
  return `${prefix}-${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`;
}

function fullName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`.trim();
}

function canViewAllTickets(role: string): boolean {
  return (
    role === 'ADMIN' ||
    role === 'SUPER_ADMIN' ||
    role === 'PROJECT_MANAGER' ||
    role === 'SUPPORT_AGENT'
  );
}

function canManageTickets(role: string): boolean {
  return canViewAllTickets(role);
}

async function sendTicketEmailSafely(
  send: () => Promise<void>,
): Promise<void> {
  try {
    await send();
  } catch (error) {
    console.error('Ticket email failed', error);
  }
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

function canManageLeave(role: string): boolean {
  return role === 'HR_MANAGER' || role === 'ADMIN' || role === 'SUPER_ADMIN';
}

function canManageEmployees(role: string): boolean {
  return role === 'HR_MANAGER' || role === 'ADMIN' || role === 'SUPER_ADMIN';
}

function leaveItem(request: {
  id: string;
  code: string;
  employeeId: string;
  employee: {
    employeeCode: string;
    user: {
      firstName: string;
      lastName: string;
    };
  };
  type: string;
  from: Date;
  to: Date;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: request.id,
    _id: request.id,
    code: request.code,
    employee: fullName(
      request.employee.user.firstName,
      request.employee.user.lastName,
    ),
    employeeId: request.employeeId,
    employeeCode: request.employee.employeeCode,
    type: request.type,
    leaveType: request.type,
    from: request.from.toISOString().slice(0, 10),
    to: request.to.toISOString().slice(0, 10),
    status: request.status,
    createdAt: request.createdAt.toISOString(),
    updatedAt: request.updatedAt.toISOString(),
  };
}

async function findUserByName(name: string) {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
    },
  });
  const user = users.find((item) => fullName(item.firstName, item.lastName) === name);
  if (!user) {
    throw new HttpError(404, `User "${name}" not found`);
  }
  return user;
}

async function findEmployeeByName(name: string) {
  const employees = await prisma.employeeProfile.findMany({
    include: { user: true },
  });
  const employee = employees.find(
    (item) => fullName(item.user.firstName, item.user.lastName) === name,
  );
  if (!employee) {
    throw new HttpError(404, `Employee "${name}" not found`);
  }
  return employee;
}

async function ensureEmployeeProfile(userId: string) {
  return prisma.$transaction(async (tx) => {
    const department = await tx.department.upsert({
      where: { code: 'DEFAULT' },
      update: {},
      create: {
        code: 'DEFAULT',
        name: 'Default Department',
        budget: 0,
      },
    });
    return tx.employeeProfile.upsert({
      where: { userId },
      update: {},
      create: {
        employeeCode: code('EMP'),
        userId,
        departmentId: department.id,
      },
      include: { user: true },
    });
  });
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

async function actorDetails(userId: string): Promise<{
  name: string;
  email: string;
}> {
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

export const workflowService = {
  async listUsers() {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        userCode: true,
        firstName: true,
        lastName: true,
        designation: true,
        email: true,
        phone: true,
        role: true,
        status: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
      },

      orderBy: {
        firstName: 'asc',
      },
    });

    return {
      users: users.map((user) => ({
        id: user.id,
        _id: user.id,
        userCode: user.userCode,
        name: fullName(user.firstName, user.lastName),
        firstName: user.firstName,
        lastName: user.lastName,
        designation: user.designation,
        email: user.email,
        phone: user.phone,
        role: user.role,
        roleName: user.role,
        status: user.status,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      })),
      total: users.length,
      page: 1,
      limit: users.length,
      stats: {
        activeUsers: users.filter((user) => user.status === 'ACTIVE').length,
      },
    };
  },

  async listTaskAssignmentAssigneeOptions() {
    const users = await prisma.user.findMany({
      where: { status: 'ACTIVE' },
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

  async listActiveUserOptions() {
    const users = await prisma.user.findMany({
      where: { status: 'ACTIVE' },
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

  async listSalesOwnerOptions() {
    const users = await prisma.user.findMany({
      where: {
        status: 'ACTIVE',
        role: { in: ['SALES_MANAGER', 'SALES_EXECUTIVE'] },
      },
      select: {
        firstName: true,
        lastName: true,
      },
      orderBy: { firstName: 'asc' },
    });
    return users.map((user) => fullName(user.firstName, user.lastName));
  },

  async listTaskAssignments() {
    const assignments = await prisma.taskAssignment.findMany({
      include: {
        task: true,
        assignee: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      taskAssignments: assignments.map((assignment) => ({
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
      })),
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

  async createTaskAssignment(userId: string, input: TaskAssignmentInput) {
    const task = await prisma.task.findFirst({
      where: { title: input.task },
      select: { id: true, title: true, taskCode: true },
    });
    if (!task) {
      throw new HttpError(404, `Task "${input.task}" not found`);
    }

    const assignee = await findUserByName(input.assignee);
    const assignedBy = await actorDetails(userId);
    const assignment = await prisma.taskAssignment.create({
      data: {
        assignmentCode: code('TA'),
        taskId: task.id,
        assigneeId: assignee.id,
        role: input.role,
        allocated: input.allocated,
        weekStart: parseDate(input.week ?? currentWeekMonday()),
      },
    });

    await sendTicketEmailSafely(() =>
      emailService.sendTaskAssigned(
        assignee.email,
        input.assignee,
        task.title,
        assignedBy.name,
      ),
    );
    await sendTicketEmailSafely(() =>
      emailService.sendTaskAssignmentConfirmation(
        assignedBy.email,
        assignedBy.name,
        input.assignee,
        task.title,
      ),
    );

    return {
      id: assignment.id,
      _id: assignment.id,
      assignmentCode: assignment.assignmentCode,
      task: task.title,
      taskId: task.id,
      taskCode: task.taskCode,
      assignee: input.assignee,
      assigneeId: assignee.id,
      role: assignment.role,
      allocated: String(assignment.allocated),
      week: assignment.weekStart.toISOString().slice(0, 10),
      weekStart: assignment.weekStart.toISOString(),
      createdAt: assignment.createdAt.toISOString(),
      updatedAt: assignment.updatedAt.toISOString(),
    };
  },

  async listTickets(auth: { userId: string; role: string }) {
    const tickets = await prisma.ticket.findMany({
      where: canViewAllTickets(auth.role)
        ? {}
        : {
            OR: [
              { createdById: auth.userId },
              { assignedTo: { userId: auth.userId } },
            ],
          },

      include: {
        project: true,
        assignedTo: { include: { user: true } },
        agent: true,
        createdBy: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      tickets: tickets.map((ticket) => ({
        id: ticket.id,
        _id: ticket.id,
        ticketNumber: ticket.ticketNumber,
        subject: ticket.subject,
        description: ticket.description,
        employee: ticket.assignedTo
          ? fullName(ticket.assignedTo.user.firstName, ticket.assignedTo.user.lastName)
          : '',
        employeeId: ticket.assignedToId ?? '',
        assignedTo: ticket.assignedTo
          ? fullName(ticket.assignedTo.user.firstName, ticket.assignedTo.user.lastName)
          : '',
        assignedToId: ticket.assignedToId ?? '',
        project: ticket.project.name,
        projectId: ticket.projectId,
        priority: ticket.priority,
        agent: ticket.agent
          ? fullName(ticket.agent.firstName, ticket.agent.lastName)
          : '',
        agentId: ticket.agentId ?? '',
        createdBy: fullName(ticket.createdBy.firstName, ticket.createdBy.lastName),
        createdById: ticket.createdById,
        sla: '',
        status: ticket.status,
        createdAt: ticket.createdAt.toISOString(),
        updatedAt: ticket.updatedAt.toISOString(),
      })),
      total: tickets.length,
      page: 1,
      limit: tickets.length,
      stats: {
        open: tickets.filter((ticket) => ticket.status === 'OPEN').length,
        slaRisk: 0,
      },
    };
  },

  async ticketStats(auth: { userId: string; role: string }) {
    const result = await this.listTickets(auth);
    return result.stats;
  },

  async ticketEmployeeOptions() {
    const employees = await prisma.employeeProfile.findMany({
      include: { user: true },
      orderBy: { employeeCode: 'asc' },
    });
    return employees.map((employee) =>
      fullName(employee.user.firstName, employee.user.lastName),
    );
  },

  async ticketProjectOptions() {
    const projects = await prisma.project.findMany({
      select: { name: true },
      orderBy: { name: 'asc' },
    });
    return projects.map((project) => project.name);
  },

  async createTicket(
    auth: { userId: string; role: string },
    input: TicketInput,
  ) {
    const project = await prisma.project.findFirst({
      where: { name: input.project },
      select: { id: true, name: true },
    });
    if (!project) {
      throw new HttpError(404, `Project "${input.project}" not found`);
    }

    const creator = await prisma.user.findUnique({
      where: { id: auth.userId },
      select: { firstName: true, lastName: true, email: true },
    });
    if (!creator) {
      throw new HttpError(401, 'Authenticated user not found');
    }

    const employees = await prisma.employeeProfile.findMany({
      include: { user: true },
    });
    const assignedEmployee = input.assignedTo
      ? employees.find(
          (employee) =>
            fullName(employee.user.firstName, employee.user.lastName) ===
            input.assignedTo,
        )
      : undefined;
    if (input.assignedTo && !assignedEmployee) {
      throw new HttpError(404, `Employee "${input.assignedTo}" not found`);
    }

    const ticket = await prisma.$transaction(async (tx) => {
      const created = await tx.ticket.create({
        data: {
          ticketNumber: code('TKT'),
          subject: input.subject,
          description: input.description,
          projectId: project.id,
          assignedToId: assignedEmployee?.id,
          createdById: auth.userId,
          priority: input.priority,
          status: input.status ?? 'OPEN',
        },
      });

      if (assignedEmployee) {
        await tx.ticketAssignment.create({
          data: {
            assignmentCode: code('TKA'),
            ticketId: created.id,
            employeeId: assignedEmployee.id,
            agentId: auth.userId,
            description: input.description,
            assignedById: auth.userId,
            assignedDate: new Date(),
          },
        });
      }
      return created;
    });

    if (assignedEmployee) {
      await sendTicketEmailSafely(() =>
        emailService.sendTicketAssignmentConfirmation(
          creator.email,
          creator.firstName,
          fullName(
            assignedEmployee.user.firstName,
            assignedEmployee.user.lastName,
          ),
          ticket.subject,
          ticket.ticketNumber,
        ),
      );
      await sendTicketEmailSafely(() =>
        emailService.sendTicketAssigned(
          assignedEmployee.user.email,
          fullName(
            assignedEmployee.user.firstName,
            assignedEmployee.user.lastName,
          ),
          ticket.subject,
          ticket.ticketNumber,
          fullName(creator.firstName, creator.lastName),
        ),
      );
    } else {
      await sendTicketEmailSafely(() =>
        emailService.sendTicketCreated(
          creator.email,
          creator.firstName,
          ticket.subject,
          ticket.ticketNumber,
        ),
      );
    }

    return {
      id: ticket.id,
      _id: ticket.id,
      ticketNumber: ticket.ticketNumber,
      subject: ticket.subject,
      description: ticket.description,
      employee: assignedEmployee
        ? fullName(
            assignedEmployee.user.firstName,
            assignedEmployee.user.lastName,
          )
        : '',
      employeeId: assignedEmployee?.id ?? '',
      assignedTo: assignedEmployee
        ? fullName(
            assignedEmployee.user.firstName,
            assignedEmployee.user.lastName,
          )
        : '',
      assignedToId: assignedEmployee?.id ?? '',
      project: project.name,
      projectId: project.id,
      priority: ticket.priority,
      agent: '',
      agentId: '',
      createdBy: fullName(creator.firstName, creator.lastName),
      createdById: auth.userId,
      sla: '',
      status: ticket.status,
      createdAt: ticket.createdAt.toISOString(),
      updatedAt: ticket.updatedAt.toISOString(),
    };
  },

  async deleteTicket(
    auth: { userId: string; role: string },
    id: string,
  ): Promise<void> {
    const ticket = await prisma.ticket.findUnique({
      where: { id },
      select: {
        createdById: true,
      },
    });
    if (!ticket) {
      throw new HttpError(404, 'Ticket not found');
    }
    if (
      !canManageTickets(auth.role) &&
      ticket.createdById !== auth.userId
    ) {
      throw new HttpError(403, 'Not allowed to delete this ticket');
    }

    await prisma.$transaction(async (tx) => {
      await tx.ticketAssignment.deleteMany({ where: { ticketId: id } });
      await tx.slaPolicy.deleteMany({ where: { ticketId: id } });
      await tx.ticket.delete({ where: { id } });
    });
  },

  async updateTicket(
    auth: { userId: string; role: string },
    id: string,
    input: Partial<TicketInput>,
  ) {
    const ticket = await prisma.ticket.findUnique({
      where: { id },
      include: {
        assignedTo: { include: { user: true } },
        project: true,
      },
    });
    if (!ticket) {
      throw new HttpError(404, 'Ticket not found');
    }

    const canManage = canManageTickets(auth.role);
    const isAssignedEmployee = ticket.assignedTo?.userId === auth.userId;
    const isCreator = ticket.createdById === auth.userId;
    if (!canManage && !isAssignedEmployee && !isCreator) {
      throw new HttpError(403, 'Not allowed to update this ticket');
    }

    if (
      !canManage &&
      (input.subject !== undefined ||
        input.project !== undefined ||
        input.description !== undefined ||
        input.priority !== undefined ||
        input.assignedTo !== undefined)
    ) {
      throw new HttpError(
        403,
        'Assigned employees can only change ticket status',
      );
    }

    let projectId: string | undefined;
    if (input.project) {
      const project = await prisma.project.findFirst({
        where: { name: input.project },
        select: { id: true },
      });
      if (!project) {
        throw new HttpError(404, `Project "${input.project}" not found`);
      }
      projectId = project.id;
    }

    let assignedToId: string | undefined;
    if (input.assignedTo) {
      const employees = await prisma.employeeProfile.findMany({
        include: { user: true },
      });
      const employee = employees.find(
        (item) =>
          fullName(item.user.firstName, item.user.lastName) ===
          input.assignedTo,
      );
      if (!employee) {
        throw new HttpError(404, `Employee "${input.assignedTo}" not found`);
      }
      assignedToId = employee.id;
    }

    const updated = await prisma.ticket.update({
      where: { id },
      data: {
        subject: input.subject,
        projectId,
        description: input.description,
        priority: input.priority,
        assignedToId,
        status: input.status,
      },
      include: {
        project: true,
        assignedTo: { include: { user: true } },
        agent: true,
        createdBy: true,
      },
    });

    if (input.status && input.status !== ticket.status) {
      const updatedBy = await actorDetails(auth.userId);
      const recipients = [
        updated.assignedTo?.user,
        updated.createdBy,
      ].filter((recipient) => Boolean(recipient));
      const uniqueRecipients = recipients.filter(
        (recipient, index) =>
          recipients.findIndex(
            (item) => item?.email === recipient?.email,
          ) === index,
      );
      await Promise.all(
        uniqueRecipients.map((recipient) =>
          sendTicketEmailSafely(() =>
            emailService.sendTicketStatusUpdated(
              recipient!.email,
              recipient!.firstName,
              updated.subject,
              updated.ticketNumber,
              ticket.status,
              updated.status,
              updatedBy.name,
            ),
          ),
        ),
      );
    }

    return {
      id: updated.id,
      _id: updated.id,
      ticketNumber: updated.ticketNumber,
      subject: updated.subject,
      description: updated.description,
      employee: updated.assignedTo
        ? fullName(
            updated.assignedTo.user.firstName,
            updated.assignedTo.user.lastName,
          )
        : '',
      employeeId: updated.assignedToId ?? '',
      assignedTo: updated.assignedTo
        ? fullName(
            updated.assignedTo.user.firstName,
            updated.assignedTo.user.lastName,
          )
        : '',
      assignedToId: updated.assignedToId ?? '',
      project: updated.project.name,
      projectId: updated.projectId,
      priority: updated.priority,
      agent: updated.agent
        ? fullName(updated.agent.firstName, updated.agent.lastName)
        : '',
      agentId: updated.agentId ?? '',
      createdBy: fullName(
        updated.createdBy.firstName,
        updated.createdBy.lastName,
      ),
      createdById: updated.createdById,
      sla: '',
      status: updated.status,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  },

  async listTicketAssignments(auth: { userId: string; role: string }) {
    const assignments = await prisma.ticketAssignment.findMany({
      where: canViewAllTickets(auth.role)
        ? {}
        : {
            employee: {
              userId: auth.userId,
            },

          },
      include: {
        ticket: true,
        employee: { include: { user: true } },
        agent: true,
        assignedBy: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return {
      ticketAssignments: assignments.map((assignment) => ({
        id: assignment.id,
        _id: assignment.id,
        assignmentCode: assignment.assignmentCode,
        ticket: assignment.ticket.subject,
        ticketId: assignment.ticketId,
        employee: fullName(
          assignment.employee.user.firstName,
          assignment.employee.user.lastName,
        ),
        employeeId: assignment.employeeId,
        assignedTo: fullName(
          assignment.employee.user.firstName,
          assignment.employee.user.lastName,
        ),
        agent: fullName(assignment.agent.firstName, assignment.agent.lastName),
        agentId: assignment.agentId,
        description: assignment.description,
        queue: '',
        since: assignment.assignedDate.toISOString(),
        assignedDate: assignment.assignedDate.toISOString(),
        createdBy: fullName(
          assignment.assignedBy.firstName,
          assignment.assignedBy.lastName,
        ),
        createdById: assignment.assignedById,
        assignedBy: fullName(
          assignment.assignedBy.firstName,
          assignment.assignedBy.lastName,
        ),
        assignedById: assignment.assignedById,
        status: assignment.ticket.status,
        createdAt: assignment.createdAt.toISOString(),
        updatedAt: assignment.updatedAt.toISOString(),
      })),
      total: assignments.length,
      page: 1,
      limit: assignments.length,
      stats: { assigned: assignments.length },
    };
  },

  async ticketAssignmentStats(auth: { userId: string; role: string }) {
    const result = await this.listTicketAssignments(auth);
    return result.stats;
  },

  async createTicketAssignment(
    auth: { userId: string; role: string },
    input: TicketAssignmentInput,
  ) {
    if (!canManageTickets(auth.role)) {
      throw new HttpError(403, 'Not allowed to assign tickets');
    }
    const ticket = await prisma.ticket.findFirst({
      where: { subject: input.ticket },
      select: { id: true, subject: true, ticketNumber: true },
    });
    if (!ticket) {
      throw new HttpError(404, `Ticket "${input.ticket}" not found`);
    }

    const employees = await prisma.employeeProfile.findMany({
      include: { user: true },
    });
    const employee = employees.find(
      (item) =>
        fullName(item.user.firstName, item.user.lastName) === input.employee,
    );
    if (!employee) {
      throw new HttpError(404, `Employee "${input.employee}" not found`);
    }

    const assignedBy = await actorDetails(auth.userId);
    const assignment = await prisma.$transaction(async (tx) => {
      await tx.ticket.update({
        where: { id: ticket.id },
        data: { assignedToId: employee.id },
      });
      return tx.ticketAssignment.create({
        data: {
          assignmentCode: code('TKA'),
          ticketId: ticket.id,
          employeeId: employee.id,
          agentId: auth.userId,
          description: input.description,
          assignedById: auth.userId,
          assignedDate: new Date(),
        },
      });
    });

    const assigneeName = fullName(
      employee.user.firstName,
      employee.user.lastName,
    );
    await sendTicketEmailSafely(() =>
      emailService.sendTicketAssigned(
        employee.user.email,
        assigneeName,
        ticket.subject,
        ticket.ticketNumber,
        assignedBy.name,
      ),
    );
    await sendTicketEmailSafely(() =>
      emailService.sendTicketAssignmentConfirmation(
        assignedBy.email,
        assignedBy.name,
        assigneeName,
        ticket.subject,
        ticket.ticketNumber,
      ),
    );

    return {
      id: assignment.id,
      _id: assignment.id,
      assignmentCode: assignment.assignmentCode,
      ticket: ticket.subject,
      ticketId: ticket.id,
      employee: fullName(employee.user.firstName, employee.user.lastName),
      employeeId: employee.id,
      assignedTo: fullName(employee.user.firstName, employee.user.lastName),
      agent: assignedBy.name,
      agentId: auth.userId,
      description: assignment.description,
      queue: '',
      since: assignment.assignedDate.toISOString(),
      assignedDate: assignment.assignedDate.toISOString(),
      createdBy: assignedBy.name,
      createdById: auth.userId,
      assignedBy: assignedBy.name,
      assignedById: auth.userId,
      createdAt: assignment.createdAt.toISOString(),
      updatedAt: assignment.updatedAt.toISOString(),
    };
  },

  async deleteTicketAssignment(
    auth: { userId: string; role: string },
    id: string,
  ): Promise<void> {
    if (!canManageTickets(auth.role)) {
      throw new HttpError(403, 'Not allowed to delete ticket assignments');
    }
    const assignment = await prisma.ticketAssignment.findUnique({
      where: { id },
      select: {
        ticketId: true,
        employeeId: true,
      },
    });
    if (!assignment) {
      throw new HttpError(404, 'Ticket assignment not found');
    }

    await prisma.$transaction(async (tx) => {
      await tx.ticketAssignment.delete({ where: { id } });
      await tx.ticket.updateMany({
        where: {
          id: assignment.ticketId,
          assignedToId: assignment.employeeId,
        },
        data: { assignedToId: null },
      });
    });
  },

  async updateTicketAssignment(
    auth: { userId: string; role: string },
    id: string,
    input: Partial<TicketAssignmentInput>,
  ) {
    const existing = await prisma.ticketAssignment.findUnique({
      where: { id },
      select: {
        ticketId: true,
        assignedById: true,
        ticket: { select: { status: true } },
      },
    });
    if (!existing) {
      throw new HttpError(404, 'Ticket assignment not found');
    }

    if (
      !canManageTickets(auth.role) &&
      existing.assignedById !== auth.userId
    ) {
      throw new HttpError(403, 'Not allowed to update ticket assignments');
    }

    const ticket = input.ticket
      ? await prisma.ticket.findFirst({
          where: { subject: input.ticket },
          select: { id: true },
        })
      : undefined;
    if (input.ticket && !ticket) {
      throw new HttpError(404, `Ticket "${input.ticket}" not found`);
    }

    const employees = input.employee
      ? await prisma.employeeProfile.findMany({ include: { user: true } })
      : [];
    const employee = input.employee
      ? employees.find(
          (item) =>
            fullName(item.user.firstName, item.user.lastName) ===
            input.employee,
        )
      : undefined;
    if (input.employee && !employee) {
      throw new HttpError(404, `Employee "${input.employee}" not found`);
    }

    const assignment = await prisma.$transaction(async (tx) => {
      if (input.status) {
        await tx.ticket.update({
          where: { id: existing.ticketId },
          data: { status: input.status },
        });
      }
      const updated = await tx.ticketAssignment.update({
        where: { id },
        data: {
          ticketId: ticket?.id,
          employeeId: employee?.id,
          description: input.description,
        },
        include: {
          ticket: true,
          employee: { include: { user: true } },
          agent: true,
          assignedBy: true,
        },
      });
      if (employee) {
        await tx.ticket.update({
          where: { id: updated.ticketId },
          data: { assignedToId: employee.id },
        });
      }
      return updated;
    });

    return {
      id: assignment.id,
      _id: assignment.id,
      assignmentCode: assignment.assignmentCode,
      ticket: assignment.ticket.subject,
      ticketId: assignment.ticketId,
      employee: fullName(
        assignment.employee.user.firstName,
        assignment.employee.user.lastName,
      ),
      employeeId: assignment.employeeId,
      assignedTo: fullName(
        assignment.employee.user.firstName,
        assignment.employee.user.lastName,
      ),
      agent: fullName(assignment.agent.firstName, assignment.agent.lastName),
      agentId: assignment.agentId,
      description: assignment.description,
      status: input.status ?? existing.ticket.status,
      queue: '',
      since: assignment.assignedDate.toISOString(),
      assignedDate: assignment.assignedDate.toISOString(),
      createdBy: fullName(
        assignment.assignedBy.firstName,
        assignment.assignedBy.lastName,
      ),
      createdById: assignment.assignedById,
      assignedBy: fullName(
        assignment.assignedBy.firstName,
        assignment.assignedBy.lastName,
      ),
      assignedById: assignment.assignedById,
      createdAt: assignment.createdAt.toISOString(),
      updatedAt: assignment.updatedAt.toISOString(),
    };
  },

  async listMyLeave(
    auth: { userId: string; role: string },
    statusGroup?: 'pending' | 'approved',
  ) {
    const canManage = canManageLeave(auth.role);
    const requests = await prisma.leaveRequest.findMany({
      where: {
        ...(canManage ? {} : { employee: { userId: auth.userId } }),
        ...(statusGroup === 'pending'
          ? { status: 'PENDING' }
          : statusGroup === 'approved'
            ? { status: 'APPROVED' }
            : {}),
      },
      include: { employee: { include: { user: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return {
      myLeaveRequests: requests.map((request) => ({
        id: request.id,
        _id: request.id,
        code: request.code,
        employee: fullName(
          request.employee.user.firstName,
          request.employee.user.lastName,
        ),
        employeeId: request.employeeId,
        employeeUserId: request.employee.userId,
        type: request.type,
        leaveType: request.type,
        from: request.from.toISOString().slice(0, 10),
        to: request.to.toISOString().slice(0, 10),
        status: request.status,
        canApprove: canManage,
        createdAt: request.createdAt.toISOString(),
        updatedAt: request.updatedAt.toISOString(),
      })),
      total: requests.length,
      page: 1,
      limit: requests.length,
      stats: {
        pending: requests.filter((request) => request.status === 'PENDING').length,
      },
    };
  },

  async myLeaveStats(auth: { userId: string; role: string }) {
    const canManage = canManageLeave(auth.role);
    const pending = await prisma.leaveRequest.count({
      where: {
        status: 'PENDING',
        ...(canManage ? {} : { employee: { userId: auth.userId } }),
      },
    });
    return { pending };
  },

  async createMyLeave(userId: string, input: MyLeaveInput) {
    const profile = await ensureEmployeeProfile(userId);

    const from = parseDate(input.from);
    const to = parseDate(input.to);
    if (to < from) {
      throw new HttpError(400, 'Leave end date must not precede start date');
    }

    const request = await prisma.leaveRequest.create({
      data: {
        code: code('LV'),
        employeeId: profile.id,
        type: input.type,
        from,
        to,
        status: 'PENDING',
      },
    });

    const employeeName = fullName(profile.user.firstName, profile.user.lastName);
    const managers = await prisma.user.findMany({
      where: {
        role: { in: ['ADMIN', 'SUPER_ADMIN', 'PROJECT_MANAGER', 'HR_MANAGER'] },
      },
      select: { firstName: true, lastName: true, email: true },
    });

    await emailService.sendLeaveRequest(
      profile.user.email,
      profile.user.firstName,
      employeeName,
      input.type,
      input.from,
      input.to,
    );
    await Promise.all(
      managers.map((manager) =>
        emailService.sendLeaveRequest(
          manager.email,
          manager.firstName,
          employeeName,
          input.type,
          input.from,
          input.to,
        ),
      ),
    );

    return {
      id: request.id,
      _id: request.id,
      code: request.code,
      employee: employeeName,
      employeeId: profile.id,
      employeeUserId: userId,
      type: request.type,
      leaveType: request.type,
      from: request.from.toISOString().slice(0, 10),
      to: request.to.toISOString().slice(0, 10),
      status: request.status,
      canApprove: false,
      createdAt: request.createdAt.toISOString(),
      updatedAt: request.updatedAt.toISOString(),
    };
  },

  async updateMyLeave(
    auth: { userId: string; role: string },
    id: string,
    input: MyLeaveInput,
  ) {
    const existing = await prisma.leaveRequest.findFirst({
      where: {
        id,
        status: 'PENDING',
        employee: { userId: auth.userId },
      },
      include: { employee: { include: { user: true } } },
    });
    if (!existing) {
      throw new HttpError(404, 'Pending leave request not found');
    }
    const from = parseDate(input.from);
    const to = parseDate(input.to);
    if (to < from) {
      throw new HttpError(400, 'Leave end date must not precede start date');
    }
    const request = await prisma.leaveRequest.update({
      where: { id },
      data: { type: input.type, from, to },
      include: { employee: { include: { user: true } } },
    });
    await sendTicketEmailSafely(() =>
      emailService.sendLeaveStatus(
        request.employee.user.email,
        request.employee.user.firstName,
        request.type,
        request.from.toISOString().slice(0, 10),
        request.to.toISOString().slice(0, 10),
        'APPROVED',
      ),
    );
    return {
      ...leaveItem(request),
      employeeUserId: auth.userId,
      canApprove: false,
    };
  },

  async deleteMyLeave(
    auth: { userId: string; role: string },
    id: string,
  ): Promise<void> {
    const existing = await prisma.leaveRequest.findFirst({
      where: {
        id,
        status: 'PENDING',
        employee: { userId: auth.userId },
      },
      select: { id: true },
    });
    if (!existing) {
      throw new HttpError(404, 'Pending leave request not found');
    }
    await prisma.leaveRequest.delete({ where: { id } });
  },

  async approveMyLeave(
    auth: { userId: string; role: string },
    id: string,
  ) {
    if (!canManageLeave(auth.role)) {
      throw new HttpError(403, 'Not allowed to approve leave requests');
    }
    const existing = await prisma.leaveRequest.findUnique({
      where: { id },
      include: { employee: { include: { user: true } } },
    });
    if (!existing || existing.status !== 'PENDING') {
      throw new HttpError(409, 'Only pending leave requests can be approved');
    }
    const request = await prisma.leaveRequest.update({
      where: { id },
      data: { status: 'APPROVED' },
      include: { employee: { include: { user: true } } },
    });
    return {
      ...leaveItem(request),
      employeeUserId: request.employee.userId,
      canApprove: true,
    };
  },

  async revertMyLeave(
    auth: { userId: string; role: string },
    id: string,
  ): Promise<void> {
    if (!canManageLeave(auth.role)) {
      throw new HttpError(403, 'Not allowed to revert leave requests');
    }
    const existing = await prisma.leaveRequest.findUnique({
      where: { id },
      include: { employee: { include: { user: true } } },
    });
    if (!existing || existing.status !== 'APPROVED') {
      throw new HttpError(409, 'Only approved leave requests can be reverted');
    }
    const request = await prisma.leaveRequest.update({
      where: { id },
      data: { status: 'PENDING' },
      include: { employee: { include: { user: true } } },
    });
    await sendTicketEmailSafely(() =>
      emailService.sendLeaveStatus(
        request.employee.user.email,
        request.employee.user.firstName,
        request.type,
        request.from.toISOString().slice(0, 10),
        request.to.toISOString().slice(0, 10),
        'PENDING',
      ),
    );
  },

  async listLeave(auth: { role: string }) {
    if (!canManageLeave(auth.role)) {
      throw new HttpError(403, 'Not allowed to view leave requests');
    }
    const requests = await prisma.leaveRequest.findMany({
      include: {
        employee: {
          include: {
            user: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    return {
      leaveRequests: requests.map(leaveItem),
      total: requests.length,
      page: 1,
      limit: requests.length,
      stats: {
        pending: requests.filter((request) => request.status === 'PENDING').length,
      },
    };
  },

  async leaveStats(auth: { role: string }) {
    if (!canManageLeave(auth.role)) {
      throw new HttpError(403, 'Not allowed to view leave requests');
    }
    const pending = await prisma.leaveRequest.count({
      where: { status: 'PENDING' },
    });
    return { pending };
  },

  async listEmployees(auth: { role: string }) {
    if (
      auth.role !== 'ADMIN' &&
      auth.role !== 'SUPER_ADMIN' &&
      auth.role !== 'HR_MANAGER' &&
      auth.role !== 'PROJECT_MANAGER'
    ) {
      throw new HttpError(403, 'Not allowed to view employees');
    }

    const profiles = await prisma.employeeProfile.findMany({
      include: {
        user: true,
        department: true,
      },

      orderBy: {
        employeeCode: 'asc',
      },
    });

    const employees = profiles.map((profile) => ({
      id: profile.id,
      _id: profile.id,
      employeeCode: profile.employeeCode,
      name: fullName(profile.user.firstName, profile.user.lastName),
      firstName: profile.user.firstName,
      lastName: profile.user.lastName,
      email: profile.user.email,
      phone: profile.user.phone,
      designation: profile.user.designation,
      department: profile.department.name,
      role: profile.user.role,
      roleName: profile.user.role,
      status: profile.user.status,
      createdAt: profile.createdAt.toISOString(),
      updatedAt: profile.updatedAt.toISOString(),
    }));

    return {
      employees,
      total: employees.length,
      page: 1,
      limit: employees.length,
      stats: {
        totalEmployees: employees.length,
        engineering: employees.filter(
          (employee) => employee.department === 'Engineering',
        ).length,
        active: employees.filter((employee) => employee.status === 'ACTIVE').length,
      },
    };
  },

  async createEmployee(auth: { role: string }, input: EmployeeInput) {
    if (!canManageEmployees(auth.role)) {
      throw new HttpError(403, 'Not allowed to create employees');
    }

    const nameParts = input.name.trim().split(/\s+/);
    const firstName = nameParts[0] ?? '';
    const lastName = nameParts.slice(1).join(' ') || firstName;
    const normalizedEmail = input.email.trim().toLowerCase();
    const temporaryPassword = `${firstName}123`;
    const passwordHash = await hash(temporaryPassword, 12);

    let employee;
    try {
      employee = await prisma.$transaction(async (tx) => {
        const department = await tx.department.upsert({
          where: { code: 'DEFAULT' },
          update: {},
          create: {
            code: 'DEFAULT',
            name: 'Default Department',
            budget: 0,
          },
        });

        const user = await tx.user.create({
          data: {
            userCode: code('USR'),
            firstName,
            lastName,
            email: normalizedEmail,
            phone: input.phone,
            designation: input.designation,
            role: 'EMPLOYEE',
            status: input.status ?? 'ACTIVE',
            passwordHash,
          },
        });

        return tx.employeeProfile.create({
          data: {
            employeeCode: code('EMP'),
            userId: user.id,
            departmentId: department.id,
          },
          include: {
            user: true,
            department: true,
          },
        });
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new HttpError(409, 'Email already registered');
      }
      throw error;
    }

    let emailSent = false;
    try {
      await emailService.sendEmployeeCredentials(
        normalizedEmail,
        firstName,
        normalizedEmail,
        temporaryPassword,
      );
      emailSent = true;
    } catch (error) {
      console.error('Employee credentials email failed', error);
    }

    return {
      employee: {
        id: employee.id,
        _id: employee.id,
        employeeCode: employee.employeeCode,
        name: fullName(employee.user.firstName, employee.user.lastName),
        firstName: employee.user.firstName,
        lastName: employee.user.lastName,
        email: employee.user.email,
        phone: employee.user.phone,
        designation: employee.user.designation,
        department: employee.department.name,
        role: employee.user.role,
        roleName: employee.user.role,
        status: employee.user.status,
        createdAt: employee.createdAt.toISOString(),
        updatedAt: employee.updatedAt.toISOString(),
      },
      emailSent,
      temporaryPassword,
    };
  },

  async createLeave(auth: { role: string }, input: LeaveInput) {
    if (!canManageLeave(auth.role)) {
      throw new HttpError(403, 'Not allowed to create leave requests');
    }
    const employee = await findEmployeeByName(input.employee);
    const from = parseDate(input.from);
    const to = parseDate(input.to);
    if (to < from) {
      throw new HttpError(400, 'Leave end date must not precede start date');
    }

    const request = await prisma.leaveRequest.create({
      data: {
        code: code('LV'),
        employeeId: employee.id,
        type: input.type,
        from,
        to,
        status: input.status ?? 'PENDING',
      },
      include: {
        employee: {
          include: {
            user: true,
          },
        },
      },
    });
    return leaveItem(request);
  },

  async updateLeave(
    auth: { role: string },
    id: string,
    input: Partial<LeaveInput>,
  ) {
    if (!canManageLeave(auth.role)) {
      throw new HttpError(403, 'Not allowed to update leave requests');
    }
    const employee = input.employee
      ? await findEmployeeByName(input.employee)
      : undefined;
    const request = await prisma.leaveRequest.update({
      where: { id },
      data: {
        ...(employee ? { employeeId: employee.id } : {}),
        ...(input.type ? { type: input.type } : {}),
        ...(input.from ? { from: parseDate(input.from) } : {}),
        ...(input.to ? { to: parseDate(input.to) } : {}),
        ...(input.status ? { status: input.status } : {}),
      },
      include: {
        employee: {
          include: {
            user: true,
          },
        },
      },
    });
    return leaveItem(request);
  },

  async deleteLeave(auth: { role: string }, id: string): Promise<void> {
    if (!canManageLeave(auth.role)) {
      throw new HttpError(403, 'Not allowed to delete leave requests');
    }
    await prisma.leaveRequest.delete({ where: { id } });
  },
};
