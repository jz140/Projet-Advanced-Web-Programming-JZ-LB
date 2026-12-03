# HappyZoo Backend

The backend receives requests from the Vue site, reads and updates MySQL data, and returns JSON.

## Project structure

| File or folder | Purpose |
|---|---|
| `server.js` | Starts Express, configures CORS and JSON parsing, mounts the API routes, and checks the MySQL connection. |
| `db.js` | Creates the shared MySQL connection pool used by the controllers. |
| `routes/apiRoutes.js` | Maps URLs and HTTP methods to controller functions. |
| `controllers/entityController.js` | Lists, reads, creates, edits, and deletes animals, zones, foods, and purchases. It also reads users and animal-food links. |
| `controllers/bookingController.js` | Validates and saves a ticket booking in a SQL transaction. |
| `controllers/healthController.js` | Checks whether the API can query MySQL. |
| `schema.sql` | Creates the `zoo` database and its tables without dropping existing data. |
| `seed.js` | Imports sample rows from the client JSON files. `INSERT IGNORE` leaves existing rows unchanged. |
| `add-visit-date.sql` | Adds the optional `visit_date` column to older databases. Run it once if the column is missing. |
| `.env` | Local MySQL and network settings. Do not share this file. |
| `.env.example` | Template for the environment variables needed in `.env`. |
| `package.json` | Lists the dependencies and npm commands. |

`static/` is for files the backend itself serves, such as downloads or images. The Vue project is separate, so the backend does not need it right now. `utils/` is for small helpers shared by several files; it can stay empty until one is needed.

## How a request moves through the backend

For example, `GET /api/animals` follows this path:

1. `routes/apiRoutes.js` matches `GET /animals`.
2. `controllers/entityController.js` builds a query for the `ANIMAL` table.
3. `db.js` sends that query to MySQL.
4. The controller returns the rows as JSON to Vue.

This keeps URL definitions (routes) separate from the work those URLs perform (controllers).

## Setup and start

1. Copy `.env.example` to `.env`, then enter your MySQL password.
2. If the database or tables do not exist, create them with `mysql -u root -p < schema.sql`.
3. Run `npm run seed` to add any missing sample data.
4. Start the API with `npm run dev`.

The server listens on `http://localhost:3000`. `GET /api/health` checks the MySQL connection. The Vue client uses port 3000.

If you already ran the SQL file from your Desktop, the database is named `zoo`, so `.env` must contain `DB_NAME=zoo`. That file includes `DROP TABLE` statements and ends with `BLABLA`; do not run it again on a database containing data. The `schema.sql` in this folder is the non-destructive version.

## Routes

Animals, zones, foods, and purchases share these CRUD routes:

- `GET /api/animals`: list; `GET /api/animals/1`: show one record.
- `POST /api/animals`: add a record; `PUT /api/animals/1`: update a record.
- `DELETE /api/animals/1`: delete a record.

Replace `animals` with `zones`, `foods`, or `purchases` for the other data. `GET /api/users` and `GET /api/eats` provide related data used by the site. `POST /api/bookings` saves a ticket booking and its ticket rows in one SQL transaction.

## Commands

- `npm start`: start the server.
- `npm run dev`: start the server and restart it when the code changes.
- `npm run seed`: import sample rows from the client JSON files if they are not already present.
