import AccessTimeOutlined from '@mui/icons-material/AccessTimeOutlined';
import AccountBalanceOutlined from '@mui/icons-material/AccountBalanceOutlined';
import AccountBalanceWalletOutlined from '@mui/icons-material/AccountBalanceWalletOutlined';
import AccountTreeOutlined from '@mui/icons-material/AccountTreeOutlined';
import AdminPanelSettingsOutlined from '@mui/icons-material/AdminPanelSettingsOutlined';
import ApartmentOutlined from '@mui/icons-material/ApartmentOutlined';
import AssessmentOutlined from '@mui/icons-material/AssessmentOutlined';
import AssignmentIndOutlined from '@mui/icons-material/AssignmentIndOutlined';
import AssignmentTurnedInOutlined from '@mui/icons-material/AssignmentTurnedInOutlined';
import BarChartOutlined from '@mui/icons-material/BarChartOutlined';
import BeachAccessOutlined from '@mui/icons-material/BeachAccessOutlined';
import BuildOutlined from '@mui/icons-material/BuildOutlined';
import BusinessOutlined from '@mui/icons-material/BusinessOutlined';
import CampaignOutlined from '@mui/icons-material/CampaignOutlined';
import ConfirmationNumberOutlined from '@mui/icons-material/ConfirmationNumberOutlined';
import CloudOutlined from '@mui/icons-material/CloudOutlined';
import DashboardCustomizeOutlined from '@mui/icons-material/DashboardCustomizeOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import DevicesOutlined from '@mui/icons-material/DevicesOutlined';
import EmojiEventsOutlined from '@mui/icons-material/EmojiEventsOutlined';
import EventOutlined from '@mui/icons-material/EventOutlined';
import ExtensionOutlined from '@mui/icons-material/ExtensionOutlined';
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined';
import FlagOutlined from '@mui/icons-material/FlagOutlined';
import FolderSpecialOutlined from '@mui/icons-material/FolderSpecialOutlined';
import GroupsOutlined from '@mui/icons-material/GroupsOutlined';
import HandshakeOutlined from '@mui/icons-material/HandshakeOutlined';
import HistoryOutlined from '@mui/icons-material/HistoryOutlined';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import LaptopMacOutlined from '@mui/icons-material/LaptopMacOutlined';
import LocalShippingOutlined from '@mui/icons-material/LocalShippingOutlined';
import LocalOfferOutlined from '@mui/icons-material/LocalOfferOutlined';
import ManageAccountsOutlined from '@mui/icons-material/ManageAccountsOutlined';
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined';
import MoneyOffOutlined from '@mui/icons-material/MoneyOffOutlined';
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined';
import PersonAddAltOutlined from '@mui/icons-material/PersonAddAltOutlined';
import PersonOutlined from '@mui/icons-material/PersonOutlined';
import PersonSearchOutlined from '@mui/icons-material/PersonSearchOutlined';
import PieChartOutlined from '@mui/icons-material/PieChartOutlined';
import PolicyOutlined from '@mui/icons-material/PolicyOutlined';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import RequestQuoteOutlined from '@mui/icons-material/RequestQuoteOutlined';
import SecurityOutlined from '@mui/icons-material/SecurityOutlined';
import SettingsOutlined from '@mui/icons-material/SettingsOutlined';
import ShoppingCartOutlined from '@mui/icons-material/ShoppingCartOutlined';
import SpaceDashboardOutlined from '@mui/icons-material/SpaceDashboardOutlined';
import SpeedOutlined from '@mui/icons-material/SpeedOutlined';
import SupportAgentOutlined from '@mui/icons-material/SupportAgentOutlined';
import TaskAltOutlined from '@mui/icons-material/TaskAltOutlined';
import TimelineOutlined from '@mui/icons-material/TimelineOutlined';
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined';
import TuneOutlined from '@mui/icons-material/TuneOutlined';
import VerifiedOutlined from '@mui/icons-material/VerifiedOutlined';
import ViewKanbanOutlined from '@mui/icons-material/ViewKanbanOutlined';
import VpnKeyOutlined from '@mui/icons-material/VpnKeyOutlined';
import WorkOutlineOutlined from '@mui/icons-material/WorkOutlineOutlined';
import BadgeOutlined from '@mui/icons-material/BadgeOutlined';
import type { ComponentType } from 'react';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import { ROUTES } from '../constants/routes';
import type { NavIconKey } from '../constants/navigation';

