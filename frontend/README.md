# Workfolk frontend

Responsive React + Vite single-page app for the two-sided freelance marketplace. The frontend connects to the Express API and supports client projects and proposals, freelancer service listings, orders, secure deliverable downloads, reviews, and Gemini-assisted drafting and matching.

## Local setup

Requirements: Node.js 20+ and the backend's PostgreSQL/Docker setup.

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

By default, Vite serves the app at `http://localhost:5173` and the API client targets `http://localhost:8080/api/v1`. Start the backend separately by following [the backend README](../backend/README.md); seed data is available after its migrations and seed command finish. Demo password for seeded users is `Password123!`.

| Role | Demo email |
| --- | --- |
| Client | `alice.client@example.com` |
| Freelancer | `clara.freelancer@example.com` |

Set `VITE_API_BASE_URL` to the API's versioned base URL and `VITE_ASSET_BASE_URL` to the origin that serves public backend uploads (for example `https://api.example.com`). Both values are build-time variables in Vite. Add the frontend origin to the backend's `CORS_ORIGIN` setting when the app is hosted on another origin.

## Architecture

- `src/api/` contains the Axios client and endpoint modules. API responses are unwrapped in one place; the request interceptor attaches the persisted JWT, and a 401 clears the session.
- `src/context/` owns the current authenticated profile and role helpers.
- `src/hooks/` contains TanStack Query queries and mutations with domain-level cache invalidation.
- `src/components/` contains shared UI, marketplace cards, order workflow controls, layout, and AI assistants.
- `src/pages/` contains route-level screens. Forms use React Hook Form and Zod schemas aligned with backend validation limits and payloads.
- `src/utils/` contains currency/date formatting and public asset URL resolution.

The private deliverable flow never constructs a storage object path in the browser. It requests `GET /orders/:id/deliverable-url` and navigates to the short-lived URL returned by the API.

## Build and preview

```powershell
npm run build
npm run preview
```

The production bundle is written to `dist/`. Set the two `VITE_*` variables before building; changing them after deployment does not change the compiled JavaScript.

## Deploy static files to Google Cloud Storage + Cloud CDN

1. Build with production API and asset origins:

   ```powershell
   $env:VITE_API_BASE_URL = "https://api.example.com/api/v1"
   $env:VITE_ASSET_BASE_URL = "https://api.example.com"
   npm run build
   ```

2. Create a public website bucket and upload the SPA bundle:

   ```powershell
   gcloud storage buckets create gs://YOUR_FRONTEND_BUCKET --location=YOUR_REGION
   gcloud storage buckets update gs://YOUR_FRONTEND_BUCKET --web-main-page-suffix=index.html --web-error-page=index.html
   gcloud storage rsync .\dist gs://YOUR_FRONTEND_BUCKET --recursive
   ```

3. Configure the bucket as a backend bucket behind an external Application Load Balancer and enable Cloud CDN on that backend. Add a URL-map/CDN error policy that serves `/index.html` for SPA routes, since a nested client-side URL is not a stored object. Attach a managed HTTPS certificate and the frontend domain to the load balancer. Restrict write access to the deployment identity; configure read access according to the bucket and load-balancer access model you choose.
4. Configure the API's CORS allowlist for the frontend domain. Verify direct navigation to nested client-side routes, HTTPS API calls, and public image uploads after DNS is live.

The GCS website settings provide an SPA fallback for missing paths. For a container-based Cloud Run deployment instead, the included multi-stage `Dockerfile` builds the same `dist/` output and serves it with the SPA fallback in `nginx.conf`:

```powershell
docker build --build-arg VITE_API_BASE_URL=https://api.example.com/api/v1 --build-arg VITE_ASSET_BASE_URL=https://api.example.com -t workfolk-frontend .
docker run --rm -p 8080:8080 workfolk-frontend
```
