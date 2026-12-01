# SpiceRoute — Restaurant Feedback Platform

SpiceRoute is a restaurant feedback and management platform that helps restaurant owners collect customer feedback through QR codes, monitor branch performance, manage restaurant operations, and generate AI-powered feedback summaries.

## Features

- Public landing page and restaurant registration
- Owner and manager authentication
- Role-based dashboard access
- Restaurant branch management
- Table management and bulk table creation
- QR code generation for tables and branches
- Public customer feedback forms
- English, Bangla, and Banglish feedback support
- Feedback management and analytics
- AI-powered feedback summaries
- Platform administration

## Technology Stack

- **Framework:** Next.js 14
- **Language:** TypeScript
- **UI:** React 18, Tailwind CSS, Radix UI
- **HTTP client:** Axios
- **Data fetching:** TanStack React Query
- **Charts:** Recharts
- **Forms and validation:** React Hook Form, Zod
- **Notifications:** Sonner

## Requirements

- Node.js and npm
- SpiceRoute backend running locally or at an accessible API address

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd restaurant-frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

The API URL should point to the running SpiceRoute backend.

If `NEXT_PUBLIC_API_URL` is not configured, the frontend defaults to `http://localhost:8080`.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run Next.js linting |

## Main Application Routes

| Route | Description |
|---|---|
| `/` | Public landing page |
| `/login` | User login