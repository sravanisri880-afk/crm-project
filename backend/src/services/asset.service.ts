import { randomUUID } from 'node:crypto';
import { prisma } from '../prisma/client.js';
import { HttpError } from '../utils/httpError.js';

export interface AuthContext {
  role: string;
}

interface AssetInput {
  name: string;
  type: string;
  serial: string;
  status?: string;
}

interface AssetAssignmentInput {
  asset: string;
  employee: string;
  from: string;
  until?: string;
}

interface MaintenanceInput {
  asset: string;
  vendor?: string;
  due: string;
  status?: string;
}

interface WarrantyInput {
  asset: string;
  vendor?: string;
  expires: string;
  status?: string;
}

interface LicenseInput {
  name: string;
  seats: number;
  used: number;
  renews: string;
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

function assertAssetRole(auth: AuthContext): void {
  if (auth.role !== 'ADMIN' && auth.role !== 'SUPER_ADMIN') {
    throw new HttpError(403, 'Not allowed to manage asset data');
  }
}

async function findAssetByName(name: string) {
  const asset = await prisma.asset.findFirst({
    where: { name },
    select: { id: true, name: true },
  });
  if (!asset) {
    throw new HttpError(404, `Asset "${name}" not found`);
  }
  return asset;
}

async function findVendorByName(name: string) {
  const vendor = await prisma.vendor.findFirst({
    where: { name },
    select: { id: true, name: true },
  });
  if (!vendor) {
    throw new HttpError(404, `Vendor "${name}" not found`);
  }
  return vendor;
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

function assetItem(asset: {
  id: string;
  assetTag: string;
  name: string;
  type: string;
  serial: string;
  status: string;
  assignments: Array<{
    until: Date | null;
    employee: { user: { firstName: string; lastName: string } };
  }>;
  createdAt: Date;
  updatedAt: Date;
}) {
  const activeAssignment = asset.assignments.find(
    (assignment) => !assignment.until || assignment.until >= new Date(),
  );
  return {
    id: asset.id,
    _id: asset.id,
    assetTag: asset.assetTag,
    name: asset.name,
    type: asset.type,
    serial: asset.serial,
    assignee: activeAssignment
      ? fullName(
          activeAssignment.employee.user.firstName,
          activeAssignment.employee.user.lastName,
        )
      : '',
    status: asset.status,
    createdAt: asset.createdAt.toISOString(),
    updatedAt: asset.updatedAt.toISOString(),
  };
}

function assignmentItem(assignment: {
  id: string;
  assignmentCode: string;
  assetId: string;
  asset: { name: string };
  employeeId: string;
  employee: { user: { firstName: string; lastName: string } };
  from: Date;
  until: Date | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: assignment.id,
    _id: assignment.id,
    assignmentCode: assignment.assignmentCode,
    asset: assignment.asset.name,
    assetId: assignment.assetId,
    employee: fullName(
      assignment.employee.user.firstName,
      assignment.employee.user.lastName,
    ),
    employeeId: assignment.employeeId,
    from: assignment.from.toISOString().slice(0, 10),
    until: assignment.until?.toISOString().slice(0, 10) ?? '',
    createdAt: assignment.createdAt.toISOString(),
    updatedAt: assignment.updatedAt.toISOString(),
  };
}

function maintenanceItem(record: {
  id: string;
  maintenanceCode: string;
  assetId: string;
  asset: { name: string };
  vendorId: string | null;
  vendor: { name: string } | null;
  due: Date;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: record.id,
    _id: record.id,
    maintenanceCode: record.maintenanceCode,
    asset: record.asset.name,
    assetId: record.assetId,
    vendor: record.vendor?.name ?? '',
    vendorId: record.vendorId,
    due: record.due.toISOString().slice(0, 10),
    status: record.status,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

function warrantyItem(record: {
  id: string;
  warrantyCode: string;
  assetId: string;
  asset: { name: string };
  vendorId: string | null;
  vendor: { name: string } | null;
  expires: Date;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: record.id,
    _id: record.id,
    warrantyCode: record.warrantyCode,
    asset: record.asset.name,
    assetId: record.assetId,
    vendor: record.vendor?.name ?? '',
    vendorId: record.vendorId,
    expires: record.expires.toISOString().slice(0, 10),
    status: record.status,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

function licenseItem(record: {
  id: string;
  licenseCode: string;
  name: string;
  seats: number;
  used: number;
  renews: Date;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: record.id,
    _id: record.id,
    licenseCode: record.licenseCode,
    name: record.name,
    seats: record.seats,
    used: record.used,
    renews: record.renews.toISOString().slice(0, 10),
    status: record.status,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export const assetService = {
  async listAssets(auth: AuthContext) {
    assertAssetRole(auth);
    const assets = await prisma.asset.findMany({
      include: {
        assignments: {
          where: { OR: [{ until: null }, { until: { gte: new Date() } }] },
          include: { employee: { include: { user: true } } },
          orderBy: { from: 'desc' },
        },
      },
      orderBy: { name: 'asc' },
    });
    const assigned = assets.filter((asset) => asset.assignments.length > 0).length;
    return {
      assets: assets.map(assetItem),
      total: assets.length,
      page: 1,
      limit: assets.length,
      stats: { assigned: `${assigned} / ${assets.length}` },
    };
  },

  async createAsset(auth: AuthContext, input: AssetInput) {
    assertAssetRole(auth);
    const asset = await prisma.asset.create({
      data: {
        assetTag: code('AST'),
        name: input.name,
        type: input.type,
        serial: input.serial,
        status: input.status ?? 'AVAILABLE',
      },
      include: {
        assignments: {
          include: { employee: { include: { user: true } } },
        },
      },
    });
    return assetItem(asset);
  },

  async updateAsset(auth: AuthContext, id: string, input: Partial<AssetInput>) {
    assertAssetRole(auth);
    const asset = await prisma.asset.update({
      where: { id },
      data: input,
      include: {
        assignments: {
          include: { employee: { include: { user: true } } },
        },
      },
    });
    return assetItem(asset);
  },

  async deleteAsset(auth: AuthContext, id: string) {
    assertAssetRole(auth);
    await prisma.asset.delete({ where: { id } });
  },

  async listAssetAssignments(auth: AuthContext) {
    assertAssetRole(auth);
    const assignments = await prisma.assetAssignment.findMany({
      include: {
        asset: true,
        employee: { include: { user: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    const activeLoans = assignments.filter(
      (item) => !item.until || item.until >= new Date(),
    ).length;
    return {
      assetAssignments: assignments.map(assignmentItem),
      total: assignments.length,
      page: 1,
      limit: assignments.length,
      stats: { activeLoans },
    };
  },

  async createAssetAssignment(
    auth: AuthContext,
    input: AssetAssignmentInput,
  ) {
    assertAssetRole(auth);
    const asset = await findAssetByName(input.asset);
    const employee = await findEmployeeByName(input.employee);
    const assignment = await prisma.assetAssignment.create({
      data: {
        assignmentCode: code('ASA'),
        assetId: asset.id,
        employeeId: employee.id,
        from: parseDate(input.from),
        until: input.until ? parseDate(input.until) : null,
      },
      include: {
        asset: true,
        employee: { include: { user: true } },
      },
    });
    return assignmentItem(assignment);
  },

  async updateAssetAssignment(
    auth: AuthContext,
    id: string,
    input: Partial<AssetAssignmentInput>,
  ) {
    assertAssetRole(auth);
    const asset = input.asset ? await findAssetByName(input.asset) : undefined;
    const employee = input.employee
      ? await findEmployeeByName(input.employee)
      : undefined;
    const assignment = await prisma.assetAssignment.update({
      where: { id },
      data: {
        assetId: asset?.id,
        employeeId: employee?.id,
        from: input.from ? parseDate(input.from) : undefined,
        until: input.until === '' ? null : input.until ? parseDate(input.until) : undefined,
      },
      include: {
        asset: true,
        employee: { include: { user: true } },
      },
    });
    return assignmentItem(assignment);
  },

  async deleteAssetAssignment(auth: AuthContext, id: string) {
    assertAssetRole(auth);
    await prisma.assetAssignment.delete({ where: { id } });
  },

  async listMaintenance(auth: AuthContext) {
    assertAssetRole(auth);
    const maintenance = await prisma.maintenance.findMany({
      include: { asset: true, vendor: true },
      orderBy: { due: 'asc' },
    });
    return {
      maintenance: maintenance.map(maintenanceItem),
      total: maintenance.length,
      page: 1,
      limit: maintenance.length,
      stats: {
        overdue: maintenance.filter(
          (item) => item.due < new Date() && item.status !== 'COMPLETED',
        ).length,
      },
    };
  },

  async createMaintenance(auth: AuthContext, input: MaintenanceInput) {
    assertAssetRole(auth);
    const asset = await findAssetByName(input.asset);
    const vendor = input.vendor ? await findVendorByName(input.vendor) : undefined;
    const record = await prisma.maintenance.create({
      data: {
        maintenanceCode: code('MNT'),
        assetId: asset.id,
        vendorId: vendor?.id,
        due: parseDate(input.due),
        status: input.status ?? 'SCHEDULED',
      },
      include: { asset: true, vendor: true },
    });
    return maintenanceItem(record);
  },

  async updateMaintenance(
    auth: AuthContext,
    id: string,
    input: Partial<MaintenanceInput>,
  ) {
    assertAssetRole(auth);
    const asset = input.asset ? await findAssetByName(input.asset) : undefined;
    const vendor = input.vendor ? await findVendorByName(input.vendor) : undefined;
    const record = await prisma.maintenance.update({
      where: { id },
      data: {
        assetId: asset?.id,
        vendorId: input.vendor === '' ? null : vendor?.id,
        due: input.due ? parseDate(input.due) : undefined,
        status: input.status,
      },
      include: { asset: true, vendor: true },
    });
    return maintenanceItem(record);
  },

  async deleteMaintenance(auth: AuthContext, id: string) {
    assertAssetRole(auth);
    await prisma.maintenance.delete({ where: { id } });
  },

  async listWarranty(auth: AuthContext) {
    assertAssetRole(auth);
    const warranties = await prisma.warranty.findMany({
      include: { asset: true, vendor: true },
      orderBy: { expires: 'asc' },
    });
    const soon = new Date();
    soon.setDate(soon.getDate() + 30);
    return {
      warranty: warranties.map(warrantyItem),
      total: warranties.length,
      page: 1,
      limit: warranties.length,
      stats: {
        expiringSoon: warranties.filter(
          (item) => item.expires >= new Date() && item.expires <= soon,
        ).length,
      },
    };
  },

  async createWarranty(auth: AuthContext, input: WarrantyInput) {
    assertAssetRole(auth);
    const asset = await findAssetByName(input.asset);
    const vendor = input.vendor ? await findVendorByName(input.vendor) : undefined;
    const record = await prisma.warranty.create({
      data: {
        warrantyCode: code('WAR'),
        assetId: asset.id,
        vendorId: vendor?.id,
        expires: parseDate(input.expires),
        status: input.status ?? 'ACTIVE',
      },
      include: { asset: true, vendor: true },
    });
    return warrantyItem(record);
  },

  async updateWarranty(
    auth: AuthContext,
    id: string,
    input: Partial<WarrantyInput>,
  ) {
    assertAssetRole(auth);
    const asset = input.asset ? await findAssetByName(input.asset) : undefined;
    const vendor = input.vendor ? await findVendorByName(input.vendor) : undefined;
    const record = await prisma.warranty.update({
      where: { id },
      data: {
        assetId: asset?.id,
        vendorId: input.vendor === '' ? null : vendor?.id,
        expires: input.expires ? parseDate(input.expires) : undefined,
        status: input.status,
      },
      include: { asset: true, vendor: true },
    });
    return warrantyItem(record);
  },

  async deleteWarranty(auth: AuthContext, id: string) {
    assertAssetRole(auth);
    await prisma.warranty.delete({ where: { id } });
  },

  async listLicenses(auth: AuthContext) {
    assertAssetRole(auth);
    const licenses = await prisma.license.findMany({ orderBy: { name: 'asc' } });
    const seats = licenses.reduce((sum, item) => sum + item.seats, 0);
    const used = licenses.reduce((sum, item) => sum + item.used, 0);
    const utilization = seats === 0 ? 0 : Math.round((used / seats) * 100);
    return {
      licenses: licenses.map(licenseItem),
      total: licenses.length,
      page: 1,
      limit: licenses.length,
      stats: {
        seatUtilization: utilization,
        seatUtilizationLabel: `${utilization}%`,
      },
    };
  },

  async createLicense(auth: AuthContext, input: LicenseInput) {
    assertAssetRole(auth);
    if (input.used > input.seats) {
      throw new HttpError(400, 'Used seats cannot exceed available seats');
    }
    const license = await prisma.license.create({
      data: {
        licenseCode: code('LIC'),
        name: input.name,
        seats: input.seats,
        used: input.used,
        renews: parseDate(input.renews),
        status: input.status ?? 'ACTIVE',
      },
    });
    return licenseItem(license);
  },

  async updateLicense(
    auth: AuthContext,
    id: string,
    input: Partial<LicenseInput>,
  ) {
    assertAssetRole(auth);
    const current = await prisma.license.findUnique({ where: { id } });
    if (!current) {
      throw new HttpError(404, 'License not found');
    }
    const seats = input.seats ?? current.seats;
    const used = input.used ?? current.used;
    if (used > seats) {
      throw new HttpError(400, 'Used seats cannot exceed available seats');
    }
    const license = await prisma.license.update({
      where: { id },
      data: {
        name: input.name,
        seats: input.seats,
        used: input.used,
        renews: input.renews ? parseDate(input.renews) : undefined,
        status: input.status,
      },
    });
    return licenseItem(license);
  },

  async deleteLicense(auth: AuthContext, id: string) {
    assertAssetRole(auth);
    await prisma.license.delete({ where: { id } });
  },
};
