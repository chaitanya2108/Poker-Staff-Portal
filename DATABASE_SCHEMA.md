# Database Schema for Poker Staff Portal

This document outlines all the database tables needed for the Super Admin backend implementation.

---

## Core Tables

### 1. `users` (Staff & Players)
Main user table for both staff members and players.

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  username VARCHAR(100) UNIQUE,
  
  -- Role Management
  role VARCHAR(50) NOT NULL CHECK (role IN ('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'CASHIER', 'GRE', 'HR', 'FNB', 'PLAYER')),
  is_active BOOLEAN DEFAULT true,
  
  -- Player-specific fields (NULL for staff)
  kyc_status VARCHAR(20) CHECK (kyc_status IN ('verified', 'pending', 'rejected', 'not_submitted')),
  balance BIGINT DEFAULT 0, -- in cents
  credit_limit BIGINT DEFAULT 0, -- in cents
  credit_enabled BOOLEAN DEFAULT false,
  game_requests INTEGER DEFAULT 0,
  game_requests_approved INTEGER DEFAULT 0,
  last_active TIMESTAMP,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login_at TIMESTAMP,
  
  -- Indexes
  INDEX idx_users_role (role),
  INDEX idx_users_email (email),
  INDEX idx_users_kyc_status (kyc_status),
  INDEX idx_users_is_active (is_active)
);
```

---

### 2. `rooms`
Physical rooms where tables are located.

```sql
CREATE TABLE rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  capacity INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

### 3. `tables`
Poker tables configuration and status.

```sql
CREATE TABLE tables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255),
  room_id UUID REFERENCES rooms(id) ON DELETE SET NULL,
  
  -- Game Configuration
  game_type VARCHAR(50) NOT NULL CHECK (game_type IN ('TEXAS_HOLDEM', 'OMAHA', 'POT_LIMIT_OMAHA', 'SEVEN_CARD_STUD')),
  small_blind INTEGER NOT NULL,
  big_blind INTEGER NOT NULL,
  min_buyin BIGINT NOT NULL, -- in cents
  max_buyin BIGINT NOT NULL, -- in cents
  max_players INTEGER NOT NULL CHECK (max_players >= 2 AND max_players <= 10),
  
  -- Table Settings
  rake_percentage DECIMAL(5,2) DEFAULT 0,
  call_time_duration INTEGER DEFAULT 60, -- seconds
  cashout_window INTEGER DEFAULT 15, -- minutes
  is_auto_rake BOOLEAN DEFAULT false,
  
  -- Status
  status VARCHAR(20) DEFAULT 'CLOSED' CHECK (status IN ('OPEN', 'CLOSED', 'MAINTENANCE')),
  dealer_id UUID REFERENCES users(id) ON DELETE SET NULL, -- Assigned dealer (staff member)
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  opened_at TIMESTAMP,
  closed_at TIMESTAMP,
  
  -- Indexes
  INDEX idx_tables_room_id (room_id),
  INDEX idx_tables_status (status),
  INDEX idx_tables_dealer_id (dealer_id)
);
```

---

### 4. `table_seats`
Seat map for each table showing player positions.

```sql
CREATE TABLE table_seats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_id UUID REFERENCES tables(id) ON DELETE CASCADE,
  seat_number INTEGER NOT NULL CHECK (seat_number >= 1 AND seat_number <= 10),
  player_id UUID REFERENCES users(id) ON DELETE SET NULL,
  status VARCHAR(20) DEFAULT 'EMPTY' CHECK (status IN ('EMPTY', 'OCCUPIED', 'RESERVED')),
  chips BIGINT DEFAULT 0, -- in cents
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Unique constraint: one player per seat per table
  UNIQUE(table_id, seat_number),
  INDEX idx_table_seats_table_id (table_id),
  INDEX idx_table_seats_player_id (player_id)
);
```

---

### 5. `kyc_requests`
KYC (Know Your Customer) document submissions and reviews.

```sql
CREATE TABLE kyc_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  
  -- Document URLs/Paths
  document_front_url TEXT,
  document_back_url TEXT,
  selfie_url TEXT,
  document_type VARCHAR(50), -- 'Aadhaar Card', 'PAN Card', 'Passport', etc.
  
  -- Status
  status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  
  -- Review Information
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL, -- Admin who reviewed
  review_notes TEXT,
  rejection_reason TEXT,
  
  -- Timestamps
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TIMESTAMP,
  
  -- Indexes
  INDEX idx_kyc_requests_user_id (user_id),
  INDEX idx_kyc_requests_status (status),
  INDEX idx_kyc_requests_submitted_at (submitted_at)
);
```

---

### 6. `credit_requests`
Player credit requests for approval.

```sql
CREATE TABLE credit_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  
  -- Request Details
  amount BIGINT NOT NULL, -- in cents
  description TEXT,
  currency VARCHAR(3) DEFAULT 'INR',
  
  -- Status
  status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  
  -- Review Information
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL, -- Admin who reviewed
  approval_notes TEXT,
  rejection_reason TEXT,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TIMESTAMP,
  processed_at TIMESTAMP,
  
  -- Indexes
  INDEX idx_credit_requests_user_id (user_id),
  INDEX idx_credit_requests_status (status),
  INDEX idx_credit_requests_created_at (created_at)
);
```

---

### 7. `waitlist`
Player waitlist for table assignments.

```sql
CREATE TABLE waitlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  table_id UUID REFERENCES tables(id) ON DELETE SET NULL,
  
  -- Player Preferences
  game_type VARCHAR(50) NOT NULL,
  buy_in_min BIGINT, -- in cents
  buy_in_max BIGINT, -- in cents
  session_time VARCHAR(50), -- e.g., "2 hours", "4 hours"
  
  -- Status
  status VARCHAR(20) DEFAULT 'waiting' CHECK (status IN ('waiting', 'seated', 'available', 'cancelled')),
  position INTEGER, -- Queue position
  
  -- Assignment
  seated_at TIMESTAMP,
  seat_number INTEGER,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Indexes
  INDEX idx_waitlist_user_id (user_id),
  INDEX idx_waitlist_table_id (table_id),
  INDEX idx_waitlist_status (status),
  INDEX idx_waitlist_created_at (created_at)
);
```

---

### 8. `tournaments`
Tournament configuration and management.

```sql
CREATE TABLE tournaments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  
  -- Tournament Type
  tournament_type VARCHAR(50) NOT NULL, -- 'Freezeout', 'Rebuy', 'Satellite', etc.
  game_type VARCHAR(50) NOT NULL CHECK (game_type IN ('TEXAS_HOLDEM', 'OMAHA', 'POT_LIMIT_OMAHA', 'SEVEN_CARD_STUD')),
  
  -- Buy-in & Prizes
  buy_in BIGINT NOT NULL, -- in cents
  rake BIGINT NOT NULL, -- in cents
  guaranteed_prize_pool BIGINT, -- in cents
  current_prize_pool BIGINT DEFAULT 0, -- in cents
  
  -- Player Limits
  max_players INTEGER NOT NULL,
  current_players INTEGER DEFAULT 0,
  min_players INTEGER DEFAULT 2,
  
  -- Tournament Structure
  starting_chips BIGINT NOT NULL,
  level_duration INTEGER NOT NULL, -- minutes
  late_registration INTEGER NOT NULL, -- minutes
  
  -- Schedule
  registration_start TIMESTAMP NOT NULL,
  registration_end TIMESTAMP NOT NULL,
  start_time TIMESTAMP NOT NULL,
  
  -- Options
  enable_breaks BOOLEAN DEFAULT false,
  allow_rebuys BOOLEAN DEFAULT false,
  satellite_tournament BOOLEAN DEFAULT false,
  
  -- Status
  status VARCHAR(20) DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'Registration Open', 'In Progress', 'Completed', 'Cancelled')),
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  
  -- Indexes
  INDEX idx_tournaments_status (status),
  INDEX idx_tournaments_start_time (start_time)
);
```

---

### 9. `tournament_registrations`
Player registrations for tournaments.

```sql
CREATE TABLE tournament_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  
  -- Registration Details
  buy_in_paid BIGINT NOT NULL, -- in cents
  chips BIGINT DEFAULT 0,
  position INTEGER, -- Final position if completed
  
  -- Status
  status VARCHAR(20) DEFAULT 'registered' CHECK (status IN ('registered', 'checked_in', 'eliminated', 'won')),
  
  -- Timestamps
  registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  checked_in_at TIMESTAMP,
  eliminated_at TIMESTAMP,
  
  -- Unique constraint: one registration per player per tournament
  UNIQUE(tournament_id, user_id),
  INDEX idx_tournament_registrations_tournament_id (tournament_id),
  INDEX idx_tournament_registrations_user_id (user_id)
);
```

---

## F&B Portal Tables

### 10. `fnb_menu_items`
Food & Beverage menu items.

```sql
CREATE TABLE fnb_menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(50) NOT NULL, -- 'Food', 'Beverage', 'Snacks', etc.
  price BIGINT NOT NULL, -- in cents
  quantity INTEGER DEFAULT 0, -- Available quantity
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Indexes
  INDEX idx_fnb_menu_items_category (category),
  INDEX idx_fnb_menu_items_is_active (is_active)
);
```

---

### 11. `fnb_advertisements`
Food & Beverage advertisements and offers.

```sql
CREATE TABLE fnb_advertisements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  
  -- Offer Details (optional)
  discount_percentage INTEGER,
  valid_from TIMESTAMP,
  valid_until TIMESTAMP,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Indexes
  INDEX idx_fnb_advertisements_is_active (is_active),
  INDEX idx_fnb_advertisements_valid_until (valid_until)
);
```

---

### 12. `fnb_orders`
Food & Beverage orders from players.

```sql
CREATE TABLE fnb_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  table_id UUID REFERENCES tables(id) ON DELETE SET NULL, -- Optional: if ordered at table
  
  -- Order Details
  items JSONB NOT NULL, -- Array of {menu_item_id, quantity, price}
  subtotal BIGINT NOT NULL, -- in cents
  tax BIGINT DEFAULT 0, -- in cents
  total BIGINT NOT NULL, -- in cents
  
  -- Status
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'preparing', 'ready', 'completed', 'cancelled')),
  
  -- Delivery
  delivery_location VARCHAR(255), -- Table number, room, etc.
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  
  -- Indexes
  INDEX idx_fnb_orders_user_id (user_id),
  INDEX idx_fnb_orders_status (status),
  INDEX idx_fnb_orders_created_at (created_at)
);
```

---

## Financial Tables

### 13. `player_accounts`
Player account balances and transactions.

```sql
CREATE TABLE player_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  
  -- Account Details
  account_type VARCHAR(50) DEFAULT 'wallet' CHECK (account_type IN ('wallet', 'credit', 'bonus')),
  balance BIGINT DEFAULT 0, -- in cents
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Unique constraint: one account per type per player
  UNIQUE(user_id, account_type),
  INDEX idx_player_accounts_user_id (user_id)
);
```

---

### 14. `transactions`
All financial transactions (deposits, withdrawals, game buy-ins, etc.).

```sql
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  account_id UUID REFERENCES player_accounts(id) ON DELETE SET NULL,
  table_id UUID REFERENCES tables(id) ON DELETE SET NULL,
  tournament_id UUID REFERENCES tournaments(id) ON DELETE SET NULL,
  
  -- Transaction Details
  transaction_type VARCHAR(50) NOT NULL CHECK (transaction_type IN (
    'deposit', 'withdrawal', 'buy_in', 'cash_out', 'credit_approval', 
    'credit_rejection', 'tournament_buy_in', 'tournament_payout', 
    'fnb_order', 'refund', 'bonus', 'rake'
  )),
  amount BIGINT NOT NULL, -- in cents (positive for credits, negative for debits)
  currency VARCHAR(3) DEFAULT 'INR',
  
  -- Reference Information
  reference_id UUID, -- Reference to related entity (credit_request_id, order_id, etc.)
  reference_type VARCHAR(50), -- Type of reference
  
  -- Status
  status VARCHAR(20) DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed', 'cancelled')),
  
  -- Metadata
  description TEXT,
  metadata JSONB, -- Additional transaction data
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  processed_at TIMESTAMP,
  
  -- Indexes
  INDEX idx_transactions_user_id (user_id),
  INDEX idx_transactions_account_id (account_id),
  INDEX idx_transactions_type (transaction_type),
  INDEX idx_transactions_created_at (created_at),
  INDEX idx_transactions_reference (reference_id, reference_type)
);
```

---

## Reporting & Audit Tables

### 15. `attendance_logs`
Staff attendance tracking.

```sql
CREATE TABLE attendance_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  
  -- Attendance Details
  date DATE NOT NULL,
  check_in_time TIMESTAMP,
  check_out_time TIMESTAMP,
  total_hours DECIMAL(5,2),
  
  -- Status
  status VARCHAR(20) DEFAULT 'present' CHECK (status IN ('present', 'absent', 'late', 'half_day', 'leave')),
  
  -- Notes
  notes TEXT,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Unique constraint: one log per staff per day
  UNIQUE(user_id, date),
  INDEX idx_attendance_logs_user_id (user_id),
  INDEX idx_attendance_logs_date (date)
);
```

---

### 16. `expenses`
Business expenses tracking.

```sql
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  
  -- Expense Details
  amount BIGINT NOT NULL, -- in cents
  category VARCHAR(50) NOT NULL, -- 'Food', 'Utilities', 'Maintenance', 'Marketing', etc.
  description TEXT,
  receipt_url TEXT,
  
  -- Timestamps
  expense_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Indexes
  INDEX idx_expenses_category (category),
  INDEX idx_expenses_expense_date (expense_date),
  INDEX idx_expenses_created_by (created_by)
);
```

---

### 17. `audit_logs`
System audit trail for all important actions.

```sql
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL, -- User who performed the action
  
  -- Action Details
  entity_type VARCHAR(50) NOT NULL, -- 'user', 'table', 'tournament', 'credit_request', etc.
  entity_id UUID NOT NULL,
  action VARCHAR(50) NOT NULL, -- 'create', 'update', 'delete', 'approve', 'reject', etc.
  
  -- Changes
  old_values JSONB, -- Previous state
  new_values JSONB, -- New state
  
  -- Metadata
  ip_address VARCHAR(45),
  user_agent TEXT,
  description TEXT,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Indexes
  INDEX idx_audit_logs_actor_id (actor_id),
  INDEX idx_audit_logs_entity (entity_type, entity_id),
  INDEX idx_audit_logs_action (action),
  INDEX idx_audit_logs_created_at (created_at)
);
```

---

### 18. `table_ledger`
Table-level financial ledger for tracking buy-ins, cash-outs, and rake.

```sql
CREATE TABLE table_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_id UUID REFERENCES tables(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  
  -- Transaction Details
  transaction_type VARCHAR(50) NOT NULL CHECK (transaction_type IN ('buy_in', 'cash_out', 'rake', 'tip')),
  amount BIGINT NOT NULL, -- in cents
  
  -- Seat Information
  seat_number INTEGER,
  
  -- Metadata
  description TEXT,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Indexes
  INDEX idx_table_ledger_table_id (table_id),
  INDEX idx_table_ledger_user_id (user_id),
  INDEX idx_table_ledger_created_at (created_at)
);
```

---

## Dealer Management

### 19. `dealer_assignments`
Track dealer assignments to tables (alternative to storing in tables.dealer_id).

```sql
CREATE TABLE dealer_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dealer_id UUID REFERENCES users(id) ON DELETE CASCADE,
  table_id UUID REFERENCES tables(id) ON DELETE CASCADE,
  
  -- Assignment Details
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  unassigned_at TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Indexes
  INDEX idx_dealer_assignments_dealer_id (dealer_id),
  INDEX idx_dealer_assignments_table_id (table_id),
  INDEX idx_dealer_assignments_is_active (is_active)
);
```

---

### 20. `dealer_tips`
Daily tips tracking for dealers.

```sql
CREATE TABLE dealer_tips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dealer_id UUID REFERENCES users(id) ON DELETE CASCADE,
  table_id UUID REFERENCES tables(id) ON DELETE SET NULL,
  
  -- Tip Details
  amount BIGINT NOT NULL, -- in cents
  tip_date DATE NOT NULL,
  
  -- Source
  source VARCHAR(50), -- 'table', 'player', 'pool', etc.
  player_id UUID REFERENCES users(id) ON DELETE SET NULL,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Indexes
  INDEX idx_dealer_tips_dealer_id (dealer_id),
  INDEX idx_dealer_tips_tip_date (tip_date),
  INDEX idx_dealer_tips_table_id (table_id)
);
```

---

### 21. `push_notifications`
Push notification history and tracking.

```sql
CREATE TABLE push_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Notification Details
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  media_url TEXT, -- Optional image/video URL
  
  -- Audience Targeting
  audience_type VARCHAR(50) NOT NULL CHECK (audience_type IN ('all', 'new_players', 'verified_players', 'vip_players', 'specific')),
  target_user_ids UUID[], -- Array of user IDs if audience_type is 'specific'
  
  -- Delivery Tracking
  total_recipients INTEGER DEFAULT 0,
  delivered_count INTEGER DEFAULT 0,
  failed_count INTEGER DEFAULT 0,
  opened_count INTEGER DEFAULT 0,
  
  -- Status
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'sending', 'sent', 'failed', 'cancelled')),
  
  -- Sender Information
  sent_by UUID REFERENCES users(id) ON DELETE SET NULL, -- Staff member who sent the notification
  
  -- Scheduling
  scheduled_at TIMESTAMP, -- If null, send immediately
  sent_at TIMESTAMP,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Indexes
  INDEX idx_push_notifications_sent_by (sent_by),
  INDEX idx_push_notifications_status (status),
  INDEX idx_push_notifications_created_at (created_at),
  INDEX idx_push_notifications_scheduled_at (scheduled_at)
);
```

---

### 22. `promotional_offers`
Promotional offers and campaigns for players.

```sql
CREATE TABLE promotional_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Offer Details
  title VARCHAR(255) NOT NULL,
  description TEXT,
  offer_type VARCHAR(50) NOT NULL CHECK (offer_type IN ('banner', 'popup', 'notification', 'video')),
  
  -- Media
  media_url TEXT, -- Image or video URL
  thumbnail_url TEXT, -- Thumbnail for video offers
  
  -- Targeting
  audience VARCHAR(50) NOT NULL CHECK (audience IN ('all', 'new_players', 'verified_players', 'vip_players', 'specific')),
  target_user_ids UUID[], -- Array of user IDs if audience is 'specific'
  
  -- Display Settings
  priority INTEGER DEFAULT 10 CHECK (priority >= 1 AND priority <= 100), -- Higher priority = shown first
  display_order INTEGER DEFAULT 0, -- Order within same priority
  
  -- Validity
  valid_from TIMESTAMP,
  valid_until TIMESTAMP,
  
  -- Status
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'expired', 'draft')),
  
  -- Tracking
  views_count INTEGER DEFAULT 0,
  clicks_count INTEGER DEFAULT 0,
  
  -- Action (Optional)
  action_url TEXT, -- URL to redirect when offer is clicked
  action_type VARCHAR(50), -- 'tournament', 'deposit', 'table', 'external', etc.
  action_metadata JSONB, -- Additional action data
  
  -- Creator
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Indexes
  INDEX idx_promotional_offers_status (status),
  INDEX idx_promotional_offers_audience (audience),
  INDEX idx_promotional_offers_priority (priority),
  INDEX idx_promotional_offers_valid_until (valid_until),
  INDEX idx_promotional_offers_created_at (created_at),
  INDEX idx_promotional_offers_created_by (created_by)
);
```

---

## Summary

### Core Tables (8):
1. `users` - Staff and players
2. `rooms` - Physical rooms
3. `tables` - Poker tables
4. `table_seats` - Table seat maps
5. `kyc_requests` - KYC document submissions
6. `credit_requests` - Credit approval requests
7. `waitlist` - Player waitlist
8. `tournaments` - Tournament management

### Tournament Tables (1):
9. `tournament_registrations` - Player tournament registrations

### F&B Tables (3):
10. `fnb_menu_items` - Menu items
11. `fnb_advertisements` - Advertisements/offers
12. `fnb_orders` - Food & beverage orders

### Financial Tables (2):
13. `player_accounts` - Player account balances
14. `transactions` - All financial transactions

### Reporting & Audit Tables (4):
15. `attendance_logs` - Staff attendance
16. `expenses` - Business expenses
17. `audit_logs` - System audit trail
18. `table_ledger` - Table-level financial ledger

### Dealer Management Tables (2):
19. `dealer_assignments` - Dealer-to-table assignments
20. `dealer_tips` - Daily tips tracking

### Marketing & Communication Tables (2):
21. `push_notifications` - Push notification history
22. `promotional_offers` - Promotional offers for players

**Total: 22 Tables**

---

## Key Relationships

1. **Users → Multiple Roles**: One user can be staff OR player (role field determines)
2. **Tables → Rooms**: Many tables belong to one room
3. **Tables → Dealers**: One table can have one dealer (via dealer_id or dealer_assignments)
4. **Tables → Seats**: One table has many seats (1-10)
5. **Seats → Players**: One seat can have one player
6. **Users → KYC**: One user can have multiple KYC requests (history)
7. **Users → Credit Requests**: One user can have multiple credit requests
8. **Users → Waitlist**: One user can have multiple waitlist entries
9. **Tournaments → Registrations**: One tournament has many registrations
10. **Users → Transactions**: One user has many transactions
11. **Tables → Ledger**: One table has many ledger entries
12. **Users → Push Notifications**: One staff member can send many notifications
13. **Users → Promotional Offers**: One staff member can create many offers

---

## Notes

1. **Currency**: All monetary values stored in cents (BIGINT) to avoid floating-point precision issues
2. **UUIDs**: Using UUIDs for primary keys for better distributed system support
3. **Soft Deletes**: Consider adding `deleted_at` timestamp for soft deletes on critical tables
4. **Indexes**: All foreign keys and frequently queried fields are indexed
5. **JSONB**: Using JSONB for flexible data storage (items, metadata)
6. **Timestamps**: All tables have `created_at` and `updated_at` for audit purposes
7. **Status Fields**: Using CHECK constraints for status validation
8. **Cascade Deletes**: Configured appropriately based on business logic

---

## Database Recommendations

- **PostgreSQL** recommended (supports JSONB, UUID, CHECK constraints)
- **Connection Pooling**: Use PgBouncer or similar
- **Migrations**: Use a migration tool (Prisma, TypeORM, Alembic, etc.)
- **Backups**: Daily automated backups
- **Replication**: Consider read replicas for reporting queries

