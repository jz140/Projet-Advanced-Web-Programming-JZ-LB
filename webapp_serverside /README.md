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
| `utils/animalRepository.js` | SQL queries and database operations for animals and animal-food links. |
| `utils/zoneRepository.js` | SQL queries and database operations for zones. |
| `utils/foodRepository.js` | SQL queries and database operations for foods and public user data. |
| `utils/purchaseRepository.js` | SQL queries, ticket bookings, and purchase operations. |
| `utils/healthRepository.js` | MySQL connection check. |
| `db.js` | Creates the MySQL connection pool. |

Each controller calls its matching repository for operations such as `getAll`, `getById`, `add`, `update`, and `remove`. SQL is kept in the repository files; routes only connect URLs to controller functions.

## Setup and start

1. Set your MySQL connection values in `.env`.
2. Create the database and tables using `schema.sql` if they do not already exist.
3. Start the API with `npm run dev`.

The server listens on `http://localhost:3000`. `GET /api/health` checks the MySQL connection.

## Routes

Animals, zones, foods, and purchases have list, detail, create, update, and delete endpoints. The API also provides `GET /api/users`, `GET /api/eats`, and `POST /api/bookings`.