type AppIcon = ComponentType<SvgIconProps>;

export const GROUP_ICONS: Record<NavIconKey, AppIcon> = {
  dashboard: SpaceDashboardOutlined,
  crm: HandshakeOutlined,
  pm: AccountTreeOutlined,
  hr: BadgeOutlined,
  finance: AccountBalanceOutlined,
  helpdesk: SupportAgentOutlined,
  assets: DevicesOutlined,
  documents: FolderSpecialOutlined,
  reports: AssessmentOutlined,
  admin: AdminPanelSettingsOutlined,
  me: PersonOutlined,
  portal: HomeOutlined,
};

export const GROUP_COLORS: Record<NavIconKey, string> = {
  dashboard: '#38bdf8',
  crm: '#34d399',
  pm: '#a78bfa',
  hr: '#fb7185',
  finance: '#fbbf24',
  helpdesk: '#60a5fa',
  assets: '#2dd4bf',
  documents: '#c084fc',
  reports: '#f472b6',
  admin: '#94a3b8',
  me: '#67e8f9',
  portal: '#86efac',
};

export const ROUTE_ICONS: Record<string, AppIcon> = {
  [ROUTES.DASHBOARD]: SpaceDashboardOutlined,
  [ROUTES.CRM_LEADS]: PersonSearchOutlined,
  [ROUTES.CRM_CUSTOMERS]: BusinessOutlined,
  [ROUTES.CRM_OPPORTUNITIES]: EmojiEventsOutlined,
  [ROUTES.CRM_FOLLOW_UPS]: EventOutlined,
  [ROUTES.CRM_QUOTATIONS]: RequestQuoteOutlined,
  [ROUTES.CRM_PIPELINE]: ViewKanbanOutlined,
  [ROUTES.CRM_REPORTS]: TrendingUpOutlined,
  [ROUTES.PM_PROJECTS]: WorkOutlineOutlined,
  [ROUTES.PM_TASKS]: TaskAltOutlined,
  [ROUTES.PM_ASSIGNMENTS]: AssignmentIndOutlined,
  [ROUTES.PM_TIMESHEETS]: AccessTimeOutlined,
  [ROUTES.PM_TIMESHEET_MANAGEMENT]: AccessTimeOutlined,
  [ROUTES.PM_TEAM_TIMESHEET]: FactCheckOutlined,
  [ROUTES.PM_MILESTONES]: FlagOutlined,
  [ROUTES.PM_GANTT]: TimelineOutlined,
  [ROUTES.PM_REPORTS]: BarChartOutlined,
  [ROUTES.HR_EMPLOYEES]: GroupsOutlined,
  [ROUTES.HR_DEPARTMENTS]: ApartmentOutlined,
  [ROUTES.HR_ATTENDANCE]: FactCheckOutlined,
  [ROUTES.HR_LEAVE]: BeachAccessOutlined,
  [ROUTES.HR_PAYROLL]: PaymentsOutlined,
  [ROUTES.HR_SALARY_SLIPS]: ReceiptLongOutlined,
  [ROUTES.HR_RECRUITMENT]: PersonAddAltOutlined,
  [ROUTES.HR_REPORTS]: PieChartOutlined,
  [ROUTES.FIN_ACCOUNTS]: AccountBalanceOutlined,
  [ROUTES.FIN_INVOICES]: DescriptionOutlined,
  [ROUTES.FIN_PURCHASES]: ShoppingCartOutlined,
  [ROUTES.FIN_PAYMENTS]: AccountBalanceWalletOutlined,
  [ROUTES.FIN_EXPENSES]: MoneyOffOutlined,
  [ROUTES.FIN_BANKING]: AccountBalanceWalletOutlined,
  [ROUTES.FIN_REPORTS]: AssessmentOutlined,
  [ROUTES.HD_TICKETS]: ConfirmationNumberOutlined,
  [ROUTES.HD_ASSIGNMENTS]: AssignmentTurnedInOutlined,
  [ROUTES.HD_SLA]: SpeedOutlined,
  [ROUTES.HD_KNOWLEDGE]: MenuBookOutlined,
  [ROUTES.AM_ASSETS]: LaptopMacOutlined,
  [ROUTES.AM_ASSIGNMENTS]: AssignmentIndOutlined,
  [ROUTES.AM_MAINTENANCE]: BuildOutlined,
  [ROUTES.AM_WARRANTY]: VerifiedOutlined,
  [ROUTES.AM_LICENSES]: VpnKeyOutlined,
  [ROUTES.DOC_CONTRACTS]: DescriptionOutlined,
  [ROUTES.DOC_POLICIES]: PolicyOutlined,
  [ROUTES.DOC_OFFERS]: LocalOfferOutlined,
  [ROUTES.DOC_STORAGE]: CloudOutlined,
  [ROUTES.REPORTS_SALES]: TrendingUpOutlined,
  [ROUTES.REPORTS_PROJECTS]: TimelineOutlined,
  [ROUTES.REPORTS_HR]: GroupsOutlined,
  [ROUTES.REPORTS_FINANCE]: AccountBalanceOutlined,
  [ROUTES.REPORTS_CUSTOM]: DashboardCustomizeOutlined,
  [ROUTES.ADMIN_USERS]: ManageAccountsOutlined,
  [ROUTES.ADMIN_ROLES]: SecurityOutlined,
  [ROUTES.ADMIN_WORKFLOWS]: AccountTreeOutlined,
  [ROUTES.ADMIN_FIELDS]: TuneOutlined,
  [ROUTES.ADMIN_INTEGRATIONS]: ExtensionOutlined,
  [ROUTES.ADMIN_SETTINGS]: SettingsOutlined,
  [ROUTES.ADMIN_AUDIT]: HistoryOutlined,
  [ROUTES.MY_TASKS]: TaskAltOutlined,
  [ROUTES.MY_TIMESHEETS]: AccessTimeOutlined,
  [ROUTES.MY_TEAM_TIMESHEET]: FactCheckOutlined,
  [ROUTES.MY_TIMESHEET_APPROVALS]: FactCheckOutlined,
  [ROUTES.MY_LEAVE]: BeachAccessOutlined,
  [ROUTES.PROFILE]: PersonOutlined,
  [ROUTES.PORTAL]: HomeOutlined,
  [ROUTES.PORTAL_TICKETS]: ConfirmationNumberOutlined,
  [ROUTES.PORTAL_INVOICES]: ReceiptLongOutlined,
  [ROUTES.PORTAL_PROJECTS]: WorkOutlineOutlined,
};

