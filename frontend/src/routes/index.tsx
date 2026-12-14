import { createBrowserRouter, Navigate } from 'react-router-dom';
import { GuestRoute } from '../components/GuestRoute';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { ROUTES } from '../constants/routes';
import { AuthLayout } from '../layouts/AuthLayout';
import { MainLayout } from '../layouts/MainLayout';
import { PortalLayout } from '../layouts/PortalLayout';
import { ChartOfAccountsPage } from '../pages/ChartOfAccountsPage';
import { CustomReportPage } from '../pages/CustomReportPage';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { HomePage } from '../pages/HomePage';
import { IntegrationsPage } from '../pages/IntegrationsPage';
import { ListModulePage } from '../pages/ListModulePage';
import { LoginPage } from '../pages/LoginPage';
import { ModuleDashboard } from '../pages/ModuleDashboard';
import { MyTimesheetsEntryPage } from '../pages/MyTimesheetsEntryPage';
import { OverviewDashboard } from '../pages/OverviewDashboard';
import { PipelinePage } from '../pages/PipelinePage';
import { PmTimesheetManagementPage } from '../pages/PmTimesheetManagementPage';
import { PortalHomePage } from '../pages/PortalHomePage';
import { ProfilePage } from '../pages/ProfilePage';
import { RegisterPage } from '../pages/RegisterPage';
import { ResetPasswordPage } from '../pages/ResetPasswordPage';
import { RolesPage } from '../pages/RolesPage';
import { SettingsPage } from '../pages/SettingsPage';
import { TimesheetApprovalsPage } from '../pages/TimesheetApprovalsPage';
import { WorkflowsPage } from '../pages/WorkflowsPage';

