
# EventHub Frontend

A modern, responsive, and feature-rich frontend application for the EventHub platform. This application allows attendees to discover events and purchase tickets, while providing organizers with a powerful dashboard to manage events, track ticket sales, and validate QR codes.

## 🚀 Tech Stack

This project is built using modern web development standards and tools:

* **Framework:** React


* **Build Tool:** Vite


* **Language:** TypeScript


* **Styling:** Tailwind CSS (implied by `index.css` and `components.json`)


* **UI Components:** shadcn/ui (Radix Primitives + Tailwind)


* **Code Formatting & Linting:** ESLint and Prettier



## ✨ Key Features

Based on the routing and component structure, the application supports the following core features:

* **Role-Based Access Control:** Custom hooks (`use-roles.tsx`) and protected routes (`protected-route.tsx`) to manage Attendee vs. Organizer views.


* **Event Discovery:** Dedicated pages for attendees to view published events (`published-events-page.tsx`) and purchase tickets (`purchase-ticket-page.tsx`).


* **Organizer Dashboard:** Comprehensive dashboards for organizers to:
* View overviews (`dashboard-page.tsx`)


* List and manage events (`dashboard-list-events-page.tsx`, `dashboard-manage-event-page.tsx`)


* Track and view ticket sales (`dashboard-list-tickets.tsx`, `dashboard-view-ticket-page.tsx`)




* **QR Code Validation:** A dedicated page for event staff/organizers to scan and validate attendee ticket QR codes (`dashboard-validate-qr-page.tsx`).


* **Authentication:** Login and callback handling pages (`login-page.tsx`, `callback-page.tsx`).



## 📂 Project Structure

The codebase follows a modular and scalable structure:

```text
├── public/               # Static assets (event images, SVG icons)
├── src/
│   ├── assets/           # React and Vite SVGs
│   ├── components/       # Reusable UI elements
│   │   ├── ui/           # Base shadcn/ui components (buttons, cards, dialogs, etc.)
│   │   └── ...           # Composite components (nav-bar, event cards, pagination)
│   ├── domain/           # TypeScript interfaces and domain models
│   ├── hooks/            # Custom React hooks (e.g., use-roles)
│   ├── lib/              # Utility functions and API connection logic (api.ts)
│   └── pages/            # Top-level page components and views
├── components.json       # UI component library configuration
├── eslint.config.js      # Linter configuration
├── tsconfig.json         # TypeScript configuration
└── vite.config.ts        # Vite bundler configuration

```

## 🛠️ Getting Started

### Prerequisites

Make sure you have Node.js and npm (or pnpm/yarn) installed on your machine.

### Installation

1. Clone the repository.
2. Navigate to the project directory:
```bash
cd EventHub-Frontend

```


3. Install the dependencies:
```bash
npm install

```



### Running the Development Server

To start the application in development mode, run:

```bash
npm run dev

```

The application will typically be available at `http://localhost:5173`.

### Building for Production

To create a production-ready build, run:

```bash
npm run build

```

The output will be generated in the `dist/` directory.

## 🔗 Backend Connection

The frontend communicates with the backend via the logic defined in `src/lib/api.ts`. Ensure your backend server (e.g., Spring Boot or Node.js) is running and accessible at the expected endpoint to fetch events, process logins, and validate tickets.
