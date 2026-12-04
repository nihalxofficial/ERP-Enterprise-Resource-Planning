export interface ReminderItem {
  id: number;
  type: string;
  referenceId: string | null;
  dueAt: string;
  status: "pending" | "done" | "dismissed";
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RemindersData {
  items: ReminderItem[];
  dbConnected: boolean;
}

export interface ReminderCreateInput {
  type: string;
  referenceId?: string;
  dueAt: string;
  note?: string;
}