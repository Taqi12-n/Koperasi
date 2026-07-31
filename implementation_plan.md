# Koperasi Management Platform — Implementation Plan

## Overview

A single-admin, production-ready Cooperative Management System (Koperasi) built as a **Next.js 14 app** using the App Router. The entire system revolves around **Transactions as the single source of truth** — all dashboards, ledgers, balances, and reports are computed dynamically.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v3 + CSS Variables |
| UI Components | shadcn/ui + Radix UI |
| Icons | Lucide React |
| Charts | Recharts |
| State | Zustand (client-side store) |
| Data | localStorage (JSON persistence, no backend needed) |
| Fonts | Inter (Google Fonts) |
| Forms | React Hook Form + Zod |
| Dates | date-fns |
| Export | jsPDF + xlsx |

---

## Architecture

### Data Model

```
Member {
  id, memberNumber, name, phone, address, joinDate, photo?, status
}

Transaction {
  id, date, memberId, memberName,
  type: 'savings_deposit' | 'mandatory_savings' | 'principal_savings' |
        'voluntary_savings' | 'loan_disbursement' | 'loan_installment' |
        'cash_in' | 'cash_out',
  amount, description, createdAt
}
```

All derived values are **computed from transactions**:
- Total savings per member = sum of all savings-type transactions
- Outstanding loan = disbursements - installments
- Cooperative cash = cash_in - cash_out + savings_in - loans_out + installments
- Ledger entries = generated from transactions

---

## Pages & Features

### 1. Dashboard (`/`)
- Summary KPI cards (6 metrics)
- Recent transactions table
- Cash flow chart (last 6 months, Recharts AreaChart)
- Savings vs Loans chart (BarChart)
- Monthly activity chart (LineChart)
- Upcoming installment reminders panel

### 2. Members (`/members`)
- Table: Member No., Name, Phone, Savings, Loan, Status, Actions
- Search + filter
- Add Member dialog (form)
- Click → Member Detail

### 3. Member Detail (`/members/[id]`)
- Profile header
- 4 summary cards (Savings, Loans, Installments, Remaining)
- Unified chronological transaction timeline
- Color-coded entries (green/blue/orange)

### 4. Transactions (`/transactions`)
- Transaction table with filters
- + Add Transaction button → slide-over or dialog
- Unified form for all transaction types

### 5. Ledger (`/ledger`)
- Auto-generated, read-only
- Columns: Date, Member, Description, Debit, Credit, Running Balance
- Filter by date, member, type
- Print/Export

### 6. Reports (`/reports`)
- Savings Report
- Loan Report
- Installment Report
- Cash Report
- Member Report
- Monthly/Yearly Report
- Export: PDF, Excel, Print

### 7. Settings (`/settings`)
- Cooperative name, address, logo
- Fiscal year start
- Currency format

---

## File Structure

```
d:/TAQII/umii/
├── app/
│   ├── layout.tsx
│   ├── page.tsx              (Dashboard)
│   ├── members/
│   │   ├── page.tsx
│   │   └── [id]/page.tsx
│   ├── transactions/page.tsx
│   ├── ledger/page.tsx
│   ├── reports/page.tsx
│   └── settings/page.tsx
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   └── AppShell.tsx
│   ├── dashboard/
│   │   ├── KPICards.tsx
│   │   ├── RecentTransactions.tsx
│   │   ├── CashFlowChart.tsx
│   │   ├── SavingsLoansChart.tsx
│   │   └── UpcomingInstallments.tsx
│   ├── members/
│   │   ├── MembersTable.tsx
│   │   ├── AddMemberDialog.tsx
│   │   └── MemberDetail.tsx
│   ├── transactions/
│   │   ├── TransactionsTable.tsx
│   │   └── AddTransactionDialog.tsx
│   ├── ledger/
│   │   └── LedgerTable.tsx
│   ├── reports/
│   │   └── ReportViews.tsx
│   └── ui/  (shadcn components)
├── lib/
│   ├── store.ts              (Zustand store)
│   ├── calculations.ts       (derived value computations)
│   ├── types.ts              (TypeScript interfaces)
│   └── utils.ts              (formatting, helpers)
├── hooks/
│   └── useKoperasi.ts
├── public/
└── package.json
```

---

## Proposed Changes

### [NEW] Project Bootstrap
- Run `npx create-next-app@latest` with TypeScript, Tailwind, App Router
- Install: shadcn/ui, lucide-react, recharts, zustand, react-hook-form, zod, date-fns, jspdf, xlsx

### [NEW] Core Data Layer (`lib/`)
- `types.ts` — Member, Transaction, derived types
- `store.ts` — Zustand with localStorage persistence
- `calculations.ts` — pure functions for all derived metrics
- `utils.ts` — currency formatter, date helpers

### [NEW] Layout Components
- `AppShell.tsx` — main wrapper with sidebar + content area
- `Sidebar.tsx` — collapsible sidebar, active states, logo
- `Header.tsx` — page title, breadcrumb, action buttons

### [NEW] Dashboard Page
- 6 KPI summary cards
- 3 charts via Recharts
- Recent transactions table
- Upcoming installments

### [NEW] Members Pages
- List + Add dialog
- Detail page with timeline

### [NEW] Transactions Page
- Unified transaction form
- Filterable table

### [NEW] Ledger Page
- Auto-generated read-only table
- Export buttons

### [NEW] Reports Page
- Multiple report tabs
- PDF/Excel export

### [NEW] Settings Page
- Cooperative profile settings

---

## Verification Plan

### Build Check
```bash
npm run build
```

### Manual Verification
1. Add a member → appears in members table
2. Add savings transaction → dashboard updates, member detail updates, ledger updates
3. Add loan disbursement → loan balance shows, ledger updated
4. Add installment → loan balance decreases
5. View reports → data matches transactions
6. Export PDF/Excel → file downloads correctly

---

## Open Questions

> [!IMPORTANT]
> **Data Persistence**: Using localStorage for simplicity (no backend required). All data stays in browser. Is this acceptable, or do you need a backend/database?

> [!NOTE]
> **Sample Data**: I will pre-populate the app with realistic sample data (5-10 members, 30+ transactions) so the dashboard looks meaningful from the first load. Do you want this, or prefer it to start empty?
