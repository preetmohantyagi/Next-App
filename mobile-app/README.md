# ShopPilot Mobile

Expo + React Native application for Android and iOS. It reuses the ShopPilot
visual language and calls the existing Next.js same-origin API proxies; it does
not call Express directly or read the HTTP-only access token.

## Setup

1. Copy `.env.example` to `.env`.
2. Set `EXPO_PUBLIC_API_BASE_URL` to the reachable Next.js origin.
   - iOS simulator: `http://127.0.0.1:3000`
   - Android emulator: `http://10.0.2.2:3000`
   - Physical device: use the computer's LAN IP and make sure Next.js accepts
     connections on the LAN.
3. Set `EXPO_PUBLIC_REQUEST_ORIGIN` to the exact `FRONTEND_ORIGIN` configured
   for Next.js. The mobile app sends this origin on requests that change data;
   the Next.js proxy performs the backend CSRF check.
4. Start the Express service and Next.js app, then run `npm start` in this folder
   and open the app in Expo Go or a development build. Chat message sending also
   requires the existing Python AI service.

Requests use the native networking cookie jar for the HTTP-only login cookie;
JavaScript never reads the token. Verify cookie persistence on each target
device before a production release.

Product results are the backend's sample catalog. Chat recommendations can be
temporary, budget optimization modifies the draft cart, and approval changes
cart status only; it is not a purchase. The backend does not retrieve approved
carts after reload.
