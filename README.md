# YPA Client Fund Accounting System — Frontend UI

This repository contains the React frontend for the **YPA Real Accounting Software**. It provides a sleek, modern, and user-friendly interface for managing clients, tracking their investment funds, scheduling payouts, and logging financial transactions.

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18+ recommended)
- **npm** (comes with Node.js)

### Running the Application

This frontend is designed to work in tandem with the Spring Boot backend (`ypa-client-fund-accounting`). Ensure the backend is running on `http://localhost:8080` before you begin.

```bash
# 1. Install dependencies
npm install

# 2. Start the Vite development server
npm run dev
```

The application will typically start on `http://localhost:5173` or `http://localhost:5174`. Open the provided link in your browser to view the application.

## 🏗️ Project Architecture & Features

This React frontend is built as a Single Page Application (SPA) utilizing Vite for extremely fast build times and hot reloading. 

### Core Modules
- **Clients Module**: View and manage all investors.
- **Funds Module**: Track the specific financial arrangements (Funds) associated with each client, including initial amounts, current principal, and custom interest rates.
- **Transactions Module**: Log all incoming and outgoing financial activity (`FUND_RECEIVED`, `PAYOUT`, `PRINCIPAL_WITHDRAWAL`, etc.).
- **Payouts Module**: Schedule and monitor monthly payouts based on the specific rules of each fund.

### Design Aesthetics
The application features a modern, premium design system:
- **Glassmorphism**: Subtle translucent backgrounds and soft blurs for a modern aesthetic.
- **Dynamic Interactions**: Micro-animations on buttons and table rows for a responsive feel.
- **Vibrant Color Palette**: A carefully curated color palette that avoids generic primary colors in favor of a customized, high-end look.

## 🛠️ Tech Stack
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Vanilla CSS (Custom Design System utilizing CSS Variables)
- **Routing**: React Router (if implemented)
- **Icons**: Lucide React

*Note: This frontend expects to consume REST APIs exposed by the companion Spring Boot Java backend.*
