export type ReportStatus = 'PENDING' | 'IN_PROGRESS' | 'RESOLVED';

export type ReportCategory =
  | 'LIGHTING'
  | 'WATER_LEAK'
  | 'FURNITURE'
  | 'CLASSROOM'
  | 'CLEANING'
  | 'OTHER';

export interface Institution {
  id: string;
  name: string;
  shortName?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  institutionId: string;
  institutionName: string;
  createdAt: string;
}

export interface Report {
  id: string;
  title: string;
  description: string;
  category: ReportCategory;
  location: string;
  photoUrl: string;
  status: ReportStatus;
  userId: string;
  authorName: string;
  institutionId: string;
  createdAt: string;
  updatedAt: string;
}
