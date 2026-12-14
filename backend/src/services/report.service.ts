import { prisma } from '../prisma/client.js';
import { HttpError } from '../utils/httpError.js';

export type CustomReportModule =
  | 'leads'
  | 'opportunities'
  | 'projects'
  | 'tickets'
  | 'invoices'
  | 'employees';

interface CustomReportParams {
  module: CustomReportModule;
  contains?: string;
  search?: string;
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

type ReportRow = Record<string, string | number | boolean | null>;

function fullName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`.trim();
}

function matchesFilter(row: ReportRow, filter?: string): boolean {
  if (!filter) {
    return true;
  }
  const needle = filter.toLowerCase();
  return Object.values(row).some((value) =>
    value === null ? false : String(value).toLowerCase().includes(needle),
  );
}

function sortRows(
  rows: ReportRow[],
  sortBy?: string,
  sortOrder?: 'asc' | 'desc',
): ReportRow[] {
  const firstRow = rows[0];
  if (!sortBy || !firstRow || !(sortBy in firstRow)) {
    return rows;
  }
  const direction = sortOrder === 'desc' ? -1 : 1;
  return [...rows].sort((left, right) => {
    const leftValue = left[sortBy];
    const rightValue = right[sortBy];
    if (leftValue === null || leftValue === undefined) {
      return rightValue === null || rightValue === undefined ? 0 : 1;
    }
    if (rightValue === null || rightValue === undefined) {
      return -1;
    }
    return String(leftValue).localeCompare(String(rightValue), undefined, {
      numeric: true,
    }) * direction;
  });
}

async function rowsForModule(module: CustomReportModule): Promise<ReportRow[]> {
  switch (module) {
    case 'leads': {
      const rows = await prisma.lead.findMany({
        orderBy: { createdAt: 'desc' },
      });
      return rows.map((row) => ({
        id: row.id,
        leadCode: row.leadCode,
        name: row.name,
        company: row.company,
        source: row.source,
        status: row.status,
        expectedValue: Number(row.expectedValue),
      }));
    }
    case 'opportunities': {
      const rows = await prisma.opportunity.findMany({
        include: { customer: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
      });
      return rows.map((row) => ({
        id: row.id,
        opportunityCode: row.opportunityCode,
        name: row.name,
        customer: row.customer.name,
        amount: Number(row.amount),
        stage: row.stage,
      }));
    }
    case 'projects': {
      const rows = await prisma.project.findMany({
        include: { customer: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
      });
      return rows.map((row) => ({
        id: row.id,
        projectCode: row.projectCode,
        name: row.name,
        customer: row.customer.name,
        health: row.health,
        status: row.status,
      }));
    }
    case 'tickets': {
      const rows = await prisma.ticket.findMany({
        include: { project: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
      });
      return rows.map((row) => ({
        id: row.id,
        ticketNumber: row.ticketNumber,
        subject: row.subject,
        project: row.project.name,
        priority: row.priority,
        status: row.status,
      }));
    }
    case 'invoices': {
      const rows = await prisma.invoice.findMany({
        include: { customer: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
      });
      return rows.map((row) => ({
        id: row.id,
        invoiceNumber: row.invoiceNumber,
        customer: row.customer.name,
        amount: Number(row.amount),
        due: row.due.toISOString().slice(0, 10),
        status: row.status,
      }));
    }
    case 'employees': {
      const rows = await prisma.employeeProfile.findMany({
        include: {
          user: { select: { firstName: true, lastName: true, email: true } },
          department: { select: { name: true } },
        },
        orderBy: { employeeCode: 'asc' },
      });
      return rows.map((row) => ({
        id: row.id,
        employeeCode: row.employeeCode,
        name: fullName(row.user.firstName, row.user.lastName),
        email: row.user.email,
        department: row.department.name,
      }));
    }
  }
}

export const reportService = {
  async overviewDashboard() {
    const [opportunities, projects, tickets, invoices, leads, followUps] =
      await Promise.all([
        prisma.opportunity.findMany({
          select: { amount: true, stage: true },
        }),
        prisma.project.findMany({
          select: { health: true, status: true },
        }),
        prisma.ticket.findMany({
          select: { subject: true, status: true, priority: true },
        }),
        prisma.invoice.findMany({
          select: { amount: true, status: true, due: true },
        }),
        prisma.lead.findMany({
          select: { id: true, name: true, company: true, status: true },
          orderBy: { createdAt: 'desc' },
          take: 5,
        }),
        prisma.followUp.findMany({
          select: { id: true, subject: true, status: true },
          orderBy: { due: 'asc' },
          take: 5,
        }),
      ]);

    const openOpportunities = opportunities.filter(
      (item) => item.stage !== 'CLOSED_WON' && item.stage !== 'CLOSED_LOST',
    );
    const pipeline = openOpportunities.reduce(
      (sum, item) => sum + Number(item.amount),
      0,
    );
    const activeProjects = projects.filter(
      (item) => item.status !== 'COMPLETED' && item.status !== 'CANCELLED',
    );
    const atRiskProjects = activeProjects.filter(
      (item) => item.health === 'AT_RISK' || item.health === 'DELAYED',
    );
    const openTickets = tickets.filter(
      (item) => item.status !== 'RESOLVED' && item.status !== 'CLOSED',
    );
    const slaRiskTickets = openTickets.filter(
      (item) => item.priority === 'URGENT' || item.priority === 'HIGH',
    );
    const outstandingInvoices = invoices.filter(
      (item) => item.status !== 'PAID' && item.status !== 'CANCELLED',
    );
    const arOutstanding = outstandingInvoices.reduce(
      (sum, item) => sum + Number(item.amount),
      0,
    );
    const overdueInvoiceCount = outstandingInvoices.filter(
      (item) => item.due.getTime() < Date.now(),
    ).length;

    const formatMoney = (value: number) =>
      `₹${value.toLocaleString('en-IN')}`;

    return {
      stats: {
        pipeline,
        pipelineLabel: formatMoney(pipeline),
        openOpportunities: openOpportunities.length,
        activeProjects: activeProjects.length,
        atRiskProjects: atRiskProjects.length,
        openTickets: openTickets.length,
        slaRiskTickets: slaRiskTickets.length,
        arOutstanding,
        arOutstandingLabel: formatMoney(arOutstanding),
        overdueInvoiceCount,
      },
      moduleHealth: [
        {
          label: 'Sales conversion',
          value:
            opportunities.length === 0
              ? 0
              : Math.round(
                  (opportunities.filter((item) => item.stage === 'CLOSED_WON')
                    .length /
                    opportunities.length) *
                    100,
                ),
        },
        {
          label: 'Project on-time',
          value:
            projects.length === 0
              ? 0
              : Math.round(
                  (projects.filter((item) => item.health === 'ON_TRACK').length /
                    projects.length) *
                    100,
                ),
        },
        {
          label: 'SLA compliance',
          value:
            openTickets.length === 0
              ? 100
              : Math.round(
                  ((openTickets.length - slaRiskTickets.length) /
                    openTickets.length) *
                    100,
                ),
        },
        {
          label: 'Attendance today',
          value: 0,
        },
      ],
      latestLeads: leads,
      followUpsAndTickets: [
        ...followUps.map((item) => ({
          id: item.id,
          subject: item.subject,
          status: item.status,
          source: 'follow-up' as const,
        })),
        ...tickets.slice(0, 5).map((item, index) => ({
          id: `ticket-${index}`,
          subject: item.subject,
          status: item.status,
          source: 'ticket' as const,
        })),
      ].slice(0, 10),
    };
  },

  async customReportPreview(params: CustomReportParams) {
    const allRows = await rowsForModule(params.module);
    let filtered = allRows.filter((row) =>
      matchesFilter(row, params.contains ?? params.search),
    );
    if (params.contains && params.search) {
      filtered = filtered.filter((row) => matchesFilter(row, params.search));
    }
    filtered = sortRows(filtered, params.sortBy, params.sortOrder);
    const total = filtered.length;
    const offset = (params.page - 1) * params.limit;
    return {
      module: params.module,
      rows: filtered.slice(offset, offset + params.limit),
      total,
      page: params.page,
      limit: params.limit,
    };
  },
};
