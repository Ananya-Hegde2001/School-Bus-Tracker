# School Bus Tracking System (MERN + React Native Monorepo)

A production-ready (scaffold) school bus tracking platform similar in concept to BabyBus. Includes:
- Backend (Node.js, Express, MongoDB, Redis, Socket.IO) with JWT auth, role-based access, geofencing, ETA, Docker.
- Web Admin/Dispatcher Dashboard (React + Tailwind + Socket.IO real-time map).
- Driver Mobile App (Expo React Native) with background location and trip control.
- Parent Mobile App (Expo React Native) with live bus tracking and push notifications.

## Monorepo Structure
```
backend/            Express API + Socket.IO + Mongoose + Redis
web/                Vite React dashboard (Tailwind)
mobile-driver/      Expo app for drivers
mobile-parent/      Expo app for parents
shared/             Reusable code (types, validation schemas)
```

## Initial Setup
1. Install Node.js (>=18) and Yarn or npm.
2. Copy `.env.example` to `.env` and fill secrets.
3. Run Docker services:
```
docker compose up -d
```
4. Install dependencies per package folder (will be added in subsequent steps).

## Environment Variables (`.env.example`)
See file for required keys.

## Roadmap (High-Level)
- [ ] Implement models & auth
- [ ] Socket.IO real-time location pipeline
- [ ] Geofencing & ETA (Google Directions API)
- [ ] Web dashboard map & trip management
- [ ] Driver background tracking & offline queue
- [ ] Parent live tracking & notifications
- [ ] CI/CD workflows

## Deployment Targets
- Backend: Render / AWS ECS / Docker
- Web: Vercel / Netlify
- Mobile: Play Store / App Store (EAS build later)

## License
MIT (adjust as needed).
