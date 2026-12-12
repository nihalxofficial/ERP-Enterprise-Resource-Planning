export interface ExpenseItem {
  id: number;
  date: string;
  category: string;
  amount: number;
  paymentMethod: string | null;
  referenceId: string | null;
  note: string | null;
  createdBy: string | null;
  createdAt: string;
}

export interface ExpensesData {
  items: ExpenseItem[];
  totalAmount: number;
  dbConnected: boolean;
}

export interface ExpenseCreateInput {
  date?: string;
  category: string;
  amount: number;
  paymentMethod?: string;
  referenceId?: string;
  note?: string;
  createdBy?: string;
}
export interface ExpenseCategory {
  id: number;
  name: string;
  createdBy: string | null;
  createdAt: string;
}
