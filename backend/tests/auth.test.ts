import { describe, expect, it } from 'vitest';
import {
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../src/validators/auth.validator.js';
import {
  timesheetApprovalsSchema,
  timesheetSchema,
  timesheetWeekActionSchema,
} from '../src/validators/timesheet.validator.js';
import {
  leadCreateSchema,
  leadListSchema,
  leadUpdateSchema,
} from '../src/validators/lead.validator.js';
import {
  milestoneSchema,
  projectSchema,
  taskAssignmentSchema,
  taskSchema,
} from '../src/validators/projectManagement.validator.js';
import {
  leaveSchema,
  ticketSchema,
  employeeSchema,
} from '../src/validators/workflow.validator.js';
import {
  customerSchema,
  followUpSchema,
  opportunitySchema,
  quotationSchema,
} from '../src/validators/salesCrm.validator.js';
import {
  attendanceSchema,
  departmentSchema,
  payrollSchema,
  recruitmentSchema,
  salarySlipSchema,
} from '../src/validators/hr.validator.js';
import { parseDurationMs } from '../src/utils/tokens.js';
import { getRefreshCookieSameSite } from '../src/controllers/auth.controller.js';

describe('authentication validation', () => {
  it('normalizes email addresses', () => {
    const parsed = loginSchema.parse({
      email: '  User@Example.COM ',
      password: 'password',
    });

    expect(parsed.email).toBe('user@example.com');
  });

  it('rejects weak passwords', () => {
    expect(
      registerSchema.safeParse({
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        phone: '1234567890',
        password: 'short',
      }).success,
    ).toBe(false);
  });

  it('requires a reset token', () => {
    expect(
      resetPasswordSchema.safeParse({
        token: '',
        password: 'password123',
      }).success,
    ).toBe(false);
  });
});

describe('refresh cookie configuration', () => {
  it('uses a cross-site cookie policy in production', () => {
    expect(getRefreshCookieSameSite(true)).toBe('none');
  });

  it('keeps local development cookies compatible with localhost', () => {
    expect(getRefreshCookieSameSite(false)).toBe('lax');
  });
});

describe('duration parsing', () => {
  it('converts supported duration strings to milliseconds', () => {
    expect(parseDurationMs('15m')).toBe(900_000);
    expect(parseDurationMs('1d')).toBe(86_400_000);
  });

  describe('timesheet validation', () => {
    it('accepts a manually entered project and time range', () => {
      expect(
        timesheetSchema.safeParse({
          project: 'Client Portal',
          date: '2026-12-11',
          login: '09:00',
          logout: '17:30',
        }).success,
      ).toBe(true);
    });

    describe('lead validation', () => {
      it('accepts a manual customer name and numeric lead value', () => {
        expect(
          leadCreateSchema.safeParse({
            name: 'Test Lead',
            company: 'Test Company',
            customer: 'Manual Customer',
            source: 'Referral',
            value: '125000',
          }).success,
        ).toBe(true);
      });

      describe('project management validation', () => {
        it('accepts a project with a manual customer name', () => {
          expect(
            projectSchema.safeParse({
              name: 'Test Project',
              customer: 'Manual Customer',
              manager: 'Project Manager',
              end: '2026-12-31',
            }).success,
          ).toBe(true);
        });

        describe('timesheet approval validation', () => {
          it('accepts a week approval filter', () => {
            expect(
              timesheetApprovalsSchema.safeParse({
                from: '2026-12-07',
                to: '2026-12-13',
                status: 'pending',
              }).success,
            ).toBe(true);
          });

          it('accepts a week approval action', () => {
            expect(
              timesheetWeekActionSchema.safeParse({
                employeeId: 'EMP-1',
                projectId: 'PRJ-1',
                from: '2026-12-07',
                to: '2026-12-13',
              }).success,
            ).toBe(true);
          });
        });

        describe('leave management validation', () => {
          it('accepts HR leave creation', () => {
            expect(
              leaveSchema.safeParse({
                employee: 'Employee Name',
                type: 'Casual',
                from: '2026-12-14',
                to: '2026-12-15',
                status: 'PENDING',
              }).success,
            ).toBe(true);
          });

          describe('ticket routing validation', () => {
            it('accepts a ticket assigned to a particular employee', () => {
              expect(
                ticketSchema.safeParse({
                  subject: 'Work issue',
                  project: 'Project One',
                  description: 'Issue details',
                  priority: 'HIGH',
                  assignedTo: 'Employee Name',
                }).success,
              ).toBe(true);
            });

            describe('employee creation validation', () => {
              it('accepts employee details with a valid email and phone', () => {
                expect(
                  employeeSchema.safeParse({
                    name: 'Test Employee',
                    designation: 'Software Engineer',
                    email: 'test.employee@example.com',
                    phone: '1234567890',
                  }).success,
                ).toBe(true);
              });

              it('rejects an invalid email', () => {
                expect(
                  employeeSchema.safeParse({
                    name: 'Test Employee',
                    designation: 'Software Engineer',
                    email: 'invalid',
                    phone: '1234567890',
                  }).success,
                ).toBe(false);
              });
            });

            describe('sales CRM validation', () => {
              it('accepts customer creation', () => {
                expect(
                  customerSchema.safeParse({
                    name: 'Customer One',
                    industry: 'Technology',
                    city: 'Hyderabad',
                    arr: '100000',
                  }).success,
                ).toBe(true);
              });

              describe('HR validation', () => {
                it('accepts department creation', () => {
                  expect(
                    departmentSchema.safeParse({
                      name: 'Engineering',
                      budget: '100000',
                    }).success,
                  ).toBe(true);
                });

                it('accepts attendance creation', () => {
                  expect(
                    attendanceSchema.safeParse({
                      employee: 'Employee Name',
                      date: '2026-12-11',
                      in: '09:00',
                      out: '17:00',
                    }).success,
                  ).toBe(true);
                });

                it('accepts payroll creation', () => {
                  expect(
                    payrollSchema.safeParse({
                      period: 'December 2026',
                      employees: '3',
                      gross: '300000',
                      net: '250000',
                    }).success,
                  ).toBe(true);
                });

                it('accepts salary slip creation', () => {
                  expect(
                    salarySlipSchema.safeParse({
                      employee: 'Employee Name',
                      period: 'December 2026',
                      gross: '100000',
                      net: '85000',
                    }).success,
                  ).toBe(true);
                });

                it('accepts recruitment creation', () => {
                  expect(
                    recruitmentSchema.safeParse({
                      title: 'Software Engineer',
                      department: 'Engineering',
                      openings: '2',
                    }).success,
                  ).toBe(true);
                });
              });

              it('accepts opportunity creation', () => {
                expect(
                  opportunitySchema.safeParse({
                    name: 'Opportunity One',
                    customer: 'Customer One',
                    amount: '50000',
                    close: '2026-12-31',
                  }).success,
                ).toBe(true);
              });

              it('accepts follow-up creation', () => {
                expect(
                  followUpSchema.safeParse({
                    subject: 'Call customer',
                    related: 'Customer One',
                    type: 'CALL',
                    due: '2026-12-12',
                  }).success,
                ).toBe(true);
              });

              it('accepts quotation creation', () => {
                expect(
                  quotationSchema.safeParse({
                    customer: 'Customer One',
                    amount: '25000',
                    valid: '2026-12-31',
                  }).success,
                ).toBe(true);
              });
            });

            it('allows a ticket without an assignee', () => {
              expect(
                ticketSchema.safeParse({
                  subject: 'Work issue',
                  project: 'Project One',
                  description: 'Issue details',
                  priority: 'HIGH',
                }).success,
              ).toBe(true);
            });
          });
        });

        it('accepts a task assignment', () => {
          expect(
            taskAssignmentSchema.safeParse({
              task: 'Test Task',
              assignee: 'Employee Name',
              role: 'EMPLOYEE',
              allocated: '8',
              week: '2026-12-07',
            }).success,
          ).toBe(true);
        });

        it('requires a valid task due date', () => {
          expect(
            taskSchema.safeParse({
              title: 'Test Task',
              project: 'Test Project',
              due: 'bad-date',
            }).success,
          ).toBe(false);
        });

        it('requires a valid milestone due date', () => {
          expect(
            milestoneSchema.safeParse({
              name: 'Test Milestone',
              project: 'Test Project',
              due: 'bad-date',
            }).success,
          ).toBe(false);
        });
      });

      it('allows partial updates', () => {
        expect(
          leadUpdateSchema.safeParse({
            status: 'QUALIFIED',
          }).success,
        ).toBe(true);
      });

      it('defaults pagination values', () => {
        expect(leadListSchema.parse({})).toEqual({
          page: 1,
          limit: 50,
        });
      });
    });

    it('rejects invalid time values', () => {
      expect(
        timesheetSchema.safeParse({
          project: 'Client Portal',
          date: '2026-12-11',
          login: '25:00',
          logout: '17:30',
        }).success,
      ).toBe(false);
    });
  });
});
