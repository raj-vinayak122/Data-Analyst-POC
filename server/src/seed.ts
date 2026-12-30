import { DatabaseSync } from 'node:sqlite';
import { schemaSql } from './schema';

type Segment = 'RETAIL' | 'SME' | 'CORPORATE';
type ApplicationStatus = 'APPROVED' | 'REJECTED' | 'PENDING';

type BranchSeed = { id: number; name: string; city: string };
type CustomerSeed = { id: number; name: string; segment: Segment; branchId: number };
type ApplicationSeed = {
  customerId: number;
  branchId: number;
  status: ApplicationStatus;
  submittedAt: string;
};
type TransactionSeed = {
  customerId: number;
  branchId: number;
  amount: number;
  transactedAt: string;
};

const branches: BranchSeed[] = [
  { id: 1, name: 'Harbour', city: 'Auckland' },
  { id: 2, name: 'Central', city: 'Wellington' },
  { id: 3, name: 'Airport', city: 'Christchurch' },
  { id: 4, name: 'Riverside', city: 'Hamilton' },
];

const customers: CustomerSeed[] = [
  { id: 1, name: 'Amina Shah', segment: 'RETAIL', branchId: 1 },
  { id: 2, name: 'Leo Martin', segment: 'SME', branchId: 1 },
  { id: 3, name: 'Northwind Tools', segment: 'SME', branchId: 2 },
  { id: 4, name: 'Maya Chen', segment: 'RETAIL', branchId: 2 },
  { id: 5, name: 'Orbit Logistics', segment: 'CORPORATE', branchId: 3 },
  { id: 6, name: 'Priya Nair', segment: 'RETAIL', branchId: 3 },
  { id: 7, name: 'Sam Cole', segment: 'SME', branchId: 4 },
  { id: 8, name: 'Helena Vos', segment: 'CORPORATE', branchId: 4 },
  { id: 9, name: 'Jonah Blake', segment: 'RETAIL', branchId: 1 },
  { id: 10, name: 'Kite & Co', segment: 'SME', branchId: 3 },
  { id: 11, name: 'Farah Rahman', segment: 'RETAIL', branchId: 4 },
  { id: 12, name: 'Delta Freight', segment: 'CORPORATE', branchId: 2 },
];

const applications: ApplicationSeed[] = [
  { customerId: 1, branchId: 1, status: 'APPROVED', submittedAt: '2025-07-04' },
  { customerId: 5, branchId: 3, status: 'REJECTED', submittedAt: '2025-07-12' },
  { customerId: 3, branchId: 2, status: 'APPROVED', submittedAt: '2025-07-21' },
  { customerId: 7, branchId: 4, status: 'APPROVED', submittedAt: '2025-07-09' },
  { customerId: 2, branchId: 1, status: 'APPROVED', submittedAt: '2025-08-14' },
  { customerId: 6, branchId: 3, status: 'REJECTED', submittedAt: '2025-08-03' },
  { customerId: 4, branchId: 2, status: 'REJECTED', submittedAt: '2025-08-28' },
  { customerId: 8, branchId: 4, status: 'APPROVED', submittedAt: '2025-08-19' },
  { customerId: 9, branchId: 1, status: 'APPROVED', submittedAt: '2025-09-07' },
  { customerId: 10, branchId: 3, status: 'REJECTED', submittedAt: '2025-09-18' },
  { customerId: 12, branchId: 2, status: 'APPROVED', submittedAt: '2025-09-15' },
  { customerId: 11, branchId: 4, status: 'REJECTED', submittedAt: '2025-09-25' },
  { customerId: 1, branchId: 1, status: 'REJECTED', submittedAt: '2025-10-19' },
  { customerId: 5, branchId: 3, status: 'APPROVED', submittedAt: '2025-10-02' },
  { customerId: 3, branchId: 2, status: 'APPROVED', submittedAt: '2025-10-30' },
  { customerId: 7, branchId: 4, status: 'APPROVED', submittedAt: '2025-10-08' },
  { customerId: 2, branchId: 1, status: 'APPROVED', submittedAt: '2025-11-22' },
  { customerId: 6, branchId: 3, status: 'REJECTED', submittedAt: '2025-11-09' },
  { customerId: 4, branchId: 2, status: 'REJECTED', submittedAt: '2025-11-05' },
  { customerId: 8, branchId: 4, status: 'PENDING', submittedAt: '2025-11-27' },
  { customerId: 9, branchId: 1, status: 'PENDING', submittedAt: '2025-12-11' },
  { customerId: 10, branchId: 3, status: 'PENDING', submittedAt: '2025-12-01' },
  { customerId: 12, branchId: 2, status: 'APPROVED', submittedAt: '2025-12-16' },
  { customerId: 11, branchId: 4, status: 'APPROVED', submittedAt: '2025-12-20' },
];

