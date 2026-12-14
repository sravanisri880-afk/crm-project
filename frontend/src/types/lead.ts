export interface LeadListItem {
  id: string;
  _id: string;
  leadId: string;
  name: string;
  contactPerson: string;
  company: string;
  companyName: string;
  email: string;
  phone: string;
  website: string;
  industry: string;
  location: string;
  source: string;
  customer: string;
  customerId: string;
  owner: string;
  assignedTo: string;
  status: string;
  priority: string;
  value: string;
  expectedValue: number;
  nextFollowUp: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeadStats {
  openLeads: number;
  qualified: number;
  pipelineValue: number;
  pipelineValueLabel: string;
}

export interface LeadListResult {
  leads: LeadListItem[];
  total: number;
  page: number;
  limit: number;
  stats: LeadStats;
}
