# Njik (نجيك) — Social/Dating App

## Project Overview
Full-stack Arabic RTL social/dating app with:
- **Mobile app** (Expo React Native, `artifacts/mobile-app`)
- **Admin Dashboard** (React + Vite, `artifacts/admin-dashboard`)
- **API Server** (Express 5 + TypeScript, `artifacts/api-server`)

## Stack
- **Monorepo**: pnpm workspaces
- **Node.js**: 24
- **Mobile**: Expo SDK, Expo Router, React Native
- **Dashboard**: React + Vite + Tailwind + shadcn/ui + Wouter
- **API**: Express 5, TypeScript (esbuild), Pino logger
- **Database**: Firebase Firestore (in-memory store fallback when Firebase unavailable)
- **Auth**: Firebase Auth + demo token fallback
- **Notifications**: FCM (in-memory fallback)

## Structure
```
artifacts/
  api-server/           # Express API (port 8080)
    src/
      lib/
        firebase.ts     # Firebase admin SDK + firebaseAvailable flag
        store.ts        # In-memory data store (rooms, users, notifications)
        helpers.ts
        logger.ts
      routes/
        admin.ts        # Admin API routes (uses store fallback)
        rooms.ts        # Rooms CRUD (public GET, auth required for POST/PATCH/DELETE)
        notifications.ts
        auth.ts, users.ts, chat.ts, ...
      middlewares/
        auth.ts         # requireAuth + requireAdmin (demo_admin_token supported)
  mobile-app/           # Expo app (Arabic RTL, dark theme)
    app/
      (tabs)/
        index.tsx       # Discover screen with filter bottom sheet
        rooms.tsx       # Rooms screen (fetches from API)
        ...
    contexts/
      AuthContext.tsx
      AppContext.tsx
      NotificationsContext.tsx  # Real-time notifications with API polling
  admin-dashboard/      # Arabic RTL admin (Cairo font)
    src/
      contexts/
        ThemeContext.tsx  # Runtime color customization
      pages/
        dashboard.tsx, users.tsx, rooms.tsx, games.tsx,
        settings.tsx, reports.tsx, ...
```

## Key Features
### API Server
- **Demo mode**: Works without Firebase. Uses `src/lib/store.ts` (in-memory store seeded with Arabic sample data)
- **Shared store**: Both mobile app and admin dashboard call the same API → same data
- **Auth tokens**: `demo_admin_token` for admin dashboard, `demo_<userId>` for mobile app
- Firebase is used automatically when `FIREBASE_SERVICE_ACCOUNT_JSON` is provided

### Mobile App
- **Discover screen**: Full redesign — online users story strip, filter bottom sheet (gender, age range, country, interests, online-only, VIP-only)
- **Rooms**: Fetches real data from API with pull-to-refresh, category filter
- **Notifications**: Context with polling, badge count, mark-read actions
- **API URL**: Set via `EXPO_PUBLIC_API_URL` in `.env`

### Admin Dashboard
- **Full Arabic RTL**: Cairo font, all 12+ pages in Arabic
- **Theme customization**: 8 presets + HSL sliders, localStorage persistence
- **Real data**: Uses shared store via API → sees same rooms as mobile app
- **Demo login**: `admin@example.com` / `admin` → uses `demo_admin_token`
- **Games section**: CRUD for 3 game types (room/chat/standalone)

## Environment Variables
| Variable | Where | Notes |
|---|---|---|
| `FIREBASE_PROJECT_ID` | API server | Required (`njik-app`) |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | API server | Optional — enables real Firestore |
| `SESSION_SECRET` | API server | Session signing |
| `EXPO_PUBLIC_API_URL` | Mobile app `.env` | Points to Replit dev domain API |

## API Endpoints (demo mode works without Firebase)
- `GET /api/rooms` — public, no auth
- `GET /api/rooms/:id` — public
- `POST /api/rooms` — create room (auth required)
- `GET /api/notifications` — user notifications (auth)
- `POST /api/notifications/read-all` — mark all read
- `GET /api/admin/stats` — dashboard stats (admin auth)
- `GET /api/admin/rooms` — all rooms (admin auth)
- `POST /api/admin/rooms/:id/close` — close room (admin auth)
- All other admin routes (users, reports, gifts, etc.)

## Design
- **Mobile colors**: primary `#FF4E8D`, accent `#F9CA24`, bg `#0D0B14`
- **Admin colors**: configurable via ThemeContext, default pink/purple
- **Direction**: RTL throughout
- **Font**: Cairo (admin), Inter (mobile)
