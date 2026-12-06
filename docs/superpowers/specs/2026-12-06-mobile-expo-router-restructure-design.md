# FE/MOBILE — Expo Router restructure (Customer scope, v1)

Date: 2026-12-06
Status: draft v3 — awaiting approval (rev3: scope reduced to structure + empty files)

## Scope of this deliverable — SCAFFOLD ONLY

The human partner's instruction: **build the structure and empty files, no code.**

That means this deliverable is:

- **In scope:** the directory tree, every file in it created, config files (`package.json`, `app.json`, `tsconfig.json`, `babel.config.js`, `metro.config.js`, `.env.example`) filled in with the exact required values, dependencies installed so `package.json` + `package-lock.json` match `node_modules`, `App.tsx` / `index.ts` removed, `FE/MOBILE/.gitignore` updated.
- **Out of scope:** every screen body, every service implementation, `AuthContext`, `core/api.ts`, `core/socket.ts`, `core/storage.ts`, `core/events.ts`, `core/token.ts`, `core/error.ts`, all `types/domain/*`, all `components/*`, all `utils/*`, the BE changes (`auth.controller.ts` mobile branch, `order.controller.ts` `order:updated` emit, the two CORS lists), and the driver GPS relocation *logic* (the file is created empty; the `App.tsx` GPS code is preserved in git history and re-implemented in v2, not ported now).

**Consequence:** after this deliverable the app **does not run**. `expo-router` is wired up and the routes resolve, but every route renders an empty screen and `AuthContext` has no implementation. The empty files are contracts and scaffolding, not working software. The first implementation task is the `core/` layer + `AuthContext` + `types/domain/*`, and the BE changes must land before or with it.

**Two decisions are therefore deferred** (they were open when the human partner chose "scaffold only"): whether the BE gets the `order:updated` emit (A5), and what a DRIVER login shows in v1 (A6/A4). The scaffold reserves the seams for both — `src/hooks/useOrderStatus.ts` exists empty, `src/app/(driver)/` exists empty — so neither choice has to be re-litigated when the code lands.

## Intent

`FE/MOBILE` is currently one 380-line `App.tsx` doing login + socket.io + foreground GPS tracking in one file, with no `src/`, no router, and no route files. It has no screens beyond a login form and a GPS debug readout. The goal is a real customer-facing food-delivery app on Expo Router, structured the same way `FE/WEB` was structured in commit `6ed4cb6`, so the two frontends share conventions (services/core, types/domain, config, utils).

v1 ships **CUSTOMER only**. Driver screens exist in the structure but are not implemented — `src/app/(driver)/` and `src/components/driver/` are created empty. The driver socket/GPS code currently in `App.tsx` is **not** relocated in this deliverable (see Scope above); the file `src/hooks/useLocationTracking.ts` is created empty as the seam for it, and the original implementation stays recoverable from git history until v2.

## Why now

Two concrete defects in the current state:

1. **The manifest does not match the install.** Every single declared dependency is drifted:

   | Package | `package.json` | `node_modules` |
   |---|---|---|
   | `expo` | `~57.0.26` | `58.1.1` |
   | `expo-dev-client` | `~57.0.19` | `58.0.22` |
   | `expo-location` | `~57.0.20` | `58.0.24` |
   | `expo-status-bar` | `~57.0.1` | `58.0.5` |
   | `expo-task-manager` | `~57.0.21` | `58.0.15` |
   | `react-native` | `0.86.3` | `0.88.1` |

   Additionally, these are physically in `node_modules` but absent from **both** `package.json` and `package-lock.json`: `expo-router 58.0.34`, `expo-secure-store 58.0.3`, `expo-constants 58.0.16`, `expo-linking 58.0.17`, `react-native-reanimated 4.7.1`, `react-native-worklets 0.13.2`, `react-native-gesture-handler 3.3.0`, `react-native-screens 4.30.1`, `react-native-safe-area-context 5.11.1`, `react-dom 19.3.0`, `react-native-web 0.21.4`, `@expo/log-box 58.0.15`, `@expo/metro-runtime 58.0.18`.

   A fresh `npm ci` produces an app with no router. This is a reproducibility bug, not a style preference.

2. **The refresh-token flow cannot work on native.** `BE/src/controllers/auth.controller.ts:11-20` sets the refresh token as an `__Host-refreshToken` cookie with `httpOnly`, `secure`, `sameSite: "none"`, `partitioned`. React Native's `fetch` has no cookie jar, so the cookie is never sent back and the session dies when the access token expires. (`secure: true` also means the `Set-Cookie` is dropped entirely over plain HTTP, so on a LAN-IP dev backend the cookie is never set at all.) `logoutAPI` (`auth.controller.ts:176`) already falls back to `body.refreshToken`, which is the existing hook for a body-based mobile path.

