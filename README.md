# Muthammal Engineering Admin Panel

The Admin Panel is a React, TypeScript, and Vite application configured as an installable Progressive Web App (PWA). It is deployed at the domain root; the manifest scope is `/` and the installed app starts at `/dashboard`.

## Local development and production build

```sh
npm install
npm run dev
npm run build
```

The production build generates `dist/manifest.webmanifest` and `dist/sw.js`. Deploy the complete `dist/` directory, including the icons, manifest, and service worker. Serve the Admin Panel over HTTPS in production; browsers only enable service workers and Web Push in secure contexts (localhost is allowed for development).

## Installation, offline use, and updates

Use the install control in the Admin Panel header when the browser offers native installation. If it does not, the control opens browser-specific instructions. On iOS, open the site in Safari and use **Share → Add to Home Screen**. Web Push on iOS is available only in supported iOS versions and installed web apps.

The service worker precaches the application shell and static assets only. It does not cache API responses or private administrator data; dashboard data and all server mutations require a connection. A banner indicates when the device is offline. When an update is available, choose **Update app** in the header to activate it and reload safely.

## Web Push deployment

Push alerts are opt-in per administrator/device and currently cover new career applications. Permission is requested only after the administrator chooses **Enable push notifications**. Notifications contain no applicant details and open the Applicants page. Push delivery requires HTTPS and these backend environment variables:

- `WEB_PUSH_VAPID_PUBLIC_KEY`
- `WEB_PUSH_VAPID_PRIVATE_KEY`
- `WEB_PUSH_VAPID_SUBJECT` (a `mailto:` address or an HTTPS contact URL)

Generate a VAPID key pair with `npx web-push generate-vapid-keys`, then configure the public and private keys and a contact subject in the API deployment environment. Keep the private key server-side; never add it to frontend environment variables or commit it. The public key endpoint and subscription management routes require admin authentication. Without VAPID configuration, in-app notifications continue to work, but push subscription setup is unavailable.

Service-worker and manifest changes are delivered with the next frontend deployment. The app prompts users to apply a detected service-worker update; no reinstall is required.
