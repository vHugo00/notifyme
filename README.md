# NotifyMe

A notification API built with NestJS, Prisma, PostgreSQL and RabbitMQ. Users sign in, schedule notifications, and each one is published to a queue for a worker to process.

> [!NOTE]
> Work in progress. The API works, but the worker is only a skeleton and does not build yet, so **no notification is actually sent**.

## Status

| Part | State |
| --- | --- |
| Sign up and login with JWT (RS256) | Done |
| Create, list and delete notifications | Done |
| Publish to RabbitMQ | Done |
| Worker that consumes the queue and sends e-mails | Not implemented |

## How it works

1. The client sends a notification to the API.
2. The API saves it in PostgreSQL as `PENDING`.
3. The API publishes `notification.created` to the `notifications` topic exchange.
4. The worker will consume the message and send the e-mail.

## Getting started

You need Node.js 22 or later, Yarn 1 and Docker.

```bash
git clone https://github.com/vHugo00/notifyme.git
cd notifyme
docker compose up -d
cd backend
yarn install
cp .env.example .env
```

Generate the JWT keys:

```bash
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out private.pem
openssl rsa -in private.pem -pubout -out public.pem
base64 < private.pem | tr -d '\n'
base64 < public.pem | tr -d '\n'
rm private.pem public.pem
```

Set these values in `.env`:

| Name | Value for local development |
| --- | --- |
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/notifyme` |
| `RABBITMQ_URL` | `amqp://admin:admin@localhost:5672` |
| `JWT_PRIVATE_KEY` | First base64 output |
| `JWT_PUBLIC_KEY` | Second base64 output |

Then run:

```bash
yarn prisma migrate deploy
yarn start:dev
```

The API runs at http://localhost:3333, and the RabbitMQ dashboard at http://localhost:15672 (`admin` / `admin`).

## Endpoints

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | | Create a user |
| `POST` | `/auth/login` | | Get an access token |
| `POST` | `/notification` | Bearer | Create a notification |
| `GET` | `/notification` | Bearer | List your notifications |
| `DELETE` | `/notification/:id` | Bearer | Delete a notification |

## License

[MIT](LICENSE)
