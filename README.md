[![CI Tests](https://github.com/YOUR_OWNER/YOUR_REPO/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/YOUR_OWNER/YOUR_REPO/actions/workflows/ci.yml)

# Django + Next.js Full-Stack Starter

Full-stack application with a Django REST Framework backend (`JWT` authentication, `BookPageNumberPagination`, and CSRF protection) and a Next.js + React + Redux Toolkit + Tailwind CSS frontend built for static export and Nginx serving.

## Project Structure & Setup

* **Backend (`backend/`)**: Django + Django REST Framework API (`GET`/`POST /api/books/`, JWT token endpoints). Install dependencies from `backend/requirements.txt` and run migrations/server or start via Docker Compose.
* **Frontend (`frontend/`)**: Next.js application configured for static export (`output: "export"`, `distDir: "build"`) and served by Nginx in production (`frontend/Dockerfile`).
  * Install dependencies: `cd frontend && npm ci` (or `npm install`)
  * Local development: `npm run dev`
  * Production static build: `npm run build`

## Docker Compose Deployment

Build and start the stack from the project root:

```bash
docker compose up --build -d
docker compose ps
