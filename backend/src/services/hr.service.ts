import { randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '../prisma/client.js';
import { HttpError } from '../utils/httpError.js';

export interface AuthContext {
  role: string;
}

interface DepartmentInput {
  name: string;
  head?: string;
  budget: number;
}

interface AttendanceInput {
  employee: string;
  date: string;
  in: string;
  out: string;
  status?: string;
}

interface PayrollInput {
  period: string;
  employees: number;
  gross: number;
  net: number;
  status?: string;
}

interface SalarySlipInput {
  employee: string;
  period: string;
  net: number;
  gross: number;
  status?: string;
}

interface RecruitmentInput {
  title: string;
  department: string;
  openings: number;
  status?: string;
}

function code(prefix: string): string {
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

function formatMoney(value: number): string {
  return `₹${value.toLocaleString('en-IN')}`;
}

function canManageHr(role: string): boolean {
  return role === 'HR_MANAGER' || role === 'ADMIN' || role === 'SUPER_ADMIN';
}

function assertHrRole(auth: AuthContext): void {
  if (!canManageHr(auth.role)) {
    throw new HttpError(403, 'Not allowed to manage HR data');
  }
}

async function findUserByName(name: string) {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      firstName: true,
      lastName: true,
    },
  });
  const user = users.find((item) => fullName(item.firstName, item.lastName) === name);
  if (!user) {
    throw new HttpError(404, `User "${name}" not found`);
  }
  return user;
}

async function findEmployeeByName(name: string) {
  const profiles = await prisma.employeeProfile.findMany({
    include: {
      user: true,
      department: true,
    },
  });
  const profile = profiles.find(
    (item) => fullName(item.user.firstName, item.user.lastName) === name,
  );
  if (!profile) {
    throw new HttpError(404, `Employee "${name}" not found`);
  }
  return profile;
}

async function findDepartmentByName(name: string) {
  const department = await prisma.department.findFirst({
    where: { name },
    select: { id: true, name: true },
  });
  if (!department) {
    throw new HttpError(404, `Department "${name}" not found`);
  }
  return department;
}

function departmentItem(department: {
  id: string;
  code: string;
  name: string;
  head: { firstName: string; lastName: string } | null;
  headId: string | null;
  budget: Prisma.Decimal;
  employees: Array<{ id: string }>;
  createdAt: Date;
  updatedAt: Date;
}) {
  const budget = Number(department.budget);
  return {
    id: department.id,
    _id: department.id,
    code: department.code,
    name: department.name,
    head: department.head
      ? fullName(department.head.firstName, department.head.lastName)
      : '',
    headId: department.headId ?? '',
    members: department.employees.length,
    budget: formatMoney(budget),
    budgetValue: budget,
    createdAt: department.createdAt.toISOString(),
    updatedAt: department.updatedAt.toISOString(),
  };
}

function attendanceItem(attendance: {
  id: string;
  code: string;
  employee: {
    employeeCode: string;
    user: { firstName: string; lastName: string };
  };
  employeeId: string;
  date: Date;
  checkIn: string;
  checkOut: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: attendance.id,
    _id: attendance.id,
    code: attendance.code,
    employee: fullName(
      attendance.employee.user.firstName,
      attendance.employee.user.lastName,
    ),
    employeeId: attendance.employeeId,
    employeeCode: attendance.employee.employeeCode,
    date: attendance.date.toISOString().slice(0, 10),
    in: attendance.checkIn,
    out: attendance.checkOut,
    status: attendance.status,
    createdAt: attendance.createdAt.toISOString(),
    updatedAt: attendance.updatedAt.toISOString(),
  };
}

