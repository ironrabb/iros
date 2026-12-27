# Iros

A 3D website of a 20-floor residential building in Korea with 80 apartments, 4 on each floor.
Visitors look around the building, open a floor, walk inside an apartment and leave their contacts.
There are no payments on the site.

## Features

- 3D building: turn it, zoom in and choose a floor
- Every floor opens with its rooms and furniture, and each apartment shows its area, price and status
- First-person walk inside an apartment: mouse and W A S D on a computer, joystick on a phone
- Contact form for guests and members
- Accounts with favorite apartments and the member's own inquiries
- Admin pages for inquiries, apartment statuses, buyers and members

## Pages

| Page             | What it is for                                                       |
| ---------------- | -------------------------------------------------------------------- |
| `/`              | The building, floors and apartments                                  |
| `/my`            | Favorites and inquiries of the member                                |
| `/profile`       | Nickname, phone and password of the member                           |
| `/help`          | Questions and answers                                                |
| `/privacy`       | What the site stores about people                                    |
| `/admin`         | Apartment statuses, buyers and inquiries, only for the administrator |
| `/admin/members` | Search, edit, block and delete members, only for the administrator   |

## Built with

- **Frontend:** Next.js, React, TypeScript, Three.js with React Three Fiber, Apollo Client
- **Backend:** NestJS, GraphQL, MongoDB with Mongoose, JWT

## Run it on your computer

You need Node.js 24 or newer and a running MongoDB.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `backend/.env`:

| Setting                        | Value                                                                                |
| ------------------------------ | ------------------------------------------------------------------------------------ |
| `PORT_API`                     | Port of the API. In development the site expects `3007`                              |
| `MONGO_DEV`                    | Address of your MongoDB database                                                     |
| `MONGO_PROD`                   | Database for production, can stay empty in development                               |
| `SECRET_TOKEN`                 | Any long random text, it signs the login tokens                                      |
| `ADMIN_NICK`, `ADMIN_PASSWORD` | The administrator account, the password needs at least 8 characters                  |
| `CORS_ORIGIN`                  | Address of the site. Leave it empty in development to open the site from a phone too |

Add the apartments and the administrator to the database, then start the API:

```bash
npm run seed
npm run start:dev
```

The API runs on http://localhost:3007/graphql.

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The site runs on http://localhost:3000. A phone in the same Wi-Fi network can open it by the address of the computer,
for example `http://192.168.0.10:3000`.

## Project structure

```
backend/apps/iros-api/src
  components/   apartments, inquiries, favorites, members, authorization
  libs/         GraphQL types, enums, shared settings
  schemas/      MongoDB models
  seed.ts       layouts and first apartments

frontend
  app/          pages
  components/   interface, 3D scene in components/scene
  libs/         API queries, floor plans, furniture, walking
```

## Checks

| Folder     | Command                                             |
| ---------- | --------------------------------------------------- |
| `backend`  | `npm run build`                                     |
| `frontend` | `npx tsc --noEmit`, `npm run lint`, `npm run build` |
