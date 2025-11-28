export interface User {
  id: string;
  email: string;
  full_name: string;
  password?: string; // In a real app, never store/return plain text password
  first_login: boolean;
  created_at: string;
}

export enum ClientStatus {
  ACTIVE = 'Active',
  INACTIVE = 'Inactive',
  LEAD = 'Lead',
}

export enum ClientPaymentStatus {
  VERIFIED = 'Verified',
  PENDING = 'Pending',
  OVERDUE = 'Overdue',
}

export interface Client {
  id: string;
  user_id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: ClientStatus;
  payment_status: ClientPaymentStatus;
  created_at: string;
}

export enum ProjectStatus {
  NOT_STARTED = 'Not Started',
  IN_PROGRESS = 'In Progress',
  UNDER_REVIEW = 'Under Review',
  COMPLETED = 'Completed',
}

export enum PaymentStatus {
  UNPAID = 'Unpaid',
  PARTIALLY_PAID = 'Partially Paid',
  PAID = 'Paid',
}

export interface Project {
  id: string;
  user_id: string;
  client_id: string;
  project_name: string;
  description: string;
  amount: number;
  start_date: string;
  deadline: string;
  status: ProjectStatus;
  payment_status: PaymentStatus;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  pendingPayments: number;
  completedProjects: number;
}