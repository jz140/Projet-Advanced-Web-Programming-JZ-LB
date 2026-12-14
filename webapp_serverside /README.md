# HappyZoo Backend

The Express API connects to MySQL and returns JSON to the Vue client. Database settings are read from `.env` by `db.js`.

## Project structure

| File or folder | Purpose |
|---|---|
| `server.js` | Starts Express after checking the MySQL connection. |
| `routes/apiRoutes.js` | Maps API paths and methods to controller functions. |
| `controllers/animalController.js` | Animal endpoints and zone validation. |
| `controllers/zoneController.js` | Zone endpoints. |
| `controllers/foodController.js` | Food endpoints and the public user list. |
| `controllers/purchaseController.js` | Purchase endpoints and ticket bookings. |
| `controllers/authController.js` | Visitor registration, sign-in, sign-out, and current session. |
| `utils/animalRepository.js` | SQL queries and database operations for animals and animal-food links. |
| `utils/zoneRepository.js` | SQL queries and database operations for zones. |
| `utils/foodRepository.js` | SQL queries and database operations for foods and public user data. |
| `utils/purchaseRepository.js` | SQL queries, ticket bookings, and purchase operations. |
| `utils/authRepository.js` | User lookup, visitor account creation, and password hashing. |
| `middlewares/auth.js` | Signed session cookies and visitor/staff access checks. |
| `utils/healthRepository.js` | MySQL connection check. |
| `db.js` | Creates the MySQL connection pool. |

Each controller calls its matching repository for operations such as `getAll`, `getById`, `add`, `update`, and `remove`. SQL is kept in the repository files; routes only connect URLs to controller functions.

## Setup and start

1. Copy `.env.example` to `.env` and set your MySQL connection values. For a trusted local MySQL server that gives `PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED`, set `DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true` in `.env`. Keep it disabled for remote connections unless you have verified that network is trusted; use TLS or a pinned server key for remote MySQL. Set `CLIENT_ORIGIN` to the Vue app origin and a long, random `SESSION_SECRET` before deployment.
2. Create the database and tables using `schema.sql` for a new or empty database. The script drops and recreates the tables, so do not import it if you need to preserve existing data.
3. Start the API with `npm run dev`.

The server listens on `http://localhost:3000`. `GET /api/health` checks the MySQL connection.

## Visitor accounts and ticket bookings

Visitors can create an account, sign in, sign out, book tickets, and view only their own purchase history. New visitor passwords are stored as salted scrypt hashes. Legacy seeded plain-text passwords are upgraded to a hash after a successful sign-in. Sessions use an HttpOnly, SameSite=Lax cookie.

The checkout records an in-app purchase confirmation in MySQL. This project has no external card-payment processor or email provider configured, so it does not charge a card or send email receipts.

## Routes

Authentication endpoints: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, and `GET /api/auth/me`. Visitors can load prices from `GET /api/ticket-prices`, book through `POST /api/bookings`, and view their own orders through `GET /api/account/purchases`. `GET /api/animal-statistics` returns zoo-wide animal, zone, and species measurements for the statistics page.

Animal, zone, food, and purchase lists/details are readable through the API. Create, update, and delete operations require a signed-in staff account. `GET /api/users` is staff-only; `GET /api/eats` remains available for animal diet display.
