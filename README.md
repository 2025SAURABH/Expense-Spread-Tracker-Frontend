# Modern Neon Expense Sharing App

This project is a modern expense sharing application built with React and a Node.js backend (implied by API calls). It allows users to create groups, add members, track expenses, and settle debts.

## Features

*   **User Management**: Create and manage users.
*   **Group Management**: Create groups with a specific currency and add members.
*   **Expense Tracking**: Add expenses to groups, specifying who paid and how the expense is split (equal, exact, percentage).
*   **Balance View**: See individual balances within a group and overall group balances.
*   **Debt Simplification**: View suggested settlements to minimize transactions.
*   **Settle Debt**: Functionality to record debt settlements between users.

## Setup and Installation

To get this project up and running locally, follow these steps:

### Prerequisites

*   Node.js (LTS version recommended)
*   npm or Yarn
*   A running backend API (as indicated by `http://localhost:8080/api` in `api.ts`)

### Frontend Setup

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd project-bolt-sb1-rkcvsqra/project
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    # or
    yarn install
    ```
3.  **Configure API Base URL:**
    Create a `.env` file in the project root and add your backend API URL.
    ```
    VITE_API_BASE_URL=http://localhost:8080/api
    ```
    (Adjust `http://localhost:8080/api` if your backend is running on a different address/port).
4.  **Run the development server:**
    ```bash
    npm run dev
    # or
    yarn dev
    ```
    The application should now be running on `http://localhost:5173` (or another port if 5173 is in use).

### Backend Setup (Assumed)

This frontend project relies on a backend API. Ensure your backend is running and accessible at the `VITE_API_BASE_URL` specified in your `.env` file. The API endpoints used are:
*   `/users`
*   `/groups`
*   `/groups/:groupId/members/:userId`
*   `/expenses`
*   `/expenses/group/:groupId`
*   `/balances/group/:groupId`
*   `/balances/group/:groupId/simplified`
*   `/balances/group/:groupId/user/:userId/detailed`
*   `/balances/group/:groupId/user/:userId/balances-with-others`
*   `/transactions/settle`

## Usage

1.  **Select a User**: Upon launching, you might be prompted to select a user or create one.
2.  **Create/Join a Group**: Create a new group or join an existing one using a shared link.
3.  **Add Expenses**: Within a group, add new expenses, specifying who paid and how it's split.
4.  **View Balances**: Check the "Group Balances" and "Suggested Settlements" sections to see who owes whom.
5.  **Settle Debts**: Click the "Settle Debt" button to open the modal, select a person you owe, and record the settlement.

## Project Structure

```
.
├── public/
├── src/
│   ├── components/
│   │   ├── AddMemberModal.tsx
│   │   ├── Layout.tsx
│   │   ├── LoadingSpinner.tsx
│   │   ├── NeonButton.tsx
│   │   ├── NeonCard.tsx
│   │   └── SettleDebtModal.tsx
│   ├── pages/
│   │   ├── AddExpense.tsx
│   │   ├── CreateGroup.tsx
│   │   ├── Dashboard.tsx
│   │   ├── GroupDetails.tsx
│   │   ├── JoinGroup.tsx
│   │   └── UserSelection.tsx
│   ├── services/
│   │   └── api.ts
│   ├── types/
│   │   └── index.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

## Development Notes

*   The application uses React with TypeScript.
*   Styling is handled by Tailwind CSS.
*   API interactions are managed through `src/services/api.ts`.
*   State management is primarily handled by React's `useState` and `useEffect` hooks.