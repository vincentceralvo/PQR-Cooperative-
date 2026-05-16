export type UserRole = 'Manager' | 'Treasurer' | 'Clerical Staff' | 'Member';
export type AccountStatus = 'Active' | 'Pending' | 'Suspended';
export type LoanStatus = 'Pending' | 'Approved' | 'Rejected' | 'Paid' | 'Defaulted';
export type TransactionType = 'Deposit' | 'Withdrawal';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  memberId?: string;
  phone?: string;
  address?: string;
  accountStatus: AccountStatus;
  photoUrl?: string;
  createdAt: string;
}

export interface SavingsAccount {
  userId: string;
  balance: number;
  lastTransactionAt: string;
}

export interface Transaction {
  id?: string;
  userId: string;
  type: TransactionType;
  amount: number;
  balanceAfter: number;
  description: string;
  timestamp: string;
}

export interface Loan {
  id?: string;
  userId: string;
  principal: number;
  interestRate: number;
  termMonths: number;
  totalPayable: number;
  balance: number;
  status: LoanStatus;
  purpose: string;
  dueDate?: string;
  createdAt: string;
  approvedBy?: string;
}

export interface Payment {
  id?: string;
  loanId: string;
  userId: string;
  amount: number;
  timestamp: string;
}

export interface Notification {
  id?: string;
  userId: string;
  title: string;
  content: string;
  type: 'PaymentDue' | 'Approval' | 'System';
  isRead: boolean;
  createdAt: string;
}