## Goals

- Customer can: log in, browse restaurants, view a restaurant's menu, add to cart, set a delivery address, place an order, track order status, view order history, view wallet balance and transactions.
- Navigation is file-based via `expo-router` with role-scoped route groups.
- `npm ci` on a clean checkout yields a runnable app. Manifest and lockfile both correct.
- Structure mirrors `FE/WEB` conventions so the two apps are navigable by the same mental model.

## Non-goals

- DRIVER UI (socket + GPS plumbing only).
- Restaurant-owner, admin, and vendor surfaces — `BE/src/controllers/auth.controller.ts:8-9` already separates these: `MOBILE_ROLES = ["CUSTOMER", "DRIVER"]`, `WEB_ROLES = ["ADMIN", "OWNER", "RESTAURANT"]`, with `/staff-login` for the web. The mobile app never authenticates as the other three.
- Voucher discovery, promo browsing, notifications centre, live driver map. These are reachable later without restructuring.
- EAS build/submit pipeline changes. `eas.json` and the existing `extra.eas.projectId` stay as they are.

## Anti-goals

- A rewrite of `FE/WEB` conventions. Reuse them; do not improve them in this task.
- Adding a state-management library (Redux/Zustand/Jotai). `AuthContext` + React state is enough at this scope, and `FE/WEB` uses plain context.
- Adding a data-fetching library (React Query/SWR). `FE/WEB` uses plain `useEffect` + service calls.

## Constraints

| Constraint | Source |
|---|---|
| Expo SDK 57 → 58 upgrade required | manifest vs install drift (table above) |
| `expo-router` needs `main: "expo-router/entry"`, a babel plugin, `scheme` in `app.json`, and an explicit `"plugins": ["expo-router"]` entry | Expo Router docs; SDK 57/58 does **not** auto-inject the plugin entry |
| Background location needs `expo-task-manager` + the `expo-location` config plugin | already in `app.json` plugins |
| Token storage must use `expo-secure-store` (Keychain/Keystore) on native | `expo-secure-store` is in `node_modules`, not in the manifest |
| `expo-secure-store` has **no web implementation** | Expo docs — the web build needs a `localStorage` fallback behind one storage interface |
| BE must return `refreshToken` in the response body for mobile | `__Host-` cookie unusable on native |
| BE CORS must allow the Expo web origin — in **two** places | `BE/src/server.ts:25-29` (HTTP) and `BE/src/configs/socket.ts:13-19` (socket.io) are separate hardcoded arrays |
| `tsconfig.json` needs `paths: { "@/*": ["./src/*"] }` **and** Metro needs a matching `resolver.alias` | `tsconfig` paths alone do not resolve at runtime under Metro |
| `axios` is not in `FE/MOBILE` at all — not in the manifest, not in the lockfile, not in `node_modules` | the `core/api.ts` design depends on it |

## Approaches considered

### A1 — Routing

| Option | How | Trade-off |
|---|---|---|
| **expo-router (chosen)** | `src/app/` file-based routes, `(customer)` / `(driver)` groups, nested `Tabs` + `Stack` | Deep links, native headers, tabs for free. Requires `main` + babel + `scheme` + plugin-entry changes. |
| Keep `App.tsx`, hand-rolled navigation | `useState` holding a screen enum | No config churn, but no deep linking, no native back behaviour, no headers, and every new screen means editing the switch. Rejected: does not scale to the ~11 customer screens in scope. |
| Two separate apps | `FE/MOBILE/customer` + `FE/MOBILE/driver` | Cleanest isolation, but two EAS projects, two bundle IDs, two build pipelines, and duplicated auth/logic. Rejected: v1 is customer-only, so the driver app would be an empty shell — the split would cost more than it saves and would need revisiting when driver UI starts. |

### A2 — Auth / refresh token on native

| Option | How | Trade-off |
|---|---|---|
| **Body + secure-store (chosen)** | BE returns `{ accessToken, refreshToken }` in the JSON body on `/api/auth/login` and `/api/auth/refresh-token` for mobile clients; client stores the refresh token in `expo-secure-store` | Requires a small BE change. Removes the cookie-jar dependency entirely. This is what `logoutAPI` already half-supports. |
| Native cookie jar | `@react-native-cookies/cookies` to carry the `__Host-` cookie | No BE change. Rejected: `sameSite: "none"` + `secure` + `partitioned` on Android native networking is fragile, opaque across platforms, and needs a native dependency the project does not have. |
| Access token only | No refresh; re-login on expiry | Simplest code. Rejected: access tokens are short-lived, so the user is logged out every few minutes mid-order. |

### A3 — How the BE knows the caller is mobile

