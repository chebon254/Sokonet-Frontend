# Sokonet - Modern Restaurant Management System

A comprehensive, modern restaurant management system built with Next.js 14, TypeScript, and Tailwind CSS. This system provides QR-based ordering, digital wallets, inventory management, and comprehensive business analytics.

## 🚀 Features

### Core Functionality
- **QR Code Ordering**: Customers scan QR codes to place orders instantly
- **Digital Wallet**: Integrated payment system with M-Pesa and card support
- **Real-time Order Management**: Track orders from placement to delivery
- **Inventory Management**: Manage products, categories, and stock levels
- **Analytics Dashboard**: Comprehensive business insights and reporting
- **Multi-role System**: Support for businesses, customers, staff, and admins

### Built With
- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript for type safety
- **Styling**: Tailwind CSS + shadcn/ui components
- **State Management**: Zustand for client state
- **Forms**: React Hook Form with Zod validation
- **Icons**: Lucide React
- **Notifications**: Sonner for toast notifications

## 🏗️ Project Structure

```
src/
├── app/                      # Next.js App Router
│   ├── (auth)/              # Authentication pages
│   │   ├── login/           # Login pages for different user types
│   │   └── register/        # Registration pages
│   ├── (dashboard)/         # Protected dashboard routes
│   │   ├── business/        # Business owner dashboard
│   │   ├── user/            # Customer dashboard
│   │   ├── admin/           # Admin dashboard (pending)
│   │   ├── dispatcher/      # Dispatcher dashboard (pending)
│   │   └── scanner/         # QR scanner dashboard (pending)
│   ├── layout.tsx           # Root layout with global providers
│   └── page.tsx             # Landing page
├── components/              # Reusable UI components
│   ├── ui/                  # shadcn/ui components
│   ├── forms/               # Form components (pending)
│   ├── charts/              # Chart components (pending)
│   ├── layout/              # Layout components
│   └── common/              # Common components
├── lib/                     # Utility libraries
│   ├── api.ts               # API client configuration
│   ├── utils.ts             # General utilities
│   ├── constants.ts         # App constants
│   └── validations.ts       # Zod validation schemas
├── store/                   # Zustand stores
│   ├── auth.ts              # Authentication store
│   ├── business.ts          # Business management store
│   └── user.ts              # User/customer store
├── types/                   # TypeScript type definitions
│   └── index.ts             # All app types
└── hooks/                   # Custom React hooks (pending)
```

## 🎯 Completed Features

### ✅ Core Infrastructure
- [x] Next.js 14 project setup with TypeScript
- [x] Tailwind CSS and shadcn/ui component library
- [x] Project structure and folder organization
- [x] Environment configuration
- [x] API client with Axios and interceptors
- [x] State management with Zustand
- [x] Form validation with Zod schemas
- [x] Toast notifications system

### ✅ Landing Page
- [x] Modern hero section with gradient backgrounds
- [x] Feature showcase with icons and descriptions
- [x] "How it works" section
- [x] Benefits and testimonials section
- [x] Call-to-action sections
- [x] Responsive footer

### ✅ Authentication System
- [x] Business login page with role-specific styling
- [x] Customer login page with social login options
- [x] Business registration with multi-step form
- [x] Customer registration with terms acceptance
- [x] Password visibility toggles
- [x] Form validation with error handling
- [x] Demo credentials display

### ✅ Dashboard System
- [x] Responsive dashboard layout with sidebar navigation
- [x] Role-based navigation and access control
- [x] User avatar and dropdown menu
- [x] Business dashboard with stats overview
- [x] Customer dashboard with QR code and wallet
- [x] Recent orders and transactions display
- [x] Quick action cards

## 🔧 Environment Setup

### Required Environment Variables

Create a `.env.local` file in the root directory:

```bash
# Environment Configuration
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3001
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# NextAuth Configuration (when implemented)
NEXTAUTH_SECRET=your-nextauth-secret-key-here
NEXTAUTH_URL=http://localhost:3001

# Pesapal Configuration (Development)
NEXT_PUBLIC_PESAPAL_CONSUMER_KEY=your_pesapal_consumer_key
NEXT_PUBLIC_PESAPAL_ENVIRONMENT=sandbox
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- API backend running on http://localhost:3000

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   # Copy and edit .env.local with your values
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to [http://localhost:3001](http://localhost:3001)

## 📱 Demo Credentials

### Business Account
- Email: `demo@restaurant.com`
- Password: `Demo123!@#`

### Customer Account
- Email: `demo@customer.com`
- Password: `Demo123!@#`

## 🚧 Pending Implementation

### High Priority
- [ ] Product and category management interfaces
- [ ] QR code generation and management system
- [ ] Order management and tracking system
- [ ] Payment integration with Pesapal
- [ ] File upload components for images

### Medium Priority
- [ ] Dispatcher and scanner dashboards
- [ ] Admin dashboard for system management
- [ ] NextAuth.js integration
- [ ] Error handling and loading states
- [ ] Charts and analytics components

## 🔧 Development Commands

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint

# shadcn/ui components
npx shadcn@latest add [component-name]
```

## 📞 API Integration

The frontend is configured to work with the Sokonet API backend. Make sure your API server is running on `http://localhost:3000` before starting the frontend.

### Key Features Ready for API Integration:
- Authentication (login, register, logout)
- Business dashboard with stats
- User dashboard with wallet and orders
- Product and category management
- QR code generation and management
- Order processing and tracking
- Payment integration with Pesapal

---

**Sokonet** - Modern Restaurant Management for the Digital Age 🍽️🚀
