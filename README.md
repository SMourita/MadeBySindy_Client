# Made by Sindy Client

The customer-facing Angular storefront for Made by Sindy. It provides the product catalog,
customisation options, cart, account registration, checkout, mock payment, and customer order
history.

Administration features are not included in this application. They are maintained in the
separate `Admin` project.

## Requirements

- Node.js compatible with Angular 20 (Node 20.19+, 22.12+, or 24+)
- npm
- The Made by Sindy API running at `http://127.0.0.1:8000`

Check the installed tools:

```powershell
node --version
npm --version
```

## Install dependencies

From the `Client` directory:

```powershell
npm install
```

Dependencies are installed locally in `node_modules`. A global Angular CLI installation is not
required because npm uses the project-local CLI.

## Run in development

Start the API first, then run:

```powershell
npm start
```

Open `http://localhost:4200`.

The development server automatically reloads when source files change. Requests beginning with
`/api` or `/media` are forwarded to `http://127.0.0.1:8000` using `proxy.conf.json`.

## Build for production

```powershell
npm run build
```

The production bundle is written under `dist/made-by-sindy-client`. Deploy the generated browser
files through a static web server and configure that server to forward `/api` and `/media` to the
FastAPI deployment.

To continuously compile a development build without starting the Angular development server:

```powershell
npm run watch
```

## Backend requirements

Before using the storefront, the API database must be migrated. Seeding the sample catalog is
optional but useful for a new installation:

```powershell
cd ..\API
python -m alembic upgrade head
python -m app.commands seed
python -m uvicorn app.main:app --reload
```

Return to `Client` and run `npm start` in a second terminal.

## Local configuration and security

- The default API target is configured in `proxy.conf.json`.
- Use `proxy.conf.local.json` for private local proxy settings; it is ignored by Git.
- Local `.env` files, credentials, certificates, build output, and dependencies are ignored by
  `.gitignore`.
- Never place API keys, signing secrets, database credentials, or other private values in Angular
  source code. Anything included in a frontend build can be read by users.

## Common issues

- **Catalog requests fail:** confirm the API is running on port `8000`.
- **Orders or checkout redirect to sign-in:** register or sign in before checking out.
- **Port 4200 is already in use:** stop the other process or run `npm start -- --port 4201` and add
  that origin to the API's `CLIENT_ORIGINS` setting.