const transactions: TransactionSeed[] = [
  { customerId: 1, branchId: 1, amount: 42000, transactedAt: '2025-07-02' },
  { customerId: 3, branchId: 2, amount: 22000, transactedAt: '2025-07-15' },
  { customerId: 2, branchId: 1, amount: 7000, transactedAt: '2025-07-18' },
  { customerId: 11, branchId: 4, amount: 1000, transactedAt: '2025-07-25' },
  { customerId: 5, branchId: 3, amount: 40000, transactedAt: '2025-08-06' },
  { customerId: 12, branchId: 2, amount: 30000, transactedAt: '2025-08-20' },
  { customerId: 4, branchId: 2, amount: 5000, transactedAt: '2025-08-01' },
  { customerId: 1, branchId: 1, amount: 31000, transactedAt: '2025-09-02' },
  { customerId: 8, branchId: 4, amount: 15000, transactedAt: '2025-09-11' },
  { customerId: 6, branchId: 3, amount: 3000, transactedAt: '2025-09-09' },
  { customerId: 3, branchId: 2, amount: 18000, transactedAt: '2025-10-15' },
  { customerId: 2, branchId: 1, amount: 6000, transactedAt: '2025-10-18' },
  { customerId: 7, branchId: 4, amount: 2500, transactedAt: '2025-10-03' },
  { customerId: 5, branchId: 3, amount: 27000, transactedAt: '2025-11-06' },
  { customerId: 12, branchId: 2, amount: 8000, transactedAt: '2025-11-20' },
  { customerId: 4, branchId: 2, amount: 4000, transactedAt: '2025-11-01' },
  { customerId: 9, branchId: 1, amount: 2000, transactedAt: '2025-11-12' },
  { customerId: 1, branchId: 1, amount: 25000, transactedAt: '2025-12-02' },
  { customerId: 3, branchId: 2, amount: 9000, transactedAt: '2025-12-15' },
  { customerId: 8, branchId: 4, amount: 12000, transactedAt: '2025-12-11' },
  { customerId: 10, branchId: 3, amount: 1500, transactedAt: '2025-12-05' },
];

export function migrateAndSeed(database: DatabaseSync): { seeded: boolean } {
  database.exec(schemaSql);
  const existing = database.prepare('SELECT COUNT(*) AS count FROM customers').get() as { count: number };
  if (existing.count > 0) {
    return { seeded: false };
  }

  const insertBranch = database.prepare('INSERT INTO branches (id, name, city) VALUES (?, ?, ?)');
  const insertCustomer = database.prepare(
    'INSERT INTO customers (id, name, segment, branch_id) VALUES (?, ?, ?, ?)',
  );
  const insertApplication = database.prepare(
    'INSERT INTO onboarding_applications (customer_id, branch_id, status, submitted_at) VALUES (?, ?, ?, ?)',
  );
  const insertTransaction = database.prepare(
    'INSERT INTO transactions (customer_id, branch_id, amount, transacted_at) VALUES (?, ?, ?, ?)',
  );

  database.exec('BEGIN');
  try {
    for (const branch of branches) {
      insertBranch.run(branch.id, branch.name, branch.city);
    }
    for (const customer of customers) {
      insertCustomer.run(customer.id, customer.name, customer.segment, customer.branchId);
    }
    for (const application of applications) {
      insertApplication.run(
        application.customerId,
        application.branchId,
        application.status,
        application.submittedAt,
      );
    }
    for (const transaction of transactions) {
      insertTransaction.run(
        transaction.customerId,
        transaction.branchId,
        transaction.amount,
        transaction.transactedAt,
      );
    }
    database.exec('COMMIT');
  } catch (error) {
    database.exec('ROLLBACK');
    throw error;
  }

  return { seeded: true };
}