Options considered:

- **`X-Platform: mobile` request header (chosen).** One line in the client (a default axios header), one branch in the controller. Explicit and unambiguous.
- Missing cookie as the signal. Rejected: a web user with a cleared cookie is indistinguishable from mobile, and the branch would fire for them too.
- A separate `/api/auth/mobile/login` route. Rejected: duplicates the controller, and `loginAPI` already branches on role via the URL suffix (`/staff-login` vs `/login`).

The header is checked on `loginAPI` and `refreshTokenAPI`. The axios instance sets it as a **default header on every request** — simpler than per-call, and it means the refresh call carries it too without the client thinking about it.

### A4 — v1 scope

| Option | Trade-off |
|---|---|
| **Customer only (chosen)** | BE's `MOBILE_ROLES` split already fences mobile to customer/driver. Shipping customer first gets a real app in one pass; driver UI reuses the same services, `core/`, and `types/domain/`. |
| Customer + driver together | More surface, but the driver side needs background GPS, foreground-service config, and real-device testing — it cannot be verified in the same pass. |
| Customer only, no driver scaffolding at all | Smallest diff, but the current `App.tsx` driver-GPS work would be deleted rather than relocated. Relocating it into `src/hooks/useLocationTracking.ts` costs nothing and preserves the work. |

### A5 — How the customer learns that their order status changed

This is the one place where the backend does not currently support the feature.

Facts verified in the repo:

- `BE/src/controllers/order.controller.ts` contains **zero** `.emit(` calls — `confirmOrderAPI` (`:107`), `pickupOrderAPI` (`:139`), `deliverOrderAPI` (:`154`) all just return JSON. The only order-adjacent emit anywhere in `BE/src` is `driver:created` in `driver.controller.ts:17`.
- `BE/src/configs/socket.ts:67-69` puts a `CUSTOMER` socket into the `customers` room, and `:56` puts every socket into `user:<userId>`. Both rooms exist and are unused by the customer app today.
- `resource:join` cannot be used by a customer: `ensureRestaurantAccess` (`BE/src/services/restaurant.service.ts:13-`) rejects any role other than `OWNER`/`ADMIN`/`RESTAURANT`, and `resource.socket.ts:8` only allows `type: "restaurant"`.

So today, order status can only be learned by **polling** `GET /api/orders/:orderId`.

Two workable shapes:

| Option | How | Trade-off |
|---|---|---|
| **A — BE emits order events (chosen)** | In `order.controller.ts`, after `confirmOrderAPI` / `pickupOrderAPI` / `deliverOrderAPI` / `cancelOrderAPI` succeed, `getIO().to(`user:${userId}`).emit("order:updated", { orderId, status })`. The customer socket is already in `user:<userId>` (`socket.ts:56`). | Requires ~4 emit sites in the BE. Gives real-time status with no polling. The emit pattern already exists in the codebase (`address.controller.ts:38`, `cart.controller.ts:25`, `food.controller.ts:24` all do this) — this is the house style, not a new invention. |
| B — Mobile polls | `useOrderStatus(orderId)` refetches `GET /api/orders/:orderId` every N seconds while the order screen is focused. | Zero BE change. But the customer sees status lag by up to N seconds, keeps the radio awake, and burns battery. Acceptable as a fallback, not as the primary mechanism. |

**Both are specified.** A is the primary mechanism; B is the fallback for when the socket is down. The customer client subscribes to `order:updated` and also polls on an interval, whichever fires first wins.

### A6 — Where "place order" lives

The v1 screen list requires placing an order, but a Tab screen is the wrong place for it — checkout needs an address picker, a payment-method choice, a voucher slot, and a live quote. It gets its own route:

```
src/app/(customer)/checkout.tsx
```

reached from the cart screen's "Checkout" button. It is a Stack route pushed over the Tabs, not a Tab itself.

## The design

### Directory layout

