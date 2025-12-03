// Dashboard API Types

export interface User {
  id: string
  email: string
  phone: string | null
  isActive: boolean
  createdAt: string
  profile: {
    firstName: string
    lastName: string
    dob: string | null
    avatarUrl: string | null
  }
  roles: string[]
  lastLogin?: string | null
}

export interface Room {
  id: string
  name: string
  address: string
  timezone: string
  isActive: boolean
  createdAt: string
}

export interface Table {
  id: string
  roomId: string
  name: string
  gameType: string
  stakes: string
  maxSeats: number
  status: 'OPEN' | 'CLOSED'
  createdAt: string
}

export interface TableSeat {
  id: string
  tableId: string
  seatNo: number
  status: 'EMPTY' | 'OCCUPIED' | 'RESERVED'
  playerUserId: string | null
  playerEmail: string | null
  playerName: string | null
}

export interface CashierDailyReport {
  date: string
  totalDepositsCents: string
  totalWithdrawalsCents: string
  totalBuyinsCents: string
  totalCashoutsCents: string
  totalRakeCents: string
  totalTipsCents: string
  transactionCount: number
}

export interface PlayerAccount {
  id: string
  playerUserId: string
  type: 'REAL' | 'CREDIT'
  balanceCents: string
  createdAt: string
}

export interface Transaction {
  id: string
  accountId: string
  kind: 'DEPOSIT' | 'WITHDRAWAL' | 'BUYIN' | 'CASHOUT'
  amountCents: string
  createdAt: string
}

export interface TransactionsResponse {
  transactions: Transaction[]
  nextCursor: string | null
}

export interface TableLedgerEntry {
  id: string
  tableId: string
  event: 'BUYIN' | 'CASHOUT' | 'RAKE' | 'TIP'
  amountCents: string
  playerUserId: string | null
  playerEmail: string | null
  createdAt: string
}

export interface AttendanceLog {
  id: string
  staffUserId: string
  punchedInAt: string
  punchedOutAt: string | null
  method: 'MANUAL' | 'KIOSK'
  note: string | null
  staff: {
    id: string
    email: string
    profile: {
      firstName: string
      lastName: string
    }
  }
  createdAt: string
}

export interface Expense {
  id: string
  recordedBy: string
  category: string
  amountCents: string
  note: string
  recordedByUser: {
    id: string
    email: string
    profile: {
      firstName: string
      lastName: string
    }
  }
  createdAt: string
}

export interface AuditLog {
  id: string
  actorId: string
  actorEmail: string
  action: string
  entity: string
  entityId: string
  payload: any
  createdAt: string
}

export interface AdminPingResponse {
  ok: boolean
  roleCheck: string
}

// Query parameters types
export interface ListUsersParams {
  role?: string
  q?: string
  active?: boolean
}

export interface ListTablesParams {
  room_id?: string
}

export interface GetTransactionsParams {
  limit?: number
  cursor?: string
}

export interface GetTableLedgerParams {
  from?: string
  to?: string
}

export interface GetAttendanceParams {
  staff_id?: string
  date?: string
}

export interface GetExpensesParams {
  from?: string
  to?: string
  category?: string
}

export interface GetAuditLogsParams {
  entity?: string
  actor_id?: string
  from?: string
  to?: string
  limit?: number
}

