# mock-smdf

A local NACEF S-MDF Server-Mode simulator built with Fastify.

## Run locally

Requires Node.js 26 or later.

```sh
npm install
npm run dev
```

The server listens on `http://localhost:10004` by default. Check it with:

```sh
curl http://localhost:10004/health
```

Defaults and supported environment variables are listed in `.env.example`.
Set any overrides in your shell before starting the server.

For a production-style local run:

```sh
npm run build
npm start
```

Or use Docker Compose:

```sh
docker compose up --build
```

## API

NACEF routes return the standard envelope:

```json
{ "object": {}, "errorCode": null, "message": null }
```

In `SERVER` mode, send an `X-Agent-MAC` header to NACEF routes. Two development
agents are pre-registered:

- `00:11:22:33:44:55`
- `AA:BB:CC:DD:EE:FF`

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Health and process uptime; no agent header required. |
| `GET` | `/manifest/` or `/manifest` | Read the current SMDF manifest. |
| `POST` | `/certificate/request/` | Request a certificate. Body: `{"cashRegisterInfo":{"model":"Mock Register","serialNumber":"REG-001","version":"1.0"}}` |
| `POST` | `/sync/request/` | Synchronize and generate Ticket 0 when needed. Body: `{}` or `{"requestPINupdate":false,"updateSMDFURL":false}` |
| `POST` | `/signature/request/` | Sign an E0803 ticket. Body: `{"base64Ticket":"<base64-encoded JSON object>","totalHT":10,"totalTax":2,"operationType":"SALE","transactionType":"PURCHASE"}` |
| `POST` | `/log/` | Record an audit entry. Body: `{"module":"ticket","operation":"sign","level":"INFO","message":"Ticket signed"}` (`level` is `INFO` or `ERROR`). |
| `POST` | `/_sim/reset` | Reset manifest and in-memory data to initial defaults. |
| `POST` | `/_sim/approve-cert` | Simulate certificate approval and issue a one-year certificate. |
| `POST` | `/_sim/state` | Override state for testing; e.g. `{"state":"Offline","availableOfflineTickets":2}`. |
| `POST` | `/_sim/inject-error` | Inject an error for the next guarded NACEF request. Body: `{"errorCode":600}`. |
| `GET` | `/_sim/tickets` | List signed tickets in memory. |
| `GET` | `/_sim/logs` | List audit entries in memory. |

Simulator routes do not require `X-Agent-MAC` and are intended for local
development only.

## Typical lifecycle

1. Start in `FACTORY` and send a certificate request with a registered agent MAC.
2. Call `POST /_sim/approve-cert`.
3. Call `POST /sync/request/` with a registered agent MAC.
4. Submit Base64-encoded JSON tickets to `POST /signature/request/`.
5. Use `POST /_sim/state` to simulate offline mode or other manifest states.

Run checks with `npm test`, `npm run lint`, and `npm run build`.