```
FE/MOBILE/
├── app.json                    scheme, expo-router plugin, newArchEnabled
├── eas.json                   unchanged
├── package.json               main: "expo-router/entry"; full dep list incl. axios
├── babel.config.js            babel-preset-expo + expo-router/plugin + worklets plugin (last)
├── metro.config.js            resolver.alias for "@/*"
├── tsconfig.json              paths: { "@/*": ["./src/*"] }
├── .env.example               EXPO_PUBLIC_API_URL, EXPO_PUBLIC_SOCKET_URL
├── assets/
└── src/
    ├── app/                   ROUTES ONLY
    │   ├── _layout.tsx        AuthProvider + SafeAreaProvider + GestureHandlerRootView
    │   ├── index.tsx          session gate -> redirect by role
    │   ├── (auth)/
    │   │   ├── _layout.tsx
    │   │   └── login.tsx
    │   ├── (customer)/
    │   │   ├── _layout.tsx    Tabs: Home | Orders | Cart | Profile
    │   │   ├── index.tsx      restaurant list
    │   │   ├── restaurant/[restaurantId].tsx   menu + add to cart
    │   │   ├── cart.tsx
    │   │   ├── checkout.tsx   address + payment + quote + place order
    │   │   ├── orders/index.tsx
    │   │   ├── orders/[orderId].tsx
    │   │   ├── address.tsx
    │   │   ├── wallet.tsx
    │   │   └── profile.tsx
    │   └── (driver)/
    │       ├── _layout.tsx    placeholder (v2)
    │       └── index.tsx      placeholder (v2)
    ├── components/
    │   ├── common/            Screen, Loading, ErrorText, EmptyState, ConfirmDialog
    │   ├── customer/          RestaurantCard, FoodItem, CartItem, QuantityStepper
    │   ├── driver/            OrderCard, StatusBadge, EarningsCard  (v2)
    │   └── layout/            AppHeader, TabBar
    ├── config/
    │   ├── env.ts             API_URL / SOCKET_URL from EXPO_PUBLIC_*
    │   ├── status.ts          order/payment status -> { label, tone }
    │   └── theme.ts           colour / spacing / radius tokens
    ├── contexts/
    │   └── AuthContext.tsx    port of FE/WEB/src/contexts/AuthContext.tsx
    ├── hooks/
    │   ├── useSocket.ts
    │   ├── useOrderStatus.ts  socket event + polling fallback
    │   └── useLocationTracking.ts   foreground GPS, driver-only
    ├── services/
    │   ├── core/
    │   │   ├── api.ts         axios instance, 401 -> refresh -> retry
    │   │   ├── socket.ts      one socket, auth callback, reconnect on token expiry
    │   │   ├── token.ts       in-memory access token
    │   │   ├── storage.ts     SecureStore on native, localStorage on web
    │   │   ├── events.ts      tiny emitter (RN has no window.dispatchEvent)
    │   │   └── error.ts       normalised error shape
    │   ├── auth.service.ts
    │   ├── restaurant.service.ts
    │   ├── food.service.ts
    │   ├── menu.service.ts
    │   ├── cart.service.ts
    │   ├── order.service.ts
    │   ├── address.service.ts
    │   └── wallet.service.ts
    ├── types/
    │   ├── core.ts
    │   ├── common.ts
    │   └── domain/            auth, restaurant, food, menu, cart, order, address, wallet
    └── utils/
        ├── dateFormat.ts
        ├── format.ts          money, distance
        └── location.ts        permission + coordinate helpers
```

`src/app` is routes-only. A screen body that outgrows its route file moves to `src/screens/<feature>/` and the route renders it.

### The empty-file convention

Every file that is out of scope for this deliverable is still created, and each carries a one-line header comment stating what it is for and that it is unimplemented. The convention:

- **Route files** (`src/app/**`) — must export a default React component for `expo-router` to mount them. An empty file breaks the router at import time. Each route file therefore gets a minimal valid export, not a comment-only file:
  ```tsx
  // TODO: implement restaurant list screen
  export default function RestaurantListScreen() {
      return null
  }
  ```
  The `_layout.tsx` files get their real provider tree, because the layout is what makes routing work at all — but their children are the empty screens.

- **Non-route files** (`src/services/**`, `src/types/**`, `src/components/**`, `src/utils/**`, `src/hooks/**`, `src/contexts/**`, `src/config/**`) — created with a header comment and the file's intended exports declared as TypeScript types or function signatures with no implementation body, or empty. The exact choice per file is listed in the plan. `src/config/env.ts` and `src/config/status.ts` are the exception: they are pure data, and their content is fully determined by the design, so they are written for real.

- **`src/types/domain/*.ts`** — the type aliases are written for real, because a type file with no types is not a contract, it is a hole. The shapes are fully specified in the design doc (mirrored from `BE/src/interfaces/`).

- **Config files** (`package.json`, `app.json`, `tsconfig.json`, `babel.config.js`, `metro.config.js`, `.env.example`, `.gitignore`) — written for real, with the exact values the design pins.

**Naming.** Kebab-case for files, PascalCase for components and types, matching the `FE/WEB` convention and the `expo-project-structure` default template. Component files with a single component use the component name (`RestaurantCard.tsx`); a file with several related exports uses a folder with an `index.tsx` barrel.

**Note on `src/theme.ts` vs `src/config/theme.ts`:** the tokens live at `src/config/theme.ts`, alongside `env.ts` and `status.ts`. `FE/WEB` has no equivalent file (it uses Tailwind + CSS variables), so this is mobile-specific and lives under `config/` with the other mobile-only config.

