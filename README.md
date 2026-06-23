# Expense Manager

A modern, full-stack expense tracking application built with React, Vite, and Express. Track spending, manage categories, analyze trends, and save backups through a REST API backend.

## 🎯 Features

- **📊 Dashboard**: Real-time spending overview with category breakdown and monthly trends
- **➕ Quick Entry**: Rapidly log expenses with amount, category, description, and payment method
- **📋 Ledger**: Complete transaction history with advanced search, filtering, and inline editing
- **📈 Reports**: Flexible financial analysis by month, quarter, or half-year with visual charts
- **🏷️ Categories**: Create custom categories with color coding and icon selection
- **💾 Backup & Restore**: Export and import JSON backups
- **🌓 Dark Mode**: Full light/dark theme support
- **💱 Multi-Currency**: Support for ₹, $, €, £, ¥, and more

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd expense-manager
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Build the application**
   ```bash
   npm run build
   ```

## 📁 Project Structure

```
expense-manager/
├── src/                # React front-end source code
│   ├── pages/          # Application pages
│   │   ├── Dashboard.tsx
│   │   ├── AddExpense.tsx
│   │   ├── Ledger.tsx
│   │   ├── Reports.tsx
│   │   ├── Categories.tsx
│   │   └── Settings.tsx
│   ├── components/     # Reusable UI components
│   ├── context/        # React Context providers
│   ├── lib/            # Utilities and shared types
│   └── App.tsx         # Main application component
├── server/             # Express backend source code
│   └── index.js        # REST API server
├── public/             # Static assets
└── package.json        # Dependency and script configuration
```

## 💻 Tech Stack

- **Frontend**: React 19 + TypeScript
- **Build**: Vite
- **Backend**: Express + Node.js
- **Database**: MongoDB via MongoDB Atlas
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **State**: React Context API

## 🔧 Development

### Available Scripts

```bash
# Start development frontend and backend together
npm run dev

# Build frontend for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

## 📊 Data Model

**Categories**
```ts
id: number
name: string
color: string
icon: string
```

**Expenses**
```ts
id: number
amount: number
category_id: number
description: string
date: string
payment_method: string
created_at: string
```

**Settings**
```ts
currency: string
theme: string
```

## 📦 Backend

The Express backend serves REST endpoints under `/api` and stores data in MongoDB. The frontend uses the Vite proxy to `http://localhost:4000` during development.

## 🔒 Privacy

- All user data is stored through your chosen backend
- No tracking or analytics included
- Full control over your financial data

