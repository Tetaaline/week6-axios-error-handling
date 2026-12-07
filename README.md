# Product Catalogue with an Axios service layer

Class session: Week 6, Day 2 (Tuesday): Working with Axios

## What it does

A product catalogue built on the DummyJSON API.

- `src/api/client.js` creates one axios instance with the base URL, an 8 second timeout and an `Accept` header.
- `src/api/products.js` is the service layer: `getProducts`, `searchProducts`, `getProduct`, `getCategories` and `getProductsByCategory`. The page code in `src/main.js` only calls these functions. It never uses URLs or axios directly.
- The first 12 products show in a responsive grid, with a loading skeleton and an error message.
- A category menu is filled from the API. Categories and products load together with `Promise.all`.
- A search box cancels the previous request on every keystroke with `AbortController`.
- A **Load more** button uses `limit`/`skip` and hides itself when all products are loaded.
- Clicking a card opens a `<dialog>` with the product's full details.

## How to run

```bash
npm install
npm run dev
```

Then open the link Vite prints (usually http://localhost:5173).

## Reflection

Three things that were shorter with Axios than with fetch:

1. **No `response.json()` step:** axios turns the JSON into `data` for me.
2. **Errors for bad status codes:** axios throws on 404 or 500 by itself, so I don't need to check `response.ok`.
3. **Query parameters and shared settings:** I pass `params: { limit, skip }` instead of building the URL by hand, and the base URL, timeout and headers are written once in `axios.create`.

One thing I still had to handle myself:

- **Cancelling old searches:** I had to create a new `AbortController` for every keystroke, pass its `signal`, and ignore the cancel error with `isCancel`. Axios doesn't do this for me.

## Author

Teta Aline
