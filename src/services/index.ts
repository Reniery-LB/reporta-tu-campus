export { apiClient, apiRequest, setApiAuthToken, setUnauthorizedHandler } from './apiClient';
export type { ApiRequestOptions, HttpMethod } from './apiClient';
export {
  ApiError,
  extractServerMessage,
  getDefaultErrorMessage,
  getErrorMessage,
  mapStatusToErrorCode,
} from './apiError';
export type { ApiErrorCode, ApiErrorOptions } from './apiError';
export { authService } from './authService';
export { reportsService } from './reportsService';
export type { CreateReportPayload, ReportFilters, ReportPhotoUpload } from './reportsService';
export { sessionStorage } from './sessionStorage';
export type { StoredSession } from './sessionStorage';