### Conventions borrowed from `FE/WEB`

- `services/core/api.ts` — a single axios instance, request interceptor attaching `Bearer`, response interceptor refreshing on 401 with a single in-flight refresh promise, `endSession()` on failure.
- `services/core/token.ts` — in-memory access token.
- `services/core/socket.ts` — one socket, `autoConnect: false`, `auth` callback reading the current token, reconnect on token expiry.
- `services/core/error.ts` — normalised error shape.
- `types/domain/<entity>.ts` per entity; `types/core.ts` for transport-level types.
- `config/status.ts` — status enum → `{ label, tone }`.

### What differs from `FE/WEB`, and why

| Concern | `FE/WEB` | `FE/MOBILE` | Why |
|---|---|---|---|
| Refresh token storage | `httpOnly` cookie | `expo-secure-store` (native) / `localStorage` (web) | No cookie jar on native |
| Refresh token read | implicit, sent as a cookie | explicit read from storage, sent in the request body | Same reason |
| Access token storage | in-memory only | in-memory only | Same — keeps it out of device backups; the refresh token in the Keychain is enough to restore the session |
| Session restore on launch | `refreshAccessToken()` in `AuthContext` `useEffect` | same, but the refresh token is read from storage first and **skipped entirely if absent** | Calling refresh with no token returns 401 `AUTH_REFRESH_TOKEN_MISSING` and trips the interceptor's `endSession()` path |
| Session-expired signalling | `window.dispatchEvent(new Event(...))` | `src/services/core/events.ts`, a tiny emitter | RN has no `window` |
| Transport | axios | axios | Same — but `axios` must be **added** to `FE/MOBILE` |
| `withCredentials` | `true` on the axios instance | **dropped** on native; `true` on web only | A no-op on native, but it must be dropped consciously, not copied blindly |
| 403 handling | `isSessionInvalid` treats 401 **and** 403 as session-invalid, but only 401 triggers a refresh; the WEB app ends the session on 403 | **403 never ends the session.** Only 401 triggers refresh; 403 surfaces as an error message | `checkRole` returns 403 `AUTHORIZATION_FORBIDDEN` (`jwt.middleware.ts:56`) and `checkActiveAccount` returns 403 `AUTH_ACCOUNT_FORBIDDEN` / `AUTH_ACCOUNT_DELETED` (`account.middleware.ts:20-23`). Ending the session on a 403 logs a customer out for an authorization error. |
| Login endpoint | `/api/auth/staff-login` | `/api/auth/login` | `staff-login` selects `WEB_ROLES`; `login` selects `MOBILE_ROLES`. Copying the WEB service verbatim makes every customer login fail with `AUTH_ROLE_NOT_ALLOWED`. |
| Styling | Tailwind + shadcn | `StyleSheet` + `src/config/theme.ts` tokens | No native Tailwind in this project; `expo-design-system` tokens used instead of CSS variables |
| Status labels | Vietnamese (`"Chờ xác nhận"`) | **Vietnamese, copied verbatim** | The product is Vietnamese; consistency with the shipped `FE/WEB` labels matters more than the language of this document |
| Data | `useApiList` hook | per-screen `useEffect` + `useState` | Same simplicity, no virtualized-list dependency needed at v1 volume |

### Auth flow (customer)

1. `POST /api/auth/login` with body `{ email, password }` and header `X-Platform: mobile` (sent as a default header on every request). BE returns `{ data: { accessToken, refreshToken } }`.
2. Client stores `refreshToken` in storage under the key `fd.refreshToken`; keeps `accessToken` in memory (`services/core/token.ts`).
3. `AuthContext` calls `GET /api/auth/me` with the access token, sets `user`, connects the socket with the token in `socket.auth`.
4. On **401** from any request: `core/api.ts` calls `POST /api/auth/refresh-token` with body `{ refreshToken }` read from storage. On success it writes the **rotated** refresh token back to storage (see below), sets the new access token in memory, and retries the original request.
5. `POST /api/auth/logout` with body `{ refreshToken }`, then clear storage and disconnect the socket.

#### Refresh-token rotation — the client must persist the new token every time

The BE **rotates and revokes** the refresh token on every use:

- `BE/src/services/auth.service.ts:125-129` — `RefreshToken.findOneAndUpdate({ _id, revokedAt: null }, { $set: { revokedAt: new Date(), replacedBy: newTokenHash } })`.
- `:137-142` — a new `RefreshToken` document is created with the same `familyId`.
- `:88-92` and `:132` — presenting an already-revoked token revokes the **entire family** and throws `AUTH_REFRESH_TOKEN_REUSED` (401).

