export interface CustomFieldListItem {
  id: string;
  _id: string;
  fieldCode: string;
  module: string;
  name: string;
  fieldKey: string;
  type: string;
  fieldType: string;
  required: string;
  requiredValue: boolean;
  options: string[] | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomFieldStats {
  definedFields: number;
}

export interface CustomFieldListResult {
  customFields: CustomFieldListItem[];
  total: number;
  page: number;
  limit: number;
  stats: CustomFieldStats;
}
