import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type {
  CustomReportPreviewParams,
  CustomReportPreviewResult,
} from '../types/customReport';

export async function getCustomReportPreview(
  params: CustomReportPreviewParams,
): Promise<CustomReportPreviewResult> {
  const response = await api.get<ApiSuccess<CustomReportPreviewResult>>(
    '/reports/custom/preview',
    {
      params: {
        module: params.module,
        ...(params.contains !== undefined && params.contains.trim() !== ''
          ? { contains: params.contains.trim() }
          : {}),
        ...(params.search !== undefined && params.search.trim() !== ''
          ? { search: params.search.trim() }
          : {}),
        page: params.page ?? 1,
        limit: params.limit ?? 50,
        ...(params.sortBy ? { sortBy: params.sortBy } : {}),
        ...(params.sortOrder ? { sortOrder: params.sortOrder } : {}),
      },
    },
  );
  return response.data.data;
}