Consequence: if the client stores the refresh token once at login and always sends that same value, the **second** refresh presents a revoked token → the family is revoked → permanent session loss. Every successful refresh must write the new refresh token back to storage before the next request.

This is the single most load-bearing behaviour in the mobile client, and it is where the WEB port diverges (WEB does not need it because the cookie is rotated server-side).

#### Error codes the client distinguishes

| Code | Source | Client action |
|---|---|---|
| `AUTH_REFRESH_TOKEN_REUSED` | `auth.service.ts:132` | Clear storage, emit session-invalidated, force re-login |
| `AUTH_REFRESH_TOKEN_MISSING` | `auth.controller.ts:45` | No token was sent — treat as logged out |
| `AUTH_REFRESH_TOKEN_INVALID` | `auth.service.ts:80` | Clear storage, force re-login |
| `AUTHORIZATION_FORBIDDEN` (403) | `jwt.middleware.ts:56` | Show an error. **Do not** end the session |
| `AUTH_ACCOUNT_FORBIDDEN` / `AUTH_ACCOUNT_DELETED` (403) | `account.middleware.ts:20-23` | Show an error, offer logout. **Do not** silently refresh |
| `AUTH_ROLE_NOT_ALLOWED` (403) | `auth.service.ts:54` | Show "wrong account type for this app" |

### The BE change, in full

**`BE/src/controllers/auth.controller.ts`:**

- `loginAPI` (`:21`) — after `handleLogin`, if `req.headers["x-platform"] === "mobile"`, include `refreshToken` in the response body alongside `accessToken`. The cookie is still set (harmless; and on plain-HTTP dev backends it is dropped by the browser/`fetch` anyway because of `secure: true`).
- `refreshTokenAPI` (`:42`) — currently reads **only** `req.cookies?.[REFRESH_TOKEN_COOKIE]`. It must read the cookie **or** `req.body.refreshToken`. If the token came from the body (mobile), include the rotated `refreshToken` in the response body so the client can persist it. The `AUTH_REFRESH_TOKEN_MISSING` error path is only reached when neither source has a token.
- `logoutAPI` (`:172`) — already reads `body.refreshToken` (`:176`). **No change.**

**`BE/src/controllers/order.controller.ts`** (option A5 — real-time order status):

- After `confirmOrderAPI` (`:107`), `cancelOrderAPI`, `pickupOrderAPI` (`:139`), and `deliverOrderAPI` (`:154`) succeed, emit `order:updated` to the order's customer:
  ```
  getIO().to(`user:${order.userId}`).emit("order:updated", { orderId, status })
  ```
  The customer socket is already joined to `user:<userId>` by `BE/src/configs/socket.ts:56`. The exact user id must be read off the order document, not the requester, for the restaurant/driver actions — for `confirmOrderAPI` the requester is the restaurant and for `pickup`/`deliver` it is the driver, but the *customer* is who needs the notification.

**`BE/src/server.ts:25-29`** and **`BE/src/configs/socket.ts:13-19`** — add the Expo web origin (`http://localhost:8081` for SDK 57/58) to both CORS origin lists. They are two separate hardcoded arrays; missing the socket one means the socket silently fails to connect in web mode.

### Domain types for v1

Mirrored from `BE/src/interfaces/`:

- `order.ts` — `OrderStatus = "PENDING" | "CONFIRMED" | "DELIVERING" | "DELIVERED" | "CANCELLED"`, `PaymentMethod = "WALLET" | "CASH"`, `PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED"`, plus `CreateOrderBody` (`restaurantId`, `addressId`, `voucherId?`, `paymentMethod`, `note?`) and `QuoteOrderQuery` (`restaurantId?`, `addressId?`, `voucherId?`).
- `cart.ts` — `CreateCartBody` (`restaurantId`, `items: { foodId, quantity, modifierOptionIds? }[]`).
- `address.ts` — `AddressLabel = "HOME" | "OFFICE"`, `CreateAddressBody` (requires `longitude`, `latitude`).
- `restaurant.ts` — `RestaurantStatus`, `GetRestaurantsQuery` (search, categoryIds, status, approvalStatus, page, limit, sortBy, sortOrder).
- `food.ts` — `FoodStatus = "ACTIVE" | "INACTIVE" | "DELETED"`, `GetFoodsQuery` (restaurantId, menuId, status, search, page, limit, sortBy, sortOrder). The customer-relevant price field on a food is **`platformPrice`**, not `originalPrice` — `originalPrice` is the shop price and the BE applies the gross-up modifier rules on top of it. This must be confirmed against `BE/src/models/food.model.ts` when the type is written.
- `menu.ts` — menu with `restaurantId`, `name`, `status`, `foodCount`. The populated `foods` array from `GET /api/menus` is **truncated to 3 items** (`BE/src/services/menu.service.ts:166` — `foods: menuFoods.slice(0, 3)`), so the menu screen must fetch the full list from `GET /api/foods?restaurantId=` and group by `menuId` client-side, or show only 3 items per menu.
- `auth.ts` — `LoginBody { email, password }`, plus a mobile `LoginResponse` (`{ accessToken, refreshToken }`) and a `RefreshResponse` (`{ accessToken, refreshToken }`). The `FE/WEB` version of this file has only `LoginBody` and no response type.
- `wallet.ts` — **there is no `BE/src/interfaces/wallet.interface.ts`.** The shape is derived from `BE/src/models/wallet.model.ts`: wallet `{ userId, balance, createdAt, updatedAt }`; transaction `{ walletId, type: "TOPUP" | "PAYMENT" | "REFUND", amount, balanceBefore, balanceAfter, status: "PENDING" | "SUCCESS" | "FAILED", transactionRef, createdAt }`.

