export type Priority = "low" | "medium" | "high";
export type Status = "todo" | "in_progress" | "done";
export type SortField =
  | "created_at"
  | "-created_at"
  | "due_date"
  | "-due_date"
  | "priority"
  | "-priority"
  | "title"
  | "-title";

export interface User {
  id: number;
  email: string;
  created_at: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  subject: string;
  due_date: string | null;
  priority: Priority;
  status: Status;
  created_at: string;
  updated_at: string;
}

export interface TaskInput {
  title: string;
  description: string;
  subject: string;
  due_date: string | null;
  priority: Priority;
  status: Status;
}

export interface TaskPage {
  items: Task[];
  page: number;
  per_page: number;
  total: number;
  pages: number;
}

export interface Summary {
  total: number;
  by_status: Record<Status, number>;
  overdue: number;
}

export interface TaskFilters {
  q?: string;
  status?: Status | "";
  priority?: Priority | "";
  subject?: string;
  due_from?: string;
  due_to?: string;
  overdue?: boolean;
  sort?: SortField;
  page?: number;
  per_page?: number;
}
