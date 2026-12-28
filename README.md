# Aurelia 2027

A habit tracker and planner built with Next.js. Account data is stored in MongoDB.

## Run locally

1. Copy `.env.example` to `.env`.
2. Set `MONGODB_URI` to your MongoDB connection string. If the URI does not
   include credentials, set `MONGODB_USERNAME` and `MONGODB_PASSWORD`.
3. Keep `MONGODB_DB` as `aurelia2027`, or choose another database name.
4. Set `SESSION_SECRET` to a unique random value of at least 32 bytes. For
   example, generate one locally with
   `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`.
5. Install dependencies and start Next.js:

   ```sh
   npm install
   npm run dev
   ```

Never commit `.env`; it contains database credentials and the session secret.
Use your deployment provider's environment-variable settings for production.

## Accounts and data

Create an account with a phone number and a password of at least 8 characters.
Passwords are hashed with bcrypt; sessions use an HTTP-only cookie and expire
after seven days. The phone number is an account identifier and is not verified
by SMS. There is no password reset flow yet.

When creating an account in a browser that has Aurelia's previous device-local
data, the app includes that data in the new account. You can also use the
existing backup export and restore tools.
