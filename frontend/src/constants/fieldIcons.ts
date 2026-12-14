import AccessTimeOutlined from '@mui/icons-material/AccessTimeOutlined';
import ApartmentOutlined from '@mui/icons-material/ApartmentOutlined';
import AttachMoneyOutlined from '@mui/icons-material/AttachMoneyOutlined';
import BadgeOutlined from '@mui/icons-material/BadgeOutlined';
import BusinessOutlined from '@mui/icons-material/BusinessOutlined';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
import CategoryOutlined from '@mui/icons-material/CategoryOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import EmailOutlined from '@mui/icons-material/EmailOutlined';
import FlagOutlined from '@mui/icons-material/FlagOutlined';
import LabelOutlined from '@mui/icons-material/LabelOutlined';
import NotesOutlined from '@mui/icons-material/NotesOutlined';
import NumbersOutlined from '@mui/icons-material/NumbersOutlined';
import PersonOutlined from '@mui/icons-material/PersonOutlined';
import PhoneOutlined from '@mui/icons-material/PhoneOutlined';
import PriorityHighOutlined from '@mui/icons-material/PriorityHighOutlined';
import SourceOutlined from '@mui/icons-material/SourceOutlined';
import SubjectOutlined from '@mui/icons-material/SubjectOutlined';
import TagOutlined from '@mui/icons-material/TagOutlined';
import WorkOutlineOutlined from '@mui/icons-material/WorkOutlineOutlined';
import type { ComponentType } from 'react';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import { isDateField } from '../utils/dateFields';

type AppIcon = ComponentType<SvgIconProps>;

const FIELD_ICON_MAP: Record<string, AppIcon> = {
  name: BadgeOutlined,
  title: SubjectOutlined,
  subject: SubjectOutlined,
  customer: BusinessOutlined,
  company: BusinessOutlined,
  email: EmailOutlined,
  phone: PhoneOutlined,
  mobile: PhoneOutlined,
  amount: AttachMoneyOutlined,
  value: AttachMoneyOutlined,
  salary: AttachMoneyOutlined,
  budget: AttachMoneyOutlined,
  status: FlagOutlined,
  stage: FlagOutlined,
  priority: PriorityHighOutlined,
  department: ApartmentOutlined,
  designation: WorkOutlineOutlined,
  role: BadgeOutlined,
  owner: PersonOutlined,
  assignee: PersonOutlined,
  assignedTo: PersonOutlined,
  manager: PersonOutlined,
  source: SourceOutlined,
  type: CategoryOutlined,
  category: CategoryOutlined,
  description: NotesOutlined,
  notes: NotesOutlined,
  remarks: NotesOutlined,
  date: CalendarMonthOutlined,
  due: CalendarMonthOutlined,
  dueDate: CalendarMonthOutlined,
  close: CalendarMonthOutlined,
  startDate: CalendarMonthOutlined,
  end: CalendarMonthOutlined,
  endDate: CalendarMonthOutlined,
  from: CalendarMonthOutlined,
  to: CalendarMonthOutlined,
  until: CalendarMonthOutlined,
  valid: CalendarMonthOutlined,
  expires: CalendarMonthOutlined,
  renews: CalendarMonthOutlined,
  joinedOn: CalendarMonthOutlined,
  hours: AccessTimeOutlined,
  login: AccessTimeOutlined,
  logout: AccessTimeOutlined,
  code: TagOutlined,
  id: NumbersOutlined,
  sku: TagOutlined,
  label: LabelOutlined,
  project: WorkOutlineOutlined,
  invoice: DescriptionOutlined,
};

export function iconForField(fieldName: string, fieldLabel = ''): AppIcon {
  if (isDateField(fieldName, fieldLabel)) {
    return CalendarMonthOutlined;
  }
  return FIELD_ICON_MAP[fieldName] ?? DescriptionOutlined;
}
