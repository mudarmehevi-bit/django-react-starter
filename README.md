# Django + React Full-Stack Starter

Full-stack application with a Django REST Framework backend (`JWT` authentication, `BookPageNumberPagination`) and a React + Redux Toolkit + Tailwind CSS frontend.

## CI/CD & Multi-Arch Docker Hub Publishing

The GitHub Actions workflow in `.github/workflows/ci.yml` runs automatically on pushes and pull requests to `main`:

1. **Lint (`lint`)**: Sets up Python and Node.js with dependency caching, runs `flake8` on `backend`, and runs `eslint` on `frontend/src`.
2. **Test (`test`)**: Executes `python -m pytest` for the Django backend and `CI=true npm test -- --watchAll=false` + `npm run build` for the React frontend.
3. **Build & Push (`build-and-push`)**: On pushes to `main` after tests pass, sets up QEMU and Docker Buildx, authenticates to Docker Hub using `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` GitHub Secrets, and builds/pushes `linux/amd64,linux/arm64` images for both `backend` and `frontend` tagged with `${{ github.sha }}` and `latest`.

### Required GitHub Secrets
- `DOCKERHUB_USERNAME`: Your Docker Hub username.
- `DOCKERHUB_TOKEN`: A Docker Hub Personal Access Token.
## Web Security & CSRF Protection Flow (Day 36)

1. **Cookie Extraction (`getCsrfToken`)**: Reads the `csrftoken` cookie from `document.cookie` on the client (`frontend/utils/csrf.js`).
2. **Request Interceptor (`csrfFetch`)**: Automatically attaches `X-CSRFToken: <token>` and `credentials: "include"` on state-changing HTTP methods (`POST`, `PUT`, `PATCH`, `DELETE`).
3. **Mutating Operations**: Book creation (`POST /api/books/`) on `/books` sends the `X-CSRFToken` header alongside the JSON payload.
4. **Verification**:
   - **Without `X-CSRFToken` / valid CSRF cookie**: Django's CSRF protection rejects state-changing requests with `403 Forbidden`.
   - **With `X-CSRFToken` matching `csrftoken` cookie**: State-changing requests succeed (`201 Created` / `200 OK`).
