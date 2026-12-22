# SpiceRoute — Restaurant Feedback Platform

SpiceRoute is a restaurant feedback and management platform for collecting customer feedback through QR codes, monitoring branch performance, managing restaurant operations, and generating AI-powered feedback summaries.

## Features

- Owner and manager authentication with role-based dashboards
- Restaurant and branch management
- Table management and QR code generation
- Public customer feedback in English, Bangla, and Banglish
- Feedback management, analytics, and AI-powered summaries
- Menu, billing, subscription, and platform administration workflows

## Technology Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **UI:** React 19, Tailwind CSS, Radix UI
- **HTTP client:** Axios
- **Data fetching:** TanStack React Query
- **Charts:** Recharts
- **Forms and validation:** React Hook Form, Zod
- **Notifications:** Sonner

## Requirements

- Node.js (use a current LTS release) and npm
- SpiceRoute backend running locally or at an accessible API address

## Getting Started

### 1. Clone and install

```bash
git clone <repository-url>
cd restaurant-frontend
npm install
```

### 2. Configure the API URL

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

The URL must point to the running SpiceRoute backend. If omitted, the frontend defaults to `http://localhost:8080`.

### 3. Start the development server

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
| `npm run lint` | Run the configured Next.js lint command |

## Main Routes

| Route | Description |
|---|---|
| `/` | Public landing page |
| `/login`, `/register` | Authentication |
| `/forgot-password`, `/reset-password` | Password recovery |
| `/verify-email`, `/verify-pending` | Email verification |
| `/dashboard` | Restaurant dashboard |
| `/dashboard/feedback` | Feedback management |
| `/dashboard/ai` | AI feedback insights |
| `/dashboard/branches` | Branch management |
| `/dashboard/menu` | Menu management |
| `/dashboard/qr` | QR code management |
| `/f/[qrToken]` | Public QR feedback experience |
| `/admin` | Platform administration |

## Backend

The frontend requires the SpiceRoute backend for authentication and application data. Configure `NEXT_PUBLIC_API_URL` to the backend base URL for the environment being used.

See the [backend repository](https://github.com/mrznur/spice-route-backend) for database setup, backend configuration, and API instructions.