function payrollItem(payroll: {
  id: string;
  code: string;
  period: string;
  employeeCount: number;
  gross: Prisma.Decimal;
  net: Prisma.Decimal;
  status: string;
  runAt: Date;
  createdAt: Date;
  updatedAt: Date;
}) {
  const gross = Number(payroll.gross);
  const net = Number(payroll.net);
  return {
    id: payroll.id,
    _id: payroll.id,
    code: payroll.code,
    period: payroll.period,
    employees: payroll.employeeCount,
    gross: formatMoney(gross),
    grossValue: gross,
    net: formatMoney(net),
    netValue: net,
    status: payroll.status,
    runAt: payroll.runAt.toISOString(),
    createdAt: payroll.createdAt.toISOString(),
    updatedAt: payroll.updatedAt.toISOString(),
  };
}

function salarySlipItem(slip: {
  id: string;
  code: string;
  employee: {
    employeeCode: string;
    user: { firstName: string; lastName: string };
  };
  employeeId: string;
  period: string;
  payrollRunId: string | null;
  payrollRun: { code: string } | null;
  net: Prisma.Decimal;
  gross: Prisma.Decimal;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  const net = Number(slip.net);
  const gross = Number(slip.gross);
  return {
    id: slip.id,
    _id: slip.id,
    code: slip.code,
    employee: fullName(slip.employee.user.firstName, slip.employee.user.lastName),
    employeeId: slip.employeeId,
    employeeCode: slip.employee.employeeCode,
    period: slip.period,
    payrollRunId: slip.payrollRunId ?? '',
    payrollRunCode: slip.payrollRun?.code ?? '',
    net: formatMoney(net),
    netValue: net,
    gross: formatMoney(gross),
    grossValue: gross,
    status: slip.status,
    createdAt: slip.createdAt.toISOString(),
    updatedAt: slip.updatedAt.toISOString(),
  };
}

function recruitmentItem(posting: {
  id: string;
  code: string;
  title: string;
  department: { id: string; name: string };
  departmentId: string;
  openings: number;
  applicantCount: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: posting.id,
    _id: posting.id,
    code: posting.code,
    title: posting.title,
    department: posting.department.name,
    departmentId: posting.departmentId,
    openings: posting.openings,
    applicants: posting.applicantCount,
    status: posting.status,
    createdAt: posting.createdAt.toISOString(),
    updatedAt: posting.updatedAt.toISOString(),
  };
}

export const hrService = {
  async listDepartments(auth: AuthContext) {
    assertHrRole(auth);
    const departments = await prisma.department.findMany({
      include: {
        head: { select: { firstName: true, lastName: true } },
        employees: { select: { id: true } },
      },
      orderBy: { name: 'asc' },
    });
    return {
      departments: departments.map(departmentItem),
      total: departments.length,
      page: 1,
      limit: departments.length,
      stats: {
        headcount: departments.reduce(
          (total, department) => total + department.employees.length,
          0,
        ),
      },
    };
  },

  async createDepartment(auth: AuthContext, input: DepartmentInput) {
    assertHrRole(auth);
    const head = input.head ? await findUserByName(input.head) : undefined;
    const department = await prisma.department.create({
      data: {
        code: code('DEP'),
        name: input.name,
        budget: input.budget,
        headId: head?.id,
      },
      include: {
        head: { select: { firstName: true, lastName: true } },
        employees: { select: { id: true } },
      },
    });
    return departmentItem(department);
  },

  async updateDepartment(
    auth: AuthContext,
    id: string,
    input: Partial<DepartmentInput>,
  ) {
    assertHrRole(auth);
    const head = input.head ? await findUserByName(input.head) : undefined;
    const department = await prisma.department.update({
      where: { id },
      data: {
        ...(input.name ? { name: input.name } : {}),
        ...(input.budget !== undefined ? { budget: input.budget } : {}),
        ...(head ? { headId: head.id } : {}),
      },
      include: {
        head: { select: { firstName: true, lastName: true } },
        employees: { select: { id: true } },
      },
    });
    return departmentItem(department);
  },

  async deleteDepartment(auth: AuthContext, id: string): Promise<void> {
    assertHrRole(auth);
    await prisma.department.delete({ where: { id } });
  },

  async departmentStats(auth: AuthContext) {
    assertHrRole(auth);
    const headcount = await prisma.employeeProfile.count();
    return { headcount };
  },

  async listAttendance(auth: AuthContext) {
    assertHrRole(auth);
    const attendance = await prisma.attendance.findMany({
      include: {
        employee: {
          include: {
            user: true,
          },
        },
      },
      orderBy: { date: 'desc' },
    });
    const today = new Date();
    const todayIso = today.toISOString().slice(0, 10);
    const todayRows = attendance.filter(
      (row) => row.date.toISOString().slice(0, 10) === todayIso,
    );
    const presentToday = todayRows.filter(
      (row) => row.status === 'PRESENT' || row.status === 'REMOTE',
    ).length;
    return {
      attendance: attendance.map(attendanceItem),
      total: attendance.length,
      page: 1,
      limit: attendance.length,
      stats: {
        presentToday,
        totalToday: todayRows.length,
        presentTodayLabel: `${presentToday}/${todayRows.length}`,
      },
    };
  },

  async createAttendance(auth: AuthContext, input: AttendanceInput) {
    assertHrRole(auth);
    const employee = await findEmployeeByName(input.employee);
    const attendance = await prisma.attendance.create({
      data: {
        code: code('ATT'),
        employeeId: employee.id,
        date: parseDate(input.date),
        checkIn: input.in,
        checkOut: input.out,
        status: input.status ?? 'PRESENT',
      },
      include: {
        employee: {
          include: {
            user: true,
          },
        },
      },
    });
    return attendanceItem(attendance);
  },

  async updateAttendance(
    auth: AuthContext,
    id: string,
    input: Partial<AttendanceInput>,
  ) {
    assertHrRole(auth);
    const employee = input.employee
      ? await findEmployeeByName(input.employee)
      : undefined;
    const attendance = await prisma.attendance.update({
      where: { id },
      data: {
        ...(employee ? { employeeId: employee.id } : {}),
        ...(input.date ? { date: parseDate(input.date) } : {}),
        ...(input.in ? { checkIn: input.in } : {}),
        ...(input.out ? { checkOut: input.out } : {}),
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
    return attendanceItem(attendance);
  },

  async deleteAttendance(auth: AuthContext, id: string): Promise<void> {
    assertHrRole(auth);
    await prisma.attendance.delete({ where: { id } });
  },

  async attendanceStats(auth: AuthContext) {
    assertHrRole(auth);
    const today = new Date();
    const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 1);
    const [presentToday, totalToday] = await Promise.all([
      prisma.attendance.count({
        where: {
          date: { gte: start, lt: end },
          status: { in: ['PRESENT', 'REMOTE'] },
        },
      }),
      prisma.attendance.count({
        where: {
          date: { gte: start, lt: end },
        },
      }),
    ]);
    return {
      presentToday,
      totalToday,
      presentTodayLabel: `${presentToday}/${totalToday}`,
    };
  },

  async listPayroll(auth: AuthContext) {
    assertHrRole(auth);
    const payrollRuns = await prisma.payrollRun.findMany({
      orderBy: { runAt: 'desc' },
    });
    return {
      payrollRuns: payrollRuns.map(payrollItem),
      total: payrollRuns.length,
      page: 1,
      limit: payrollRuns.length,
      stats: {
        month: payrollRuns[0]?.period ?? '',
        currentMonthNet: Number(payrollRuns[0]?.net ?? 0),
        currentMonthNetLabel: formatMoney(Number(payrollRuns[0]?.net ?? 0)),
      },
    };
  },

  async createPayroll(auth: AuthContext, input: PayrollInput) {
    assertHrRole(auth);
    const payroll = await prisma.payrollRun.create({
      data: {
        code: code('PAY'),
        period: input.period,
        employeeCount: input.employees,
        gross: input.gross,
        net: input.net,
        status: input.status ?? 'DRAFT',
        runAt: new Date(),
      },
    });
    return payrollItem(payroll);
  },

  async updatePayroll(
    auth: AuthContext,
    id: string,
    input: Partial<PayrollInput>,
  ) {
    assertHrRole(auth);
    const payroll = await prisma.payrollRun.update({
      where: { id },
      data: {
        ...(input.period ? { period: input.period } : {}),
        ...(input.employees !== undefined ? { employeeCount: input.employees } : {}),
        ...(input.gross !== undefined ? { gross: input.gross } : {}),
        ...(input.net !== undefined ? { net: input.net } : {}),
        ...(input.status ? { status: input.status } : {}),
      },
    });
    return payrollItem(payroll);
  },

  async deletePayroll(auth: AuthContext, id: string): Promise<void> {
    assertHrRole(auth);
    await prisma.payrollRun.delete({ where: { id } });
  },

  async payrollStats(auth: AuthContext) {
    assertHrRole(auth);
    const payroll = await prisma.payrollRun.findFirst({
      orderBy: { runAt: 'desc' },
      select: { period: true, net: true },
    });
    const net = Number(payroll?.net ?? 0);
    return {
      month: payroll?.period ?? '',
      currentMonthNet: net,
      currentMonthNetLabel: formatMoney(net),
    };
  },

  async listSalarySlips(auth: AuthContext) {
    assertHrRole(auth);
    const slips = await prisma.salarySlip.findMany({
      include: {
        employee: {
          include: {
            user: true,
          },
        },
        payrollRun: { select: { code: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
    return {
      salarySlips: slips.map(salarySlipItem),
      total: slips.length,
      page: 1,
      limit: slips.length,
      stats: {
        generated: slips.filter((slip) => slip.status === 'GENERATED').length,
      },
    };
  },

  async createSalarySlip(auth: AuthContext, input: SalarySlipInput) {
    assertHrRole(auth);
    const employee = await findEmployeeByName(input.employee);
    const payrollRun = await prisma.payrollRun.findFirst({
      where: { period: input.period },
      select: { id: true, code: true },
    });
    const slip = await prisma.salarySlip.create({
      data: {
        code: code('SLP'),
        employeeId: employee.id,
        period: input.period,
        payrollRunId: payrollRun?.id,
        net: input.net,
        gross: input.gross,
        status: input.status ?? 'GENERATED',
      },
      include: {
        employee: {
          include: {
            user: true,
          },
        },
        payrollRun: { select: { code: true } },
      },
    });
    return salarySlipItem(slip);
  },

  async updateSalarySlip(
    auth: AuthContext,
    id: string,
    input: Partial<SalarySlipInput>,
  ) {
    assertHrRole(auth);
    const employee = input.employee
      ? await findEmployeeByName(input.employee)
      : undefined;
    const payrollRun = input.period
      ? await prisma.payrollRun.findFirst({
          where: { period: input.period },
          select: { id: true },
        })
      : undefined;
    const slip = await prisma.salarySlip.update({
      where: { id },
      data: {
        ...(employee ? { employeeId: employee.id } : {}),
        ...(input.period ? { period: input.period } : {}),
        ...(payrollRun ? { payrollRunId: payrollRun.id } : {}),
        ...(input.net !== undefined ? { net: input.net } : {}),
        ...(input.gross !== undefined ? { gross: input.gross } : {}),
        ...(input.status ? { status: input.status } : {}),
      },
      include: {
        employee: {
          include: {
            user: true,
          },
        },
        payrollRun: { select: { code: true } },
      },
    });
    return salarySlipItem(slip);
  },

  async deleteSalarySlip(auth: AuthContext, id: string): Promise<void> {
    assertHrRole(auth);
    await prisma.salarySlip.delete({ where: { id } });
  },

  async salarySlipStats(auth: AuthContext) {
    assertHrRole(auth);
    const generated = await prisma.salarySlip.count({
      where: { status: 'GENERATED' },
    });
    return { generated };
  },

  async listRecruitment(auth: AuthContext) {
    assertHrRole(auth);
    const postings = await prisma.jobPosting.findMany({
      include: {
        department: { select: { id: true, name: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
    return {
      jobPostings: postings.map(recruitmentItem),
      total: postings.length,
      page: 1,
      limit: postings.length,
      stats: {
        openRoles: postings.filter((posting) => posting.status === 'OPEN').length,
      },
    };
  },

  async createRecruitment(auth: AuthContext, input: RecruitmentInput) {
    assertHrRole(auth);
    const department = await findDepartmentByName(input.department);
    const posting = await prisma.jobPosting.create({
      data: {
        code: code('JOB'),
        title: input.title,
        departmentId: department.id,
        openings: input.openings,
        status: input.status ?? 'OPEN',
      },
      include: {
        department: { select: { id: true, name: true } },
      },
    });
    return recruitmentItem(posting);
  },

  async updateRecruitment(
    auth: AuthContext,
    id: string,
    input: Partial<RecruitmentInput>,
  ) {
    assertHrRole(auth);
    const department = input.department
      ? await findDepartmentByName(input.department)
      : undefined;
    const posting = await prisma.jobPosting.update({
      where: { id },
      data: {
        ...(input.title ? { title: input.title } : {}),
        ...(department ? { departmentId: department.id } : {}),
        ...(input.openings !== undefined ? { openings: input.openings } : {}),
        ...(input.status ? { status: input.status } : {}),
      },
      include: {
        department: { select: { id: true, name: true } },
      },
    });
    return recruitmentItem(posting);
  },

  async deleteRecruitment(auth: AuthContext, id: string): Promise<void> {
    assertHrRole(auth);
    await prisma.jobPosting.delete({ where: { id } });
  },

  async recruitmentStats(auth: AuthContext) {
    assertHrRole(auth);
    const openRoles = await prisma.jobPosting.count({
      where: { status: 'OPEN' },
    });
    return { openRoles };
  },

  async hrDashboard(auth: AuthContext) {
    assertHrRole(auth);
    const today = new Date();
    const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 1);

    const [profiles, departments, onLeave, postings, payroll] = await Promise.all([
      prisma.employeeProfile.findMany({
        include: {
          user: true,
          department: true,
        },
        orderBy: { employeeCode: 'asc' },
      }),
      prisma.department.count(),
      prisma.leaveRequest.count({
        where: {
          status: 'APPROVED',
          from: { lte: end },
          to: { gte: start },
        },
      }),
      prisma.jobPosting.count({
        where: { status: 'OPEN' },
      }),
      prisma.payrollRun.findFirst({
        orderBy: { runAt: 'desc' },
        select: { period: true, net: true, status: true },
      }),
    ]);

    const departmentCounts = new Map<string, number>();
    for (const profile of profiles) {
      departmentCounts.set(
        profile.department.name,
        (departmentCounts.get(profile.department.name) ?? 0) + 1,
      );
    }

    const payrollNet = Number(payroll?.net ?? 0);
    return {
      stats: {
        headcount: profiles.length,
        departmentCount: departments,
        onLeave,
        onLeaveHint: onLeave === 0 ? 'All present' : `${onLeave} on leave`,
        openRoles: postings,
        payrollMonth: payroll?.period ?? '',
        payrollNet,
        payrollNetLabel: formatMoney(payrollNet),
        payrollStatusHint: payroll?.status ?? 'No payroll run',
      },
      trends: [...departmentCounts.entries()].map(([label, value]) => ({
        label,
        value:
          profiles.length > 0 ? Math.round((value / profiles.length) * 100) : 0,
      })),
      employees: profiles.map((profile) => ({
        name: fullName(profile.user.firstName, profile.user.lastName),
        department: profile.department.name,
        designation: profile.user.designation,
        status: profile.user.status,
      })),
    };
  },
};
