import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  Timestamp,
  increment,
  runTransaction
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrorHandler';
import { 
  UserProfile, 
  Loan, 
  SavingsAccount, 
  Transaction, 
  Payment, 
  Notification 
} from '../types';

// Members
export async function getMembers() {
  const path = 'users';
  try {
    const q = query(collection(db, path), where('role', '==', 'Member'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ ...doc.data(), uid: doc.id } as UserProfile));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createMember(profile: Omit<UserProfile, 'createdAt'>) {
  const path = `users/${profile.uid}`;
  try {
    const data = {
      ...profile,
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'users', profile.uid), data);
    
    // Initialize savings account
    await setDoc(doc(db, 'savings', profile.uid), {
      userId: profile.uid,
      balance: 0,
      lastTransactionAt: new Date().toISOString()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// Savings
export function subscribeToSavings(userId: string, callback: (savings: SavingsAccount) => void) {
  const path = `savings/${userId}`;
  return onSnapshot(doc(db, 'savings', userId), (doc) => {
    if (doc.exists()) {
      callback(doc.data() as SavingsAccount);
    }
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, path);
  });
}

export async function recordTransaction(transaction: Omit<Transaction, 'timestamp' | 'balanceAfter'>) {
  const path = 'transactions';
  try {
    await runTransaction(db, async (txn) => {
      const savingsRef = doc(db, 'savings', transaction.userId);
      const savingsDoc = await txn.get(savingsRef);
      
      let currentBalance = 0;
      if (savingsDoc.exists()) {
        currentBalance = savingsDoc.data().balance;
      }
      
      const amount = (transaction.type === 'Deposit') ? transaction.amount : -transaction.amount;
      const newBalance = currentBalance + amount;
      
      if (newBalance < 0) throw new Error("Insufficient funds");
      
      const timestamp = new Date().toISOString();
      const transactionData = {
        ...transaction,
        balanceAfter: newBalance,
        timestamp
      };
      
      const newTransactionRef = doc(collection(db, 'transactions'));
      txn.set(newTransactionRef, transactionData);
      
      if (savingsDoc.exists()) {
        txn.update(savingsRef, {
          balance: newBalance,
          lastTransactionAt: timestamp
        });
      } else {
        txn.set(savingsRef, {
          userId: transaction.userId,
          balance: newBalance,
          lastTransactionAt: timestamp
        });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Loans
export async function applyForLoan(loan: Omit<Loan, 'createdAt' | 'status' | 'balance' | 'totalPayable'>) {
  const path = 'loans';
  try {
    const totalPayable = loan.principal * (1 + (loan.interestRate / 100));
    const data = {
      ...loan,
      totalPayable,
      balance: totalPayable,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    await addDoc(collection(db, 'loans'), data);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateLoanStatus(loanId: string, status: 'Approved' | 'Rejected', adminId: string) {
  const path = `loans/${loanId}`;
  try {
    await updateDoc(doc(db, 'loans', loanId), {
      status,
      approvedBy: adminId,
      dueDate: status === 'Approved' ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() : null
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function makePayment(payment: Omit<Payment, 'timestamp'>) {
  const path = 'payments';
  try {
    await runTransaction(db, async (txn) => {
      const loanRef = doc(db, 'loans', payment.loanId);
      const loanDoc = await txn.get(loanRef);
      
      if (!loanDoc.exists()) throw new Error("Loan not found");
      
      const currentBalance = loanDoc.data().balance;
      const newBalance = Math.max(0, currentBalance - payment.amount);
      const isPaid = newBalance === 0;
      
      const timestamp = new Date().toISOString();
      const newPaymentRef = doc(collection(db, 'payments'));
      
      txn.set(newPaymentRef, { ...payment, timestamp });
      txn.update(loanRef, {
        balance: newBalance,
        status: isPaid ? 'Paid' : loanDoc.data().status
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Reports Data
export async function getPersonalStats(userId: string) {
  try {
    const savingsDoc = await getDoc(doc(db, 'savings', userId));
    const loansQuery = query(
      collection(db, 'loans'), 
      where('userId', '==', userId),
      where('status', '==', 'Approved')
    );
    const loansSnapshot = await getDocs(loansQuery);
    
    const personalSavings = savingsDoc.exists() ? savingsDoc.data().balance : 0;
    const activeLoansCount = loansSnapshot.size;
    const totalBalanceDue = loansSnapshot.docs.reduce((acc, d) => acc + d.data().balance, 0);
    
    return {
      personalSavings,
      activeLoansCount,
      totalBalanceDue
    };
  } catch (error) {
    console.error("Personal stats error", error);
    return null;
  }
}

export async function getDashboardStats() {
  try {
    // This is simple for a demo. In production, we'd use aggregation triggers.
    const users = await getDocs(collection(db, 'users'));
    const loans = await getDocs(collection(db, 'loans'));
    const savings = await getDocs(collection(db, 'savings'));
    
    const activeLoans = loans.docs.filter(d => d.data().status === 'Approved');
    const totalSavings = savings.docs.reduce((acc, d) => acc + d.data().balance, 0);
    const totalLoans = activeLoans.reduce((acc, d) => acc + d.data().balance, 0);
    
    return {
      totalMembers: users.size,
      totalSavings,
      totalActiveLoans: activeLoans.length,
      totalLoanValue: totalLoans
    };
  } catch (error) {
    console.error("Stats error", error);
    return null;
  }
}
