# TripGuard Mobile

The React Native companion app for the TripGuard accommodation and travel platform.

Built with **Expo SDK 58, Expo Router and JavaScript**. The app targets three account roles: travellers, property owners and administrators.

## Requirements

- Node.js 22.13 or later
- npm
- Android Studio / Android emulator or an iOS simulator (macOS required for local iOS builds)
- Expo Go for early UI testing; use a development build for production native integrations

## Setup

```bash
npm install
cp .env.example .env
npx expo install --fix
npx expo-doctor
npm start
```

Set `EXPO_PUBLIC_API_URL` to the TripGuard backend base URL, including `/api`.

Set the two Cloudinary values if property owners should upload accommodation photos:

```env
EXPO_PUBLIC_API_URL=https://tripguard-backend.vercel.app/api
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your-unsigned-upload-preset
```

The Cloudinary preset must be an **unsigned upload preset** restricted to the required image formats and upload folder. Never put the Cloudinary API secret, Paystack secret key, JWT secret or any other private credential in an Expo public environment variable. Values prefixed with `EXPO_PUBLIC_` are bundled into the client app.

## Implemented feature areas

- **Foundation:** Expo Router, shared theme, Redux Toolkit, TanStack Query, Axios and SecureStore.
- **Authentication:** traveller and owner registration, email verification prompts, native Bearer login, session restoration, password reset and logout.
- **Discovery:** search, state/city/LGA, price, guest and accommodation-type filters, sorting, pagination, nearby search, saved stays, details and reviews.
- **Booking and payments:** availability checks, date selection, optional trusted safety contact, booking creation, Paystack hosted checkout and server-side payment verification.
- **Trip safety:** traveller check-in/check-out notifications to the trusted contact and administrator safety monitoring.
- **Traveller:** bookings, booking details, cancellation, saved stays, reviews, notifications and profile/security.
- **Property owner:** dashboard, property create/edit/delete, Cloudinary photo upload, GPS coordinates, unavailable-date management, booking management, guest reviews and Paystack settlement-account setup.
- **Administrator:** dashboard, user management, accommodation and booking management, payments, reports, email campaigns, contact inbox, notifications, account email-verification overview and safety monitoring.
- **Public pages:** about, contact and privacy.

The app intentionally mirrors the current backend contract. For example, it does not claim to provide SOS dispatch, continuous background tracking, or identity-document/KYC approval because those services are not currently exposed by the backend API.

## Native builds\n\nThe repository includes EAS profiles for internal development builds, preview builds and production builds. After linking the project to your Expo account, you can create an Android preview build with:\n\n```bash\nnpx eas-cli build --profile preview --platform android\n```\n\nFor iOS, use `--platform ios` from a supported build environment. EAS project linking, signing credentials, app-store metadata and production testing still need to be completed.\n\n## Project conventions

- JavaScript and ES modules; no TypeScript.
- Axios is the single API client.
- Mobile access tokens are stored with Expo SecureStore and sent using `Authorization: Bearer`.
- The backend continues to support the web app's existing HTTP-only cookie sessions.
- Redux Toolkit uses explicit thunk functions rather than `createAsyncThunk`.
- TanStack Query handles server-state caching and refetching.
- Feature work is merged into `development`; `main` is reserved for stable releases.

## Feature branches

- `feature/app-foundation`
- `feature/authentication`
- `feature/accommodation-booking`
- `feature/safety-geolocation`
- `feature/account-dashboards`

## Validation still required

The source has been reviewed against the current backend routes, but it still needs a local dependency install, Expo Doctor, Android/iOS device testing, and live backend/Paystack sandbox testing. In particular, test the native cookie-independent Bearer login, image uploads, Nigeria date handling, and trusted-contact notification emails before a production release.
