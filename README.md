# TaskFlow — Task Management Application

A beautiful, functional, and responsive task management application built with **React**, **TypeScript**, and **Vite**. Features a modern Kanban-style interface, drag-and-drop task management, and sophisticated state handling via optimistic UI updates.

## 1. Overview

TaskFlow is designed to help teams organize projects and track task progress through a visual, intuitive interface. It bridges the gap between simple todo lists and complex project management suites by focusing on visual excellence and snappy performance.

**Tech Stack:**
- **Frontend:** React 19, TypeScript, Vite
- **Styling:** Tailwind CSS 4 (Custom design system)
- **State Management:** TanStack Query (React Query) for server state; React Hooks for local UI state.
- **Routing:** React Router 7
- **API Handling:** Axios with a decoupled service layer.
- **Backend (Mocked):** Mock Service Worker (MSW) and local state-mirroring for standalone operation.

---

## 2. Architecture Decisions

### Decoupled Service Layer
The API interactions are abstracted into a `services/` layer. Each service detects the `USE_MOCK` flag or checks the environment to decide whether to hit a real REST API or use the local mock state. This allows the frontend to be developed and reviewed without a live backend.

### Custom Component Architecture over UI Libraries
To ensure absolute control over styling and performance, this project uses a custom component library built natively with Tailwind CSS and Headless patterns.
- **Tradeoff:** It takes more time to build initial components (like Modals or Dropdowns) compared to using Radix/shadcn, but it eliminates dependency bloat and ensures the design is 100% consistent with the vision.
- **Inclusion:** We intentionally used `lucide-react` for iconography as it provides a clean, consistent visual language.

### Optimistic UI Updates
We used TanStack Query's mutation hooks to implement optimistic updates.
- **Why?** For actions like moving a task to "Done" or changing priority, the user expects instant feedback.
- **Reversion:** If the "API call" fails, the UI automatically rolls back to the previous state using the `onMutate` and `onError` callbacks.

---

## 3. Running Locally

Assume you have **Docker** and **Docker Compose** installed.

```bash
# 1. Clone the repository
git clone https://github.com/adityarajgautam/frontend.git taskflow
cd taskflow

# 2. Setup environment (optional, defaults provided)
cp .env.example .env

# 3. Spin up the application
docker compose up --build

# 4. Access the app
# The application will be available at http://localhost:3000
```

---

## 4. Running Migrations

This project currently uses a **Mocked Data Layer** for demonstration purposes. 
- **Automatic Initialization:** Data is seeded automatically when the application starts via `src/data/mockData.ts`.
- **Persistence:** In mock mode, changes are maintained in the browser's memory and local state during the session.
- **Real Backend:** If connecting to a real backend, migrations would be handled via the backend's migration tool (e.g., Prisma, Flyway).

---

## 5. Test Credentials

You can log in immediately using the following seed credentials:

- **Email:** `test@example.com`
- **Password:** `password123`

*(Note: In mock mode, other combinations also work, but these are the primary designated credentials for reviewers.)*

---

## 6. API Reference

While the backend is currently mocked, the frontend is built to interact with a RESTful API. The service layer supports the following endpoints:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/auth/login` | Authenticate user and return JWT |
| `POST` | `/auth/register` | Create a new user account |
| `GET` | `/projects` | List all projects for the user |
| `POST` | `/projects` | Create a new project |
| `GET` | `/projects/:id/tasks` | Get all tasks for a specific project |
| `POST` | `/projects/:id/tasks` | Add a task to a project |
| `PUT` | `/tasks/:id` | Update task details, status, or position |
| `DELETE` | `/tasks/:id` | Remove a task |

---

## 7. What You'd Do With More Time

1.  **Production Drag-and-Drop Library:** While the current HTML5 Drag & Drop implementation is lightweight, I would transition to a robust library like `@hello-pangea/dnd` or `dnd-kit` for better accessibility and smoother animations on mobile.
2.  **Comprehensive Test Suite:** I would add unit tests for the core logic (like status filtering and optimistic updates) using Vitest, and E2E tests using Playwright.
3.  **Real Backend Integration:** Complete the Node.js/PostgreSQL backend to replace the MSW layer, implementing real JWT rotation and session management.
4.  **Accessibility (a11y) Audit:** Ensure full ARIA compliance for the custom Kanban board and modal components to support screen readers.
5.  **Offline Support:** Implement a Service Worker for PWA capabilities, allowing users to view their tasks without an internet connection.
