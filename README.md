# Bullet-proof the product catalogue

Class session: Week 6, Day 3 (Wednesday): Error Handling & Interceptors in Axios

## What it does

This continues the Day 2 product catalogue (DummyJSON + Axios) and makes it handle errors properly:

- `src/api/errors.js`: `getErrorMessage(error)` turns any axios error into a friendly sentence. It covers timeouts, offline/no response, status codes 400, 401, 403, 404, 409, 422, 429 and 5xx, plus a general fallback. It returns `null` for cancelled requests.
- **Request interceptors** (on our own axios instance, not global axios): one logs the method and URL only in development; one adds `Authorization: Bearer <token>` when a `token` is saved in localStorage.
- **Response interceptor:** puts the friendly message on `error.userMessage`, sends the user to `/login.html` on a 401, and always re-rejects the error.
- **Retry interceptor:** GET requests that fail because of the network, a timeout, or status 429/502/503/504 are retried up to 3 times. It waits 500ms, then 1s, then 2s, and prints a `console.warn` each time.
- `src/components/renderError.js`: a red box with `role="alert"` and a **Try again** button. Every error on the page uses it.
- **Offline banner:** a yellow bar that appears and disappears with the browser's `offline` and `online` events.

## How to run

```bash
npm install
npm run dev
```

Then open the link Vite prints (usually http://localhost:5173).

## Test matrix

| Test | How I tested it | What the user saw | Screenshot |
| --- | --- | --- | --- |
| 404 | In `src/api/products.js`, changed `"/products"` in `getProducts` to `"/http/404"` and reloaded | Red box: "We couldn't find what you were looking for." with **Try again** (no retries) | ![404](screenshots/404.png) |
| 500 | Same as above, with `"/http/500"` | Red box: "The server had a problem. Please try again later." | ![500](screenshots/500.png) |
| Timeout | In `src/api/client.js`, set `timeout: 1` and reloaded | 3 retry warnings in the console, then "The server took too long to answer. Please try again." | ![timeout](screenshots/timeout.png) |
| Offline | DevTools → **Network** → throttling menu → **Offline**, then typed in the search box | Yellow offline banner, then "You are offline. Check your internet connection." | ![offline](screenshots/offline.png) |
| Slow network | DevTools → **Network** → throttling menu → **3G**, then reloaded | Grey loading skeleton for a few seconds, then the products | ![slow](screenshots/slow.png) |
| Blocked request | DevTools → **Network** → right-click the `products?limit=12…` request → **Block request URL**, then reloaded | 3 retry warnings, then "Could not reach the server. Please try again." | ![blocked](screenshots/blocked.png) |

Remember to undo the temporary code changes after the 404, 500 and timeout tests, and to turn off throttling and request blocking in DevTools.

## Author

Teta Aline
