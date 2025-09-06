export interface User {
  id: number;
  name: string;
  email: string;
  createdAt?: string;
}

export interface Group {
  id: number;
  name: string;
  currency: string;
  createdBy?: number;
  members?: User[];
  createdAt?: string;
}

export interface Expense {
  id: number;
  description: string;
  amount: number;
  currency: string;
  paidBy: User;
  groupId: number;
  splitType: 'EQUAL' | 'EXACT' | 'PERCENTAGE';
  splitDetails?: { [userId: number]: number };
  createdAt: string;
}

export interface Balance {
  userId: number;
  userName: string;
  netBalance: number;
}

export interface UserBalance {
  totalPaid: number;
  totalOwed: number;
  netBalance: number;
}

export interface UserBalanceWithOthers {
  otherUserId: number;
  otherUserName: string;
  balance: number;
  currency: string;
}

export interface Transaction {
  id: number;
  payerId: number;
  payerName: string;
  receiverId: number;
  receiverName: string;
  amount: number;
  currency: string;
  description: string;
  createdAt: string;
}

export interface SimplifiedDebt {
  from: { id: number; name: string };
  to: { id: number; name: string };
  amount: number;
  currency: string;
}