### Config and environment

`src/config/env.ts` reads `process.env.EXPO_PUBLIC_API_URL` and `process.env.EXPO_PUBLIC_SOCKET_URL`.

Shape convention: **`EXPO_PUBLIC_API_URL` is the BE host with no path** (e.g. `http://192.168.x.x:8080`). The axios instance sets `baseURL: "<API_URL>/api"`. `EXPO_PUBLIC_SOCKET_URL` is the same origin — it can be derived rather than configured, so it defaults to `API_URL` when unset. This differs from `FE/WEB`, where `VITE_API_URL` may include `/api` and the socket URL is derived by stripping it (`FE/WEB/src/services/core/socket.ts:5`); the two apps deliberately do not share the same env var shape.

`.env.example` ships the keys with placeholder values. `.env` must be added to `.gitignore` (the current `.gitignore:33` covers only `.env*.local`), or the project standardises on `.env.local` — `.env.local` is the simpler choice because it is already ignored.

### The order-tracking screen

`src/app/(customer)/orders/[orderId].tsx` shows the order and its live status.

- Primary: the customer socket receives `order:updated` (see A5). `useOrderStatus(orderId)` subscribes on mount and unsubscribes on unmount.
- Fallback: if the socket is disconnected, the same hook polls `GET /api/orders/:orderId` on an interval.
- Whichever fires first updates the screen.

The BE change is required for the primary path. Without it, the screen still works via polling alone.

### Prerequisites (dependency and config work, before any screen code)

1. `npx expo upgrade` — 57 → 58, run through the `expo-upgrade` skill rather than bumping versions by hand. This is what reconciles the whole drifted dependency set in one step.
2. `npx expo install expo-router expo-secure-store expo-constants expo-linking react-native-screens react-native-safe-area-context react-native-gesture-handler react-native-reanimated react-native-worklets` — so `package.json` and `package-lock.json` match what is already installed. `expo-router`'s peers `expo-constants` and `expo-linking` are **required** (not optional); `@expo/ui`, `expo-symbols`, `@react-native-masked-view/masked-view` are optional peers and are not installed.
3. `npm install axios` — the `core/api.ts` design depends on it and it is absent from the manifest, the lockfile, and `node_modules`.
4. `package.json`: `main: "expo-router/entry"`.
5. Delete `FE/MOBILE/index.ts` and `FE/MOBILE/App.tsx`. The old `index.ts` calls `registerRootComponent(App)`; once `main` points at `expo-router/entry`, that file is dead code and would confuse the next reader. The driver GPS logic in `App.tsx` moves into `src/hooks/useLocationTracking.ts` **before** the file is deleted — nothing is lost.
6. `babel.config.js` — `babel-preset-expo` plus `expo-router/plugin`, plus the Reanimated 4 worklets plugin **last** in the array (`react-native-worklets/plugin`; Reanimated 4 requires it). `expo-router/babel` no longer exists (removed in SDK 50) — `expo-router/plugin` is the correct path.
7. `metro.config.js` — `resolver.alias` mapping `@` → `<projectRoot>/src`. `tsconfig` `paths` alone does not resolve under Metro at runtime.
8. `tsconfig.json` — add `"paths": { "@/*": ["./src/*"] }`.
9. `app.json` — add `"scheme": "fooddelivery"`, add `"plugins": ["expo-router"]` alongside the existing `expo-location` block, and set `"newArchEnabled": true` (SDK 58 with `react-native 0.88` defaults to the New Architecture; the key is stated explicitly rather than left implicit).
10. `src/app/_layout.tsx` — `import "react-native-gesture-handler"` at the top of the entry file, before anything else.
11. `BE/src/server.ts` and `BE/src/configs/socket.ts` — add the Expo web origin to both CORS lists.
12. `FE/MOBILE/.gitignore` — add `.env` (or standardise on `.env.local`).
13. `expo-router` initial route: `src/app/index.tsx` is the session gate. Because `(auth)/login.tsx` and `(customer)/index.tsx` also exist, set `"initialRouteName"` explicitly in `src/app/_layout.tsx`'s `<Stack>` so the app cannot deep-link straight past the gate.

