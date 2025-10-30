# Poker Staff Portal

A comprehensive staff management portal for poker room operations, built with Next.js 16, React 19, and TypeScript. This portal provides role-based access control and management tools for various staff positions in a poker room environment.

## 🎯 Overview

The Poker Staff Portal is a full-stack web application designed to streamline operations for poker room staff. It features separate dashboards and workflows for different staff roles, each with specialized features tailored to their responsibilities.

## 🏗️ Project Structure

```
poker-staff-portal/
├── app/                    # Next.js App Router pages
│   ├── admin/             # Admin role portal
│   ├── cashier/           # Cashier role portal
│   ├── gre/               # Guest Relations Executive portal
│   ├── hr/                # Human Resources portal
│   ├── manager/           # Manager role portal
│   ├── super-admin/       # Super Admin portal
│   ├── fnb/               # Food & Beverage Manager portal
│   └── layout.tsx         # Root layout
├── components/            # Reusable React components
│   ├── ui/                # UI component library (shadcn/ui)
│   ├── Sidebar.tsx        # Navigation sidebar
│   ├── AttendanceManagement.tsx
│   ├── StaffDocumentManagement.tsx
│   ├── GRETablesManagement.tsx
│   └── WorkingStaffChat.tsx
├── lib/                   # Utility functions
└── public/                # Static assets
```

## 👥 Staff Roles & Features

### 🔴 Super Admin
- Complete system access and oversight
- Staff management (add, edit, activate/deactivate)
- Player management and KYC review
- Tables management
- Dealer assignments
- Credit management
- F&B portal access
- Comprehensive reports
- Real-time chat system
- Waitlist management

### 🔵 Admin
- Staff and player management
- Tables management
- KYC document review
- Dealer management
- Push notifications
- Offers management
- F&B portal integration
- Reports and analytics
- Chat system
- Waitlist management

### 🟢 Manager
- Player management and profiles
- Tables management and monitoring
- Table ledger and account ledger
- Dealer assignments
- Push notifications
- Offers management
- Registered players tracking
- Waitlist management

### 🟣 Cashier
- Player account management
- Dual account management
- Table ledger entries
- Financial transactions
- Expenses tracking
- Player registration
- Reports generation
- Waitlist management

### 🟡 Guest Relations Executive (GRE)
- Player management and assistance
- Tables view-only access (monitoring)
- KYC document review
- Real-time chat with players
- Push notifications
- Player profile management

### 🟠 Human Resources (HR)
- Employee management
- Attendance tracking and manual punch in/out
- Document management
- Contract management
- KYC review for staff
- Staff performance tracking

### 🍽️ Food & Beverage Manager
- F&B dashboard with order overview
- Inventory management
- Low stock alerts
- Order tracking (pending, preparing, ready)
- Reports and analytics
- Real-time chat for F&B inquiries

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm, yarn, pnpm, or bun

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd poker-staff-portal
```

2. Install dependencies:
```bash decorator_prompt=true
npm install
# or
yarn install
# or
pnpm install
```

3. Run the development server:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📦 Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **UI Library**: React 19
- **Styling**: Tailwind CSS 4
- **UI Components**: Radix UI + shadcn/ui
- **Icons**: Lucide React
- **State Management**: React Hooks
- **Real-time**: Pusher (for chat functionality)

## 🎨 Features

### Core Features
- ✅ Role-based access control with separate portals
- ✅ Responsive design (mobile-friendly)
- ✅ Real-time chat system integration
- ✅ Comprehensive dashboard analytics
- ✅ Document management system
- ✅ Attendance tracking
- ✅ Financial ledger management
- ✅ Push notification system
- ✅ KYC document review workflow
- ✅ Waitlist management
- ✅ Table management and monitoring

### UI/UX Features
- Modern, dark-themed interface
- Intuitive navigation with sidebar
- Role-specific color coding
- Responsive card-based layouts
- Interactive tables and data visualization
- Modal dialogs for detailed views
- Toast notifications for user feedback

## 📁 Key Components

### Shared Components
- **Sidebar**: Dynamic navigation menu that adapts based on user role
- **AttendanceManagement**: Complete attendance tracking with punch in/out
- **StaffDocumentManagement**: Document upload and management system
- **GRETablesManagement**: View-only table monitoring for GRE staff
- **WorkingStaffChat**: Real-time chat interface for staff-player communication

### Role-Specific Pages
Each role has dedicated pages under their respective directories:
- Dashboard pages with role-specific metrics
- Feature pages (players, tables, reports, etc.)
- Management interfaces tailored to role launch requirements

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file in the root directory:

```env
# Pusher Configuration (for real-time chat)
NEXT_PUBLIC_PUSHER_KEY=your_pusher_key
NEXT_PUBLIC_PUSHER_CLUSTER=your_pusher_cluster

# API Configuration
NEXT_PUBLIC_API_URL=your_api_url
```

### Build for Production

```bash
npm run build
npm run start
```

## 🗂️ Route Structure

- `/super-admin/*` - Super Admin portal
- `/admin/*` - Admin portal
- `/manager/*` - Manager portal
- `/cashier/*` - Cashier portal
- `/gre/*` - Guest Relations Executive portal
- `/hr/*` - Human Resources portal
- `/fnb/*` - Food & Beverage Manager portal

Each role has:
- `/dashboard` - Main dashboard
- Role-specific feature pages
- `/layout.tsx` - Role-specific layout wrapper

## 🎯 Development Guidelines

### Adding New Features
1. Create feature pages in the appropriate role directory
2. Update `components/Sidebar.tsx` to add navigation items
3. Use existing UI components from `components/ui/`
4. Follow the existing code structure and naming conventions

### Code Style
- Use TypeScript for all new files
- Follow React hooks best practices
- Use Tailwind CSS for styling
- Maintain consistent component structure

## 📝 Notes

- Currently uses mock data for demonstration
- API endpoints need to be configured for production
- Real-time features require Pusher setup
- Some advanced features may need backend API implementation

## 🤝 Contributing

This is a private project. For questions or suggestions, please contact the project maintainers.

## 📄 License

Private project - All rights reserved

---

Built with ❤️ using Next.js and React