export const router = createBrowserRouter([
  {
    path: ROUTES.HOME,
    element: <HomePage />,
  },
  {
    element: <AuthLayout />,
    children: [
      { path: ROUTES.VERIFY_EMAIL, element: <Navigate to={ROUTES.LOGIN} replace /> },
      {
        element: <GuestRoute />,
        children: [
          { path: ROUTES.LOGIN, element: <LoginPage /> },
          { path: ROUTES.REGISTER, element: <RegisterPage /> },
          { path: ROUTES.FORGOT_PASSWORD, element: <ForgotPasswordPage /> },
          { path: ROUTES.RESET_PASSWORD, element: <ResetPasswordPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { path: ROUTES.DASHBOARD, element: <OverviewDashboard /> },
          { path: ROUTES.CRM_LEADS, element: <ListModulePage moduleId="leads" /> },
          { path: ROUTES.CRM_CUSTOMERS, element: <ListModulePage moduleId="customers" /> },
          { path: ROUTES.CRM_OPPORTUNITIES, element: <ListModulePage moduleId="opportunities" /> },
          { path: ROUTES.CRM_FOLLOW_UPS, element: <ListModulePage moduleId="followUps" /> },
          { path: ROUTES.CRM_QUOTATIONS, element: <ListModulePage moduleId="quotations" /> },
          { path: ROUTES.CRM_PIPELINE, element: <PipelinePage /> },
          { path: ROUTES.CRM_REPORTS, element: <ModuleDashboard kind="sales" /> },
          { path: ROUTES.PM_PROJECTS, element: <ListModulePage moduleId="projects" /> },
          { path: ROUTES.PM_TASKS, element: <ListModulePage moduleId="tasks" /> },
          { path: ROUTES.PM_ASSIGNMENTS, element: <ListModulePage moduleId="taskAssignments" /> },
          { path: ROUTES.PM_TIMESHEETS, element: <ListModulePage moduleId="timesheets" /> },
          { path: ROUTES.PM_TIMESHEET_MANAGEMENT, element: <Navigate to={ROUTES.MY_TIMESHEETS} replace /> },
          { path: ROUTES.PM_TEAM_TIMESHEET, element: <Navigate to={ROUTES.MY_TEAM_TIMESHEET} replace /> },
          { path: ROUTES.PM_MILESTONES, element: <ListModulePage moduleId="milestones" /> },
          { path: ROUTES.PM_GANTT, element: <Navigate to={ROUTES.DASHBOARD} replace /> },
          { path: ROUTES.PM_REPORTS, element: <ModuleDashboard kind="projects" /> },
          { path: ROUTES.HR_EMPLOYEES, element: <ListModulePage moduleId="employees" /> },
          { path: ROUTES.HR_DEPARTMENTS, element: <ListModulePage moduleId="departments" /> },
          { path: ROUTES.HR_ATTENDANCE, element: <ListModulePage moduleId="attendance" /> },
          { path: ROUTES.HR_LEAVE, element: <ListModulePage moduleId="leave" /> },
          { path: ROUTES.HR_PAYROLL, element: <ListModulePage moduleId="payroll" /> },
          { path: ROUTES.HR_SALARY_SLIPS, element: <ListModulePage moduleId="salarySlips" /> },
          { path: ROUTES.HR_RECRUITMENT, element: <ListModulePage moduleId="recruitment" /> },
          { path: ROUTES.HR_REPORTS, element: <ModuleDashboard kind="hr" /> },
          { path: ROUTES.FIN_ACCOUNTS, element: <ChartOfAccountsPage /> },
          { path: ROUTES.FIN_INVOICES, element: <ListModulePage moduleId="invoices" /> },
          { path: ROUTES.FIN_PURCHASES, element: <ListModulePage moduleId="purchases" /> },
          { path: ROUTES.FIN_VENDORS, element: <ListModulePage moduleId="vendors" /> },
          { path: ROUTES.FIN_PAYMENTS, element: <ListModulePage moduleId="payments" /> },
          { path: ROUTES.FIN_EXPENSES, element: <ListModulePage moduleId="expenses" /> },
          { path: ROUTES.FIN_BANKING, element: <ListModulePage moduleId="banking" /> },
          { path: ROUTES.FIN_REPORTS, element: <ModuleDashboard kind="finance" /> },
          { path: ROUTES.HD_TICKETS, element: <ListModulePage moduleId="tickets" /> },
          { path: ROUTES.HD_ASSIGNMENTS, element: <ListModulePage moduleId="ticketAssignments" /> },
          { path: ROUTES.HD_SLA, element: <Navigate to={ROUTES.DASHBOARD} replace /> },
          { path: ROUTES.HD_KNOWLEDGE, element: <Navigate to={ROUTES.DASHBOARD} replace /> },
          { path: ROUTES.AM_ASSETS, element: <ListModulePage moduleId="assets" /> },
          { path: ROUTES.AM_ASSIGNMENTS, element: <ListModulePage moduleId="assetAssignments" /> },
          { path: ROUTES.AM_MAINTENANCE, element: <ListModulePage moduleId="maintenance" /> },
          { path: ROUTES.AM_WARRANTY, element: <ListModulePage moduleId="warranty" /> },
          { path: ROUTES.AM_LICENSES, element: <ListModulePage moduleId="licenses" /> },
          { path: ROUTES.DOC_CONTRACTS, element: <ListModulePage moduleId="contracts" /> },
          { path: ROUTES.DOC_POLICIES, element: <Navigate to={ROUTES.DASHBOARD} replace /> },
          { path: ROUTES.DOC_OFFERS, element: <ListModulePage moduleId="offers" /> },
          { path: ROUTES.DOC_STORAGE, element: <Navigate to={ROUTES.DASHBOARD} replace /> },
          { path: ROUTES.REPORTS, element: <Navigate to={ROUTES.REPORTS_SALES} replace /> },
          { path: ROUTES.REPORTS_SALES, element: <ModuleDashboard kind="sales" /> },
          { path: ROUTES.REPORTS_PROJECTS, element: <ModuleDashboard kind="projects" /> },
          { path: ROUTES.REPORTS_HR, element: <ModuleDashboard kind="hr" /> },
          { path: ROUTES.REPORTS_FINANCE, element: <ModuleDashboard kind="finance" /> },
          { path: ROUTES.REPORTS_CUSTOM, element: <CustomReportPage /> },
          { path: ROUTES.ADMIN_USERS, element: <ListModulePage moduleId="users" /> },
          { path: ROUTES.ADMIN_ROLES, element: <RolesPage /> },
          { path: ROUTES.ADMIN_WORKFLOWS, element: <WorkflowsPage /> },
          { path: ROUTES.ADMIN_FIELDS, element: <ListModulePage moduleId="customFields" /> },
          { path: ROUTES.ADMIN_INTEGRATIONS, element: <IntegrationsPage /> },
          { path: ROUTES.ADMIN_SETTINGS, element: <SettingsPage /> },
          { path: ROUTES.ADMIN_AUDIT, element: <ListModulePage moduleId="audit" /> },
          { path: ROUTES.MY_TASKS, element: <ListModulePage moduleId="myTasks" /> },
          { path: ROUTES.MY_TIMESHEETS, element: <MyTimesheetsEntryPage /> },
          { path: ROUTES.MY_TEAM_TIMESHEET, element: <PmTimesheetManagementPage /> },
          { path: ROUTES.MY_TIMESHEET_APPROVALS, element: <TimesheetApprovalsPage /> },
          { path: ROUTES.MY_LEAVE, element: <ListModulePage moduleId="myLeave" /> },
          { path: ROUTES.PROFILE, element: <ProfilePage /> },
          { path: ROUTES.LEADS, element: <Navigate to={ROUTES.CRM_LEADS} replace /> },
          { path: ROUTES.CLIENTS, element: <Navigate to={ROUTES.CRM_CUSTOMERS} replace /> },
          { path: ROUTES.SALES, element: <Navigate to={ROUTES.CRM_PIPELINE} replace /> },
          { path: ROUTES.RECRUITMENT, element: <Navigate to={ROUTES.HR_RECRUITMENT} replace /> },
          { path: ROUTES.PROJECTS, element: <Navigate to={ROUTES.PM_PROJECTS} replace /> },
          { path: ROUTES.TASKS, element: <Navigate to={ROUTES.PM_TASKS} replace /> },
          { path: ROUTES.SETTINGS, element: <Navigate to={ROUTES.ADMIN_SETTINGS} replace /> },
        ],
      },
      {
        element: <PortalLayout />,
        children: [
          { path: ROUTES.PORTAL, element: <PortalHomePage /> },
          { path: ROUTES.PORTAL_TICKETS, element: <ListModulePage moduleId="portalTickets" /> },
          { path: ROUTES.PORTAL_INVOICES, element: <ListModulePage moduleId="portalInvoices" /> },
          { path: ROUTES.PORTAL_PROJECTS, element: <ListModulePage moduleId="portalProjects" /> },
        ],
      },
    ],
  },
]);
