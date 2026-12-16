# HappyZoo Backend

The Express API connects to MySQL and returns JSON to the Vue client. Database settings are read from `.env` by `db.js`.

## Project structure

| File or folder | Purpose |
|---|---|
| `server.js` | Starts Express after checking the MySQL connection. |
| `routes/apiRoutes.js` | Maps API paths and methods to controller functions. |
| `controllers/animalController.js` | Animal endpoints and zone validation. |
| `controllers/zoneController.js` | Zone endpoints. |
| `controllers/foodController.js` | Food endpoints and the employee user list. |
| `controllers/purchaseController.js` | Purchase endpoints and ticket bookings. |
| `controllers/authController.js` | Client/employee registration, sign-in, sign-out, and current session. |
| `utils/animalRepository.js` | SQL queries and database operations for animals and animal-food links. |
| `utils/zoneRepository.js` | SQL queries and database operations for zones. |
| `utils/foodRepository.js` | SQL queries and database operations for foods and public user data. |
| `utils/purchaseRepository.js` | SQL queries, ticket bookings, and purchase operations. |
| `utils/authRepository.js` | User lookup, visitor account creation, and password hashing. |
| `middlewares/auth.js` | Signed session cookies and employee/client access checks. |
| `utils/healthRepository.js` | MySQL connection check. |
| `db.js` | Creates the MySQL connection pool. |

Each controller calls its matching repository for operations such as `getAll`, `getById`, `add`, `update`, and `remove`. SQL is kept in the repository files; routes only connect URLs to controller functions.

## Setup and start

1. Copy `.env.example` to `.env` and set your MySQL connection values. For a trusted local MySQL server that gives `PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED`, set `DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true` in `.env`. Keep it disabled for remote connections unless you have verified that network is trusted; use TLS or a pinned server key for remote MySQL. Set `CLIENT_ORIGIN` to the Vue app origin and a long, random `SESSION_SECRET` before deployment.
2. Create the database and tables using `schema.sql` for a new or empty database. The script drops and recreates the tables, so do not import it if you need to preserve existing data.
3. Start the API with `npm run dev`.

The server listens on `http://localhost:3000`. `GET /api/health` checks the MySQL connection.

## Accounts and ticket bookings

During registration, users choose a `Client` or `Employee` account. Employees can create, edit, and delete zoo data, but cannot book tickets. Clients can browse animals, zones, and food, and book tickets, but cannot modify zoo data. Guests can browse public pages but cannot use CRUD operations or complete a booking. New passwords are stored as salted scrypt hashes. Legacy seeded plain-text passwords are upgraded to a hash after a successful sign-in. Sessions use an HttpOnly, SameSite=Lax cookie.

The checkout records an in-app purchase confirmation in MySQL. This project has no external card-payment processor or email provider configured, so it does not charge a card or send email receipts.

## Routes

Authentication endpoints: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, and `GET /api/auth/me`. Ticket prices are available from `GET /api/ticket-prices`; booking through `POST /api/bookings` and purchase history through `GET /api/account/purchases` require a client account. `GET /api/animal-statistics` returns zoo-wide animal, zone, and species measurements for the statistics page.

Animal, zone, and food data can be read without signing in; create, update, and delete operations require an employee account. `GET /api/account/purchases` returns only the signed-in client's own orders. `GET /api/users` requires an employee account; `GET /api/eats` remains available for animal diet display.
