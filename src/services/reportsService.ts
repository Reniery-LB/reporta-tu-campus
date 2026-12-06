import type { Report, ReportCategory, ReportStatus } from '../types';
import { apiClient } from './apiClient';

export interface ReportFilters {
  category?: ReportCategory;
  status?: ReportStatus;
  institutionId?: string;
}

export interface ReportPhotoUpload {
  uri: string;
  name?: string;
  type?: string;
}

export interface CreateReportPayload {
  title: string;
  description: string;
  category: ReportCategory;
  location: string;
  photo: ReportPhotoUpload;
}

interface RawReport {
  id?: string | number;
  title?: string;
  description?: string;
  category?: ReportCategory;
  location?: string;
  photoUrl?: string;
  photo?: string;
  imageUrl?: string;
  status?: ReportStatus;
  userId?: string | number;
  authorId?: string | number;
  authorName?: string;
  user?: {
    id?: string | number;
    name?: string;
  };
  institutionId?: string | number;
  createdAt?: string;
  updatedAt?: string;
}

function normalizeReport(raw: RawReport): Report {
  return {
    id: String(raw.id ?? ''),
    title: raw.title ?? '',
    description: raw.description ?? '',
    category: raw.category ?? 'OTHER',
    location: raw.location ?? '',
    photoUrl: raw.photoUrl ?? raw.photo ?? raw.imageUrl ?? '',
    status: raw.status ?? 'PENDING',
    userId: String(raw.userId ?? raw.authorId ?? raw.user?.id ?? ''),
    authorName: raw.authorName ?? raw.user?.name ?? 'Integrante del campus',
    institutionId: String(raw.institutionId ?? ''),
    createdAt: raw.createdAt ?? new Date().toISOString(),
    updatedAt: raw.updatedAt ?? raw.createdAt ?? new Date().toISOString(),
  };
}

function extractReportList(payload: RawReport[] | { data?: RawReport[]; reports?: RawReport[] }): Report[] {
  const list = Array.isArray(payload)
    ? payload
    : (payload.reports ?? payload.data ?? []);
  return list.map(normalizeReport);
}

function extractSingleReport(payload: RawReport | { data?: RawReport; report?: RawReport }): Report {
  const item =
    payload && typeof payload === 'object' && 'report' in payload && payload.report
      ? payload.report
      : payload && typeof payload === 'object' && 'data' in payload && payload.data
        ? payload.data
        : (payload as RawReport);

  return normalizeReport(item);
}

export const reportsService = {
  async getCampusReports(filters?: ReportFilters): Promise<Report[]> {
    const response = await apiClient.get<RawReport[] | { data?: RawReport[]; reports?: RawReport[] }>(
      '/reports',
      {
        query: {
          category: filters?.category,
          status: filters?.status,
          institutionId: filters?.institutionId,
        },
      },
    );

    return extractReportList(response);
  },

  async getMyReports(): Promise<Report[]> {
    const response = await apiClient.get<RawReport[] | { data?: RawReport[]; reports?: RawReport[] }>(
      '/reports/mine',
    );

    return extractReportList(response);
  },

  async getReportById(reportId: string): Promise<Report> {
    const response = await apiClient.get<RawReport | { data?: RawReport; report?: RawReport }>(
      `/reports/${encodeURIComponent(reportId)}`,
    );

    return extractSingleReport(response);
  },

  async createReport(payload: CreateReportPayload): Promise<Report> {
    const formData = new FormData();
    formData.append('title', payload.title.trim());
    formData.append('description', payload.description.trim());
    formData.append('category', payload.category);
    formData.append('location', payload.location.trim());

    const normalizedUri =
      payload.photo.uri.startsWith('file://') ||
      payload.photo.uri.startsWith('content://') ||
      payload.photo.uri.startsWith('http')
        ? payload.photo.uri
        : `file://${payload.photo.uri}`;

    const photoFile = {
      uri: normalizedUri,
      name: payload.photo.name ?? `reporte-${Date.now()}.jpg`,
      type: payload.photo.type ?? 'image/jpeg',
    };
    formData.append('photo', photoFile as unknown as Blob);

    const response = await apiClient.post<RawReport | { data?: RawReport; report?: RawReport }>(
      '/reports',
      formData,
    );

    return extractSingleReport(response);
  },

  async updateReportStatus(reportId: string, status: ReportStatus): Promise<Report> {
    const response = await apiClient.patch<RawReport | { data?: RawReport; report?: RawReport }>(
      `/reports/${encodeURIComponent(reportId)}`,
      { status },
    );

    return extractSingleReport(response);
  },

  async deleteReport(reportId: string): Promise<void> {
    await apiClient.delete(`/reports/${encodeURIComponent(reportId)}`);
  },
};
