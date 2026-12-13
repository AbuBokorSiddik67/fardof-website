# Environment Configuration

Copy `.env.example` to `.env` for local development.

```dotenv
NODE_ENV=development
APP_URL=http://localhost:3000
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"
AUTH_SECRET="replace-with-a-long-random-secret"
```

## Rules

- `.env` must be in `.gitignore`.
- Commit only `.env.example` with placeholders.
- Only intentionally browser-visible values may use `NEXT_PUBLIC_`.
- Never expose database URLs, auth secrets, email keys, or storage credentials to client code.
- Validate required environment variables at startup.
- Add email, object storage, analytics, and monitoring variables only after selecting those providers.
