# NotifyMe

A notification service built with NestJS, Prisma, PostgreSQL and RabbitMQ. Users sign in and schedule notifications, and a separate worker sends them by e-mail at the right time.

## How it works

1. The client creates a notification with a `scheduledAt` date. The API saves it as `PENDING`.
2. Every 10 seconds, the API looks for pending notifications that are due and publishes them to the `notifications` topic exchange.
3. The worker claims the notification by changing it to `PROCESSING`, so repeated messages never send the same e-mail twice.
4. The worker sends the e-mail and marks the notification as `SENT`, or as `FAILED` if the e-mail could not be sent.

If the queue is unavailable, notifications stay `PENDING` and go out when it comes back. A published notification that nobody processes is published again after 5 minutes.

## Getting started

You need Node.js 22 or later, Yarn 1 and Docker.

### 1. Start the services

```bash
git clone https://github.com/vHugo00/notifyme.git
cd notifyme
docker compose up -d
```

This starts PostgreSQL, RabbitMQ and [Mailpit](https://mailpit.axllent.org/), a local inbox that catches every e-mail.

### 2. Start the API

```bash
cd backend
yarn install
cp .env.example .env
```

Generate the JWT keys:

```bash
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out private.pem
openssl rsa -in private.pem -pubout -out public.pem
base64 < private.pem | tr -d '\n'; echo
base64 < public.pem | tr -d '\n'; echo
rm private.pem public.pem
```

Paste the first output in `JWT_PRIVATE_KEY` and the second in `JWT_PUBLIC_KEY`, inside `.env`. Then run:

```bash
yarn prisma generate
yarn prisma migrate deploy
yarn start:dev
```

### 3. Start the worker

In another terminal:

```bash
cd worker
yarn install
cp .env.example .env
yarn prisma generate
yarn start:dev
```

### Addresses

| Service | URL |
| --- | --- |
| API | http://localhost:3333 |
| API docs | http://localhost:3333/docs |
| E-mail inbox | http://localhost:8025 |
| RabbitMQ dashboard | http://localhost:15672 (`admin` / `admin`) |

## Endpoints

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | | Create a user |
| `POST` | `/auth/login` | | Get an access token |
| `POST` | `/notification` | Bearer | Create a notification |
| `GET` | `/notification` | Bearer | List your notifications |
| `DELETE` | `/notification/:id` | Bearer | Delete one of your notifications |

## Where to look

| File | What it shows |
| --- | --- |
| [`notification.scheduler.ts`](backend/src/modules/notification/notification.scheduler.ts) | Publishing due notifications to RabbitMQ |
| [`worker.service.ts`](worker/src/services/worker.service.ts) | Consuming the queue without sending duplicates |
| [`auth.module.ts`](backend/src/modules/auth/auth.module.ts) | JWT signed with RS256 keys |

## Checks

Run these inside `backend` or `worker`:

```bash
yarn lint
yarn test
yarn build
```

## Limitations

- Failed e-mails are not retried.
- If the worker stops or loses the database in the middle of a send, that notification stays as `PROCESSING`.
- E-mail addresses are not verified and there is no rate limiting. Add both before exposing it to the internet, or it can be used to send spam.
- `backend` and `worker` keep their own copy of `schema.prisma`. CI fails if they differ.

## License

[MIT](LICENSE)
