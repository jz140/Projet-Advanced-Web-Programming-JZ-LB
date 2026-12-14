# HappyZoo Client

This is the Vue website. It displays zoo data and sends changes to the Express API.

## How data moves

1. A page in `src/views/` asks `src/services/api.js` for data.
2. `api.js` sends an HTTP request to the backend at port 3000.
3. The backend route calls a controller, which reads or changes a MySQL row.
4. The backend returns JSON, and Vue displays the result.

For example, the animal page calls `api.getAll('animals')`, which sends `GET /api/animals`.

## Main folders and files

- `src/views/`: full pages such as animals, zones, food, and purchases.
- `src/components/`: reusable parts such as the navigation bar and page headers.
- `src/services/api.js`: all HTTP calls to the backend in one place.
- `src/router/index.js`: maps browser URLs to Vue pages.
- `src/utils/entities.js`: field labels and display rules for the shared forms and detail pages. It does not contain database records.
- `src/utils/ticketTypes.js`: ticket names and benefits; ticket prices come from API data.
- `src/views/AnimalStatistics.vue`: live animal counts and average measurements by zone and species.
- `src/assets/`: images and sample JSON files. The client reads data from the API; the backend seed script uses the JSON files to populate MySQL.

## Run the client

Install dependencies with `npm install`, then start Vue with `npm run serve`. Keep the backend running as well. Vue prints a local URL and, when available, a Network URL.

Use `npm run lint` to check the client code and `npm run build` to create a production build.

## Visitor account and ticket booking

The visitor flow includes account creation, sign-in/sign-out, a browser-saved ticket cart, checkout confirmation, and a private purchase history on `/account`. Booking requires a signed-in visitor account. The cart is kept in local browser storage until the booking succeeds or the cart is cleared.
