# Invoixer - Professional Quote Generator

A modern, mobile-first web application for creating professional quotes in under 2 minutes. Built for freelancers, contractors, and small businesses.

## Features

- **Quick Quote Creation**: Create professional quotes in less than 2 minutes
- **Client Management**: Store and manage client information
- **Service Library**: Reusable services/products with pricing
- **PDF Export**: Generate professional PDF quotes
- **Status Tracking**: Track quote status (Draft, Sent, Accepted, Declined, Expired)
- **Dashboard Analytics**: View conversion rates and revenue statistics
- **Local Storage**: Data persists in browser localStorage
- **Mobile-First Design**: Responsive design optimized for mobile use

## Tech Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS v4
- **Routing**: React Router v6
- **Forms**: React Hook Form
- **PDF Generation**: jsPDF with jspdf-autotable
- **Icons**: Lucide React
- **Build Tool**: Vite

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd Invoixer

# Install dependencies
npm install

# Start development server
npm run dev
```

### Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/
│   ├── layout/
│   │   ├── Layout.tsx
│   │   └── Sidebar.tsx
│   └── ui/
├── contexts/
│   └── AppContext.tsx
├── pages/
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   ├── Clients.tsx
│   ├── Services.tsx
│   ├── Quotes.tsx
│   ├── QuoteForm.tsx
│   ├── QuoteView.tsx
│   └── Settings.tsx
├── types/
│   └── index.ts
├── utils/
│   ├── calculations.ts
│   ├── pdf.ts
│   └── storage.ts
├── App.tsx
├── main.tsx
└── index.css
```

## Usage

1. **Onboarding**: Enter your company information on first visit
2. **Add Clients**: Create client profiles with contact information
3. **Add Services**: Build a library of your services with pricing
4. **Create Quotes**: Select a client, add line items, and generate quotes
5. **Export PDF**: Download professional PDF quotes to send to clients
6. **Track Status**: Update quote status as clients respond

## Data Storage

All data is stored locally in your browser's localStorage. You can:
- Export data as JSON backup from Settings
- Import data from a previous backup
- Clear all data if needed

## License

MIT License