### What the builder still has to decide

Nothing structural. The items below are resolved as calls.

## Decisions I made (builder can check these)

- **A1 → expo-router.** Reason: the scope has ~11 customer screens plus nested order detail; hand-rolled navigation does not survive that.
- **A2 → body + `expo-secure-store`.** Reason: the `__Host-` cookie path is untestable-by-design on native; `logoutAPI` already anticipates a body token.
- **A3 → `X-Platform: mobile` header, sent as a default axios header on every request.** Reason: an explicit header is unambiguous; a missing cookie is not a platform signal.
- **A5 → BE emits `order:updated` to `user:<customerId>`, with client-side polling as the fallback.** Reason: the BE already emits entity events from controllers in exactly this style (`address.controller.ts:38`, `cart.controller.ts:25`, `food.controller.ts:24`), and the customer is already joined to `user:<userId>` by the socket config. Polling alone is a worse product and burns battery.
- **A6 → `checkout.tsx` is its own Stack route.** Reason: a Tab screen cannot host an address picker, payment choice, voucher slot, and a live quote without becoming unmaintainable.
- **v1 → customer only, driver scaffolding preserved.** Reason: driver UI needs background GPS and real-device testing that cannot be verified in the same pass.
- **403 never ends the session; only 401 triggers a refresh.** Reason: `checkRole` and `checkActiveAccount` both return 403 for ordinary authorization conditions; ending the session on those logs a customer out mid-use.
- **Styling → `StyleSheet` + `src/config/theme.ts` tokens, not Tailwind.** Reason: no native Tailwind setup exists in this project; adding one is a separate decision with its own build-config risk.
- **Status labels stay Vietnamese, copied from `FE/WEB/src/config/status.ts`.** Reason: product consistency.
- **No new state or data-fetching library.** Reason: `FE/WEB` uses plain context and plain `useEffect`; diverging would make the two apps harder to maintain together.
- **Route group names `(customer)` and `(driver)`.** Reason: keeps `/` as the single entry point and lets `src/app/index.tsx` do the role redirect in one place.
- **A driver logging in lands on `/(driver)`, which shows a "coming soon" placeholder in v1.** Reason: the alternative — landing a driver on the customer home screen — produces a broken, confusing first run. The role comes from `GET /api/auth/me` → `roleId.name` (`BE/src/services/auth.service.ts` `handleGetMe` populates `roleId` with `name`).
- **The web build uses `localStorage` behind the storage interface; native uses SecureStore.** Reason: `expo-secure-store` has no web implementation, and the web target is explicitly supported for development.
- **Driver screens under `src/components/driver/` and `src/app/(driver)/` exist but are placeholders.** Reason: preserves the relocated GPS/socket work and makes v2 an implementation task rather than a structural one.

## Risks

- **`axios`, `expo-router`, `expo-secure-store`, and nine other packages are not in `package-lock.json` today.** If the prerequisites are skipped, `npm ci` produces an app that cannot start and cannot compile. The manifest and lockfile changes are part of the deliverable, not optional cleanup.
- **SDK 58 upgrade touches native config.** `app.json` plugin options and the `expo-location` block may need adjustment for 58. Handled inside the `expo-upgrade` skill.
- **The `order:updated` emit depends on a BE change.** If the BE change is deferred, the order screen degrades to polling only — still functional, visibly laggier.
- **Background location is untestable in this environment.** `useLocationTracking` is v2 work; v1 only needs the foreground path, which can be verified without a background task.
- **The menu screen truncates at 3 foods per menu** if it uses `GET /api/menus`. It must use `GET /api/foods?restaurantId=` for the full list.
- **`GET /api/auth/me` response shape** is `{ _id, fullname, email, ..., roleId: { _id, name } }` — from `BE/src/services/auth.service.ts` `handleGetMe` (`User.findById(id).select("-password -__v").populate("roleId", "name").lean()`), not from the WEB service, which is a passthrough. If the mobile client finds a mismatch at implementation time, `src/types/domain/auth.ts` is the single place to correct it.
- **`platformPrice` vs `originalPrice` on foods** — the customer-facing price field must be confirmed against `BE/src/models/food.model.ts` before the food card is built.

## Out of scope for this plan

- Writing the screens. The plan covers structure, prerequisites, and the auth/backend seam.
- EAS build profiles, store metadata, versioning.
- Any change to `FE/WEB`.
