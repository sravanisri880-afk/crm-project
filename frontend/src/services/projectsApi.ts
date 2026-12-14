import { api } from './api';
import type { ApiSuccess } from '../types/auth';
import type { ProjectListItem, ProjectListResult, ProjectStats } from '../types/project';

export async function listProjectsRequest(): Promise<ProjectListResult> {
  const response = await api.get<ApiSuccess<ProjectListResult>>('/projects');
  return response.data.data;
}

export async function listProjectManagerOptionsRequest(): Promise<
  Array<{ name: string; role: string }>
> {
  const response = await api.get<
    ApiSuccess<{ managers: Array<{ name: string; role: string }> }>
  >('/projects/manager-options');
  return response.data.data.managers;
}

export async function getProjectStatsRequest(): Promise<ProjectStats> {
  const response = await api.get<ApiSuccess<{ stats: ProjectStats }>>('/projects/statistics');
  return response.data.data.stats;
}

export async function createProjectRequest(
  payload: Record<string, string>,
): Promise<ProjectListItem> {
  const response = await api.post<ApiSuccess<{ project: ProjectListItem }>>('/projects', payload);
  return response.data.data.project;
}

export async function updateProjectRequest(
  id: string,
  payload: Record<string, string>,
): Promise<ProjectListItem> {
  const response = await api.put<ApiSuccess<{ project: ProjectListItem }>>(
    `/projects/${id}`,
    payload,
  );
  return response.data.data.project;
}

export async function deleteProjectRequest(id: string): Promise<void> {
  await api.delete(`/projects/${id}`);
}

export function projectStatsToCards(stats: ProjectStats) {
  return [
    { label: 'Active', value: String(stats.active) },
    { label: 'At risk', value: String(stats.atRisk) },
  ];
}