export const MODULE_ICONS: Record<string, AppIcon> = {
  leads: PersonSearchOutlined,
  customers: BusinessOutlined,
  opportunities: EmojiEventsOutlined,
  followUps: EventOutlined,
  quotations: RequestQuoteOutlined,
  projects: WorkOutlineOutlined,
  tasks: TaskAltOutlined,
  taskAssignments: AssignmentIndOutlined,
  timesheets: AccessTimeOutlined,
  milestones: FlagOutlined,
  employees: GroupsOutlined,
  departments: ApartmentOutlined,
  attendance: FactCheckOutlined,
  leave: BeachAccessOutlined,
  payroll: PaymentsOutlined,
  salarySlips: ReceiptLongOutlined,
  recruitment: PersonAddAltOutlined,
  invoices: DescriptionOutlined,
  purchases: ShoppingCartOutlined,
  vendors: LocalShippingOutlined,
  payments: AccountBalanceWalletOutlined,
  expenses: MoneyOffOutlined,
  banking: AccountBalanceWalletOutlined,
  tickets: ConfirmationNumberOutlined,
  ticketAssignments: AssignmentTurnedInOutlined,
  sla: SpeedOutlined,
  assets: LaptopMacOutlined,
  assetAssignments: AssignmentIndOutlined,
  maintenance: BuildOutlined,
  warranty: VerifiedOutlined,
  licenses: VpnKeyOutlined,
  contracts: DescriptionOutlined,
  policies: PolicyOutlined,
  offers: LocalOfferOutlined,
  users: ManageAccountsOutlined,
  customFields: TuneOutlined,
  audit: HistoryOutlined,
  myTasks: TaskAltOutlined,
  myTimesheets: AccessTimeOutlined,
  myLeave: BeachAccessOutlined,
  portalTickets: ConfirmationNumberOutlined,
  portalInvoices: ReceiptLongOutlined,
  portalProjects: WorkOutlineOutlined,
};

export function iconForPath(path: string): AppIcon {
  return ROUTE_ICONS[path] ?? CampaignOutlined;
}
