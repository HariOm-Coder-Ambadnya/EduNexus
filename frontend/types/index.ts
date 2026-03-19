export type UserRole = 'ADMIN' | 'STUDENT';

export type ResourceType = 'NOTES' | 'PREVIOUS_YEAR_PAPER' | 'REFERENCE_LINK';

export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
  id: number;
  firebaseUid: string;
  email: string;
  displayName?: string;
  photoUrl?: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface Resource {
  id: number;
  title: string;
  description?: string;
  semester: number;
  subject: string;
  type: ResourceType;
  fileUrl: string;
  externalLink?: string;
  status: ApprovalStatus;
  uploadedByEmail: string;
  uploadedByUid: string;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceRequest {
  title: string;
  description?: string;
  semester: number;
  subject: string;
  type: ResourceType;
  fileUrl: string;
  externalLink?: string;
}

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: UserRole;
}

export const SUBJECTS_BY_SEMESTER: Record<number, string[]> = {
  1: ['Mathematics I', 'Physics', 'Engineering Chemistry', 'Programming Fundamentals', 'English Communication'],
  2: ['Mathematics II', 'Data Structures', 'Digital Electronics', 'Environmental Science', 'Engineering Graphics'],
  3: ['Mathematics III', 'Object Oriented Programming', 'Computer Organization', 'Discrete Mathematics', 'Economics'],
  4: ['Operating Systems', 'Database Management', 'Software Engineering', 'Theory of Computation', 'Microprocessors'],
  5: ['Computer Networks', 'Algorithm Design', 'Compiler Design', 'Web Technologies', 'Elective I'],
  6: ['Distributed Systems', 'Machine Learning', 'Cloud Computing', 'Information Security', 'Elective II'],
  7: ['Artificial Intelligence', 'Big Data Analytics', 'Mobile Computing', 'Project Management', 'Elective III'],
  8: ['Project Work', 'Seminar', 'Elective IV', 'Professional Ethics', 'Industry Internship'],
};

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  NOTES: 'Notes',
  PREVIOUS_YEAR_PAPER: 'PYQ',
  REFERENCE_LINK: 'Reference',
};
