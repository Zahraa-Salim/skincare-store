# Naturals by Earth — Frontend

React + TypeScript + Vite storefront. See the root README.md for full setup instructions.

## Development

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build
npm run preview    # preview production build
```

## Environment Variables

`.env.local` is already configured for local development:
```
VITE_API_URL=http://localhost:8000
```

For production, update `.env.production`:
```
VITE_API_URL=https://your-backend-domain.com
```
