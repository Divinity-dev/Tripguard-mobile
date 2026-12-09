# TripGuard Mobile

React Native application for the TripGuard travel and accommodation platform.

The app is built with **Expo, Expo Router and JavaScript**. It will provide role-based experiences for travellers, accommodation owners and administrators while reusing the existing TripGuard API.

## Requirements

- Node.js 20.19+ (use the version required by the installed Expo SDK)
- npm
- Expo Go for early device testing; development builds will be used for production integrations

## Setup

```bash
npm install
cp .env.example .env
npx expo install --fix
npm start
```

Set `EXPO_PUBLIC_API_URL` to the base URL of the TripGuard backend, including `/api`.

Example:

```env
EXPO_PUBLIC_API_URL=https://your-tripguard-backend.example.com/api
```

Do not put Paystack secret keys, JWT secrets, Cloudinary secrets or other private credentials in Expo public environment variables. Values prefixed with `EXPO_PUBLIC_` are bundled into the client app.

## Project conventions

- JavaScript and ES modules; no TypeScript.
- Axios is the single API client.
- Access tokens are stored with Expo SecureStore, not AsyncStorage.
- Redux Toolkit uses explicit thunk functions rather than `createAsyncThunk`.
- TanStack Query handles server-state caching and refetching.
- Mobile-specific authentication will be added to the backend while preserving the existing web cookie session.
- Feature work is developed on feature branches and merged into `development`; `main` is reserved for stable releases.

## Branch plan

- `feature/app-foundation`
- `feature/authentication`
- `feature/accommodation-booking`
- `feature/safety-geolocation`
- `feature/account-dashboards`

## Product scope

The mobile app is intended to cover the existing web journeys: public discovery and contact, account registration and verification, traveller bookings and saved stays, owner listings and booking operations, payments, profile and account management, notifications, and administrator workflows supported by the API.
