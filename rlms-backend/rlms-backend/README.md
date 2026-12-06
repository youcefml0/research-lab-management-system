# RLMS backend

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`.
3. Set `MONGO_URI` to your MongoDB connection string and set `JWT_SECRET` to a random value of at least 32 bytes. You can generate one with:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. Start the API with `npm run dev`.

Keep `.env` private; it is excluded by `.gitignore`.

## Seeding development data

Set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in `.env` (the password must be at least 12 characters), then run `node seed.js`. Other sample accounts receive random passwords that are not printed.

The seed script is disabled in production. It refuses to run against collections that already contain data unless `ALLOW_DB_RESET=true` and `NODE_ENV=development` are both set. When enabled, it deletes existing researchers, teams, publications, and news before reseeding. Use this only for disposable development data, and remove `ALLOW_DB_RESET` afterward.
