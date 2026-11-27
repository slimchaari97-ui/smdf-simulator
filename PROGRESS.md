# Progress

## Step 1: Project & Docker Bootstrap — BLOCKED

The project scaffold, build, lint, and unit test are complete. Docker runtime verification is blocked because the Docker Desktop Linux engine is unavailable (`dockerDesktopLinuxEngine` pipe is missing).

### Files created

- `.env.example`
- `.gitignore`
- `Dockerfile`
- `PROGRESS.md`
- `docker-compose.yml`
- `package-lock.json`
- `package.json`
- `src/app.ts`
- `src/config/env.ts`
- `src/server.ts`
- `tests/health.test.ts`
- `tsconfig.json`

### Verification outputs

`npm run build` (invoked as `npm.cmd run build` in this PowerShell environment):

```text
> mock-smdf@0.1.0 build
> tsc -p tsconfig.json
```

`npm run lint` (invoked as `npm.cmd run lint`):

```text
> mock-smdf@0.1.0 lint
> oxlint src tests
```

`npm test` (invoked as `npm.cmd test`):

```text
> mock-smdf@0.1.0 test
> vitest run

 RUN  v4.1.12 C:/Users/MPC/Documents/nacef

{"level":30,"time":1795818126556,"pid":20936,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/health","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818126560,"pid":20936,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":2.883799999999951,"msg":"request completed"}

 Test Files  1 passed (1)
      Tests  1 passed (1)
   Start at  23:22:05
   Duration  972ms (transform 38ms, setup 0ms, import 700ms, tests 54ms, environment 0ms)
```

`docker compose up --build -d`:

```text
unable to get image 'nacef-mock-smdf': error during connect: Get "http://%2F%2F.%2Fpipe%2FdockerDesktopLinuxEngine/v1.51/images/nacef-mock-smdf/json": open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified.
Exit code: 1
```

`curl.exe http://localhost:10004/health` (attempted after Compose failed):

```text
curl: (7) Failed to connect to localhost:10004 after 2 ms: Could not connect to server
Exit code: 1
```

`docker info` confirmed that the CLI cannot connect to the server:

```text
Server:
failed to connect to the docker API at npipe:////./pipe/dockerDesktopLinuxEngine; check if the path is correct and if the daemon is running: open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified.
Exit code: 1
```

The host has Node `v25.9.0` rather than the requested Node 26; `npm install` completed with an `EBADENGINE` warning. The Dockerfile itself uses `node:26-alpine`.

## Step 2: NACEF Response Envelope, Error Catalog & In-Memory State Store — DONE

Added NACEF response and manifest types, a default error-message catalog and `NacefError`, a global Fastify error handler, and an isolated in-memory store decorated on each app instance. No NACEF HTTP routes were added.

### Files created

- `src/errors/error-codes.ts`
- `src/errors/nacef-error.ts`
- `src/state/store.ts`
- `src/types/nacef.ts`
- `tests/errors.test.ts`
- `tests/store.test.ts`

### Files modified

- `src/app.ts`
- `src/config/env.ts`
- `PROGRESS.md`

### Verification outputs

`npm run build` (invoked as `npm.cmd run build`):

```text
> mock-smdf@0.1.0 build
> tsc -p tsconfig.json
```

`npm run lint` (invoked as `npm.cmd run lint`):

```text
> mock-smdf@0.1.0 lint
> oxlint src tests
```

`npm test` (invoked as `npm.cmd test`):

```text
> mock-smdf@0.1.0 test
> vitest run


 RUN  v4.1.12 C:/Users/MPC/Documents/nacef

{"level":30,"time":1795818279237,"pid":5448,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/health","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818279238,"pid":1444,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/error-400","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818279242,"pid":5448,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":3.7771000000000186,"msg":"request completed"}
{"level":30,"time":1795818279248,"pid":1444,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/error-401","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818279243,"pid":1444,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":3.9639000000000806,"msg":"request completed"}
{"level":30,"time":1795818279249,"pid":1444,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":401},"responseTime":0.3221000000000913,"msg":"request completed"}

 Test Files  3 passed (3)
      Tests  7 passed (7)
   Start at  23:24:38
   Duration  591ms (transform 117ms, setup 0ms, import 823ms, tests 174ms, environment 0ms)
```

## Step 3: Server-Mode Guards, Sync Lock & `GET /manifest/` — DONE

Added reusable NACEF pre-handler guards, the certificate/synchronization lock helpers, and the protected manifest route. The guards consume injected errors, enforce registered agent MACs in server mode, and restrict FACTORY mode to the allowed routes. No certificate, synchronization, signature, log, or simulator routes were implemented.

### Files created

- `src/hooks/server-guards.ts`
- `src/routes/manifest.ts`
- `src/state/sync-lock.ts`
- `tests/guards.test.ts`
- `tests/manifest.test.ts`

### Files modified

- `src/app.ts`
- `src/errors/nacef-error.ts`
- `PROGRESS.md`

### Verification outputs

`npm run build` (invoked as `npm.cmd run build`):

```text
> mock-smdf@0.1.0 build
> tsc -p tsconfig.json
```

`npm run lint` (invoked as `npm.cmd run lint`):

```text
> mock-smdf@0.1.0 lint
> oxlint src tests
```

`npm test` (invoked as `npm.cmd test`):

```text
> mock-smdf@0.1.0 test
> vitest run


 RUN  v4.1.12 C:/Users/MPC/Documents/nacef

{"level":30,"time":1795818569586,"pid":26060,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818569589,"pid":16688,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/health","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818569590,"pid":26060,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":2.8122000000000753,"msg":"request completed"}
{"level":30,"time":1795818569595,"pid":28216,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/error-400","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818569596,"pid":25588,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818569593,"pid":16688,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":3.830400000000054,"msg":"request completed"}
{"level":30,"time":1795818569605,"pid":28216,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/error-401","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818569606,"pid":25588,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818569599,"pid":28216,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":3.1726000000001022,"msg":"request completed"}
{"level":30,"time":1795818569606,"pid":28216,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":401},"responseTime":0.6787000000000489,"msg":"request completed"}
{"level":30,"time":1795818569608,"pid":25588,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818569611,"pid":25588,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818569614,"pid":25588,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818569600,"pid":25588,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":401},"responseTime":3.546899999999937,"msg":"request completed"}
{"level":30,"time":1795818569609,"pid":25588,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":0.24830000000008567,"msg":"request completed"}
{"level":30,"time":1795818569606,"pid":25588,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":401},"responseTime":0.29200000000003,"msg":"request completed"}
{"level":30,"time":1795818569612,"pid":25588,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":401},"responseTime":0.4551000000000158,"msg":"request completed"}
{"level":30,"time":1795818569614,"pid":25588,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.3025000000000091,"msg":"request completed"}

 Test Files  5 passed (5)
      Tests  15 passed (15)
   Start at  23:29:28
   Duration  688ms (transform 179ms, setup 0ms, import 1.58s, tests 520ms, environment 1ms)
```

## Step 4: QR Generator, Certificate Request & Sync Request — DONE

Added PNG/Base64 QR generation, Zod-validated certificate and sync request routes, and persisted cash-register information in the app-scoped store. Successful synchronization generates Ticket 0 once, resets the offline ticket quota, and releases its lock. Signature, log, and simulator endpoints remain unimplemented.

### Files created

- `src/qr/generator.ts`
- `src/routes/agent-mac.ts`
- `src/routes/certificate.ts`
- `src/routes/sync.ts`
- `tests/certificate.test.ts`
- `tests/qr.test.ts`
- `tests/sync.test.ts`

### Files modified

- `package.json`
- `package-lock.json`
- `src/app.ts`
- `src/state/store.ts`
- `tests/store.test.ts`
- `PROGRESS.md`

### Verification outputs

`npm run build` (invoked as `npm.cmd run build`):

```text
> mock-smdf@0.1.0 build
> tsc -p tsconfig.json
```

`npm run lint` (invoked as `npm.cmd run lint`):

```text
> mock-smdf@0.1.0 lint
> oxlint src tests
```

`npm test` (invoked as `npm.cmd test`):

```text
> mock-smdf@0.1.0 test
> vitest run


 RUN  v4.1.12 C:/Users/MPC/Documents/nacef

{"level":30,"time":1795818767410,"pid":13188,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767411,"pid":22836,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/health","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767413,"pid":20996,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/error-400","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767416,"pid":20268,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/certificate/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767416,"pid":22836,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":3.5217999999999847,"msg":"request completed"}
{"level":30,"time":1795818767419,"pid":24452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767415,"pid":13188,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":3.8483999999999696,"msg":"request completed"}
{"level":30,"time":1795818767424,"pid":20996,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/error-401","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767422,"pid":14144,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767418,"pid":20996,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":4.372099999999932,"msg":"request completed"}
{"level":30,"time":1795818767424,"pid":20996,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":401},"responseTime":0.3305000000000291,"msg":"request completed"}
{"level":30,"time":1795818767430,"pid":20268,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/certificate/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767424,"pid":20268,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":6.9488999999999805,"msg":"request completed"}
{"level":30,"time":1795818767434,"pid":24452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767436,"pid":20268,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/certificate/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767432,"pid":20268,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":1.6543000000000347,"msg":"request completed"}
{"level":30,"time":1795818767428,"pid":24452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":7.189800000000105,"msg":"request completed"}
{"level":30,"time":1795818767437,"pid":20268,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.830600000000004,"msg":"request completed"}
{"level":30,"time":1795818767437,"pid":24452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":3.005999999999972,"msg":"request completed"}
{"level":30,"time":1795818767438,"pid":14144,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767440,"pid":24452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767441,"pid":24452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.7314999999999827,"msg":"request completed"}
{"level":30,"time":1795818767441,"pid":20268,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/certificate/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767442,"pid":20268,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.5898999999999432,"msg":"request completed"}
{"level":30,"time":1795818767443,"pid":14144,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767444,"pid":24452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767444,"pid":20268,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/certificate/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767445,"pid":24452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.6220000000000709,"msg":"request completed"}
{"level":30,"time":1795818767445,"pid":20268,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.6019999999999754,"msg":"request completed"}
{"level":30,"time":1795818767446,"pid":14144,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767449,"pid":24452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767451,"pid":14144,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767430,"pid":14144,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":401},"responseTime":4.504799999999932,"msg":"request completed"}
{"level":30,"time":1795818767439,"pid":14144,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":401},"responseTime":0.4599999999999227,"msg":"request completed"}
{"level":30,"time":1795818767443,"pid":14144,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":0.3792000000000826,"msg":"request completed"}
{"level":30,"time":1795818767447,"pid":14144,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":401},"responseTime":0.3309000000000424,"msg":"request completed"}
{"level":30,"time":1795818767451,"pid":14144,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.28719999999998436,"msg":"request completed"}
{"level":30,"time":1795818767467,"pid":24452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":17.452999999999975,"msg":"request completed"}
{"level":30,"time":1795818767470,"pid":24452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818767470,"pid":24452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.3187000000000353,"msg":"request completed"}

 Test Files  8 passed (8)
      Tests  28 passed (28)
   Start at  23:32:46
   Duration  1.00s (transform 400ms, setup 0ms, import 3.53s, tests 1.11s, environment 1ms)
```

Final verification rerun after aligning the two-agent lock tests:

```text
> mock-smdf@0.1.0 build
> tsc -p tsconfig.json
```

```text
> mock-smdf@0.1.0 lint
> oxlint src tests
```

```text
> mock-smdf@0.1.0 test
> vitest run


 RUN  v4.1.12 C:/Users/MPC/Documents/nacef

{"level":30,"time":1795818799739,"pid":3584,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799740,"pid":10436,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799740,"pid":21452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/certificate/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799740,"pid":28584,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/health","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799741,"pid":14112,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799741,"pid":16912,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/error-400","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799744,"pid":28584,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":3.225599999999986,"msg":"request completed"}
{"level":30,"time":1795818799745,"pid":10436,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":3.9057000000000244,"msg":"request completed"}
{"level":30,"time":1795818799751,"pid":3584,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799753,"pid":16912,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/error-401","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799754,"pid":14112,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799754,"pid":21452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/certificate/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799755,"pid":3584,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799749,"pid":14112,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":6.503699999999981,"msg":"request completed"}
{"level":30,"time":1795818799758,"pid":14112,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":3.262100000000032,"msg":"request completed"}
{"level":30,"time":1795818799747,"pid":21452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":5.863900000000058,"msg":"request completed"}
{"level":30,"time":1795818799746,"pid":16912,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":4.213799999999992,"msg":"request completed"}
{"level":30,"time":1795818799753,"pid":16912,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":401},"responseTime":0.43899999999996453,"msg":"request completed"}
{"level":30,"time":1795818799760,"pid":21452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":5.298099999999977,"msg":"request completed"}
{"level":30,"time":1795818799760,"pid":3584,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799762,"pid":14112,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799763,"pid":14112,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.5920000000000982,"msg":"request completed"}
{"level":30,"time":1795818799763,"pid":21452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/certificate/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799764,"pid":3584,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799765,"pid":21452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":1.7151999999999816,"msg":"request completed"}
{"level":30,"time":1795818799746,"pid":3584,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":401},"responseTime":5.266799999999989,"msg":"request completed"}
{"level":30,"time":1795818799752,"pid":3584,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":401},"responseTime":0.40249999999991815,"msg":"request completed"}
{"level":30,"time":1795818799755,"pid":3584,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":0.4923999999999751,"msg":"request completed"}
{"level":30,"time":1795818799761,"pid":3584,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":401},"responseTime":0.3007000000000062,"msg":"request completed"}
{"level":30,"time":1795818799765,"pid":3584,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.38769999999999527,"msg":"request completed"}
{"level":30,"time":1795818799769,"pid":14112,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799770,"pid":14112,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.5518000000000711,"msg":"request completed"}
{"level":30,"time":1795818799769,"pid":21452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/certificate/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799769,"pid":21452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.5738000000000056,"msg":"request completed"}
{"level":30,"time":1795818799773,"pid":14112,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799774,"pid":21452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/certificate/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799778,"pid":21452,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":3.658900000000017,"msg":"request completed"}
{"level":30,"time":1795818799790,"pid":14112,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":17.356899999999996,"msg":"request completed"}
{"level":30,"time":1795818799793,"pid":14112,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818799794,"pid":14112,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.5756000000000085,"msg":"request completed"}

 Test Files  8 passed (8)
      Tests  28 passed (28)
   Start at  23:33:18
   Duration  887ms (transform 406ms, setup 0ms, import 3.12s, tests 1.01s, environment 1ms)
```

## Step 5: E0803 Validator, Signing, Logs, Simulator Controls & E2E — DONE

Added strict Base64/JSON E0803 validation, signed-ticket and log routes, and unguarded `/_sim/*` controls. Ticket IDs use a store-scoped sequence that is reset with the store. Added signing validation, logging, and full lifecycle coverage.

### Files created

- `src/validators/ticket.ts`
- `src/routes/signature.ts`
- `src/routes/log.ts`
- `src/routes/sim.ts`
- `tests/signature.test.ts`
- `tests/log.test.ts`
- `tests/e2e.test.ts`

### Files modified

- `src/app.ts`
- `src/state/store.ts`
- `src/types/nacef.ts`
- `tests/store.test.ts`
- `tests/guards.test.ts`
- `PROGRESS.md`

### Verification outputs

`npm run build` (invoked as `npm.cmd run build`):

```text
> mock-smdf@0.1.0 build
> tsc -p tsconfig.json
```

`npm run lint` (invoked as `npm.cmd run lint`):

```text
> mock-smdf@0.1.0 lint
> oxlint src tests
```

`npm test` (invoked as `npm.cmd test`):

```text
> mock-smdf@0.1.0 test
> vitest run


 RUN  v4.1.12 C:/Users/MPC/Documents/nacef

{"level":30,"time":1795818991739,"pid":15088,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991740,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/certificate/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991740,"pid":11488,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991743,"pid":5876,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/error-400","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991747,"pid":17984,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991747,"pid":13376,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/log/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991748,"pid":7248,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/health","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991748,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":7.108099999999922,"msg":"request completed"}
{"level":30,"time":1795818991749,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-2","req":{"method":"POST","url":"/_sim/approve-cert","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991746,"pid":11488,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":4.5400999999999385,"msg":"request completed"}
{"level":30,"time":1795818991754,"pid":15088,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991747,"pid":15088,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":6.8016999999999825,"msg":"request completed"}
{"level":30,"time":1795818991754,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-2","res":{"statusCode":200},"responseTime":5.291400000000067,"msg":"request completed"}
{"level":30,"time":1795818991755,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-3","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991756,"pid":5876,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/error-401","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991755,"pid":18504,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/certificate/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991748,"pid":5876,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":4.2672999999999774,"msg":"request completed"}
{"level":30,"time":1795818991756,"pid":5876,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":401},"responseTime":0.3303000000000793,"msg":"request completed"}
{"level":30,"time":1795818991757,"pid":7248,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":8.730000000000018,"msg":"request completed"}
{"level":30,"time":1795818991765,"pid":17984,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991765,"pid":15088,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991755,"pid":15088,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":1.3144999999999527,"msg":"request completed"}
{"level":30,"time":1795818991766,"pid":13376,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/log/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991757,"pid":13376,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":9.075900000000047,"msg":"request completed"}
{"level":30,"time":1795818991766,"pid":15088,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":1.1443000000001575,"msg":"request completed"}
{"level":30,"time":1795818991767,"pid":13376,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":1.7907999999999902,"msg":"request completed"}
{"level":30,"time":1795818991769,"pid":17984,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991772,"pid":13376,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/log/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991773,"pid":13376,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":1.101799999999912,"msg":"request completed"}
{"level":30,"time":1795818991774,"pid":17984,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991776,"pid":18504,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/certificate/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991777,"pid":15088,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991766,"pid":18504,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":8.079700000000003,"msg":"request completed"}
{"level":30,"time":1795818991778,"pid":15088,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.7521999999999025,"msg":"request completed"}
{"level":30,"time":1795818991779,"pid":18504,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":2.429100000000062,"msg":"request completed"}
{"level":30,"time":1795818991780,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991782,"pid":17984,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"GET","url":"/manifest/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991789,"pid":15088,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991789,"pid":18504,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/certificate/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991757,"pid":17984,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":401},"responseTime":9.000900000000001,"msg":"request completed"}
{"level":30,"time":1795818991765,"pid":17984,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":401},"responseTime":0.3645000000001346,"msg":"request completed"}
{"level":30,"time":1795818991770,"pid":17984,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":0.4009000000000924,"msg":"request completed"}
{"level":30,"time":1795818991775,"pid":17984,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":401},"responseTime":0.6650999999999385,"msg":"request completed"}
{"level":30,"time":1795818991787,"pid":17984,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.5529000000001361,"msg":"request completed"}
{"level":30,"time":1795818991790,"pid":18504,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.8605999999999767,"msg":"request completed"}
{"level":30,"time":1795818991792,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-3","res":{"statusCode":200},"responseTime":36.691299999999956,"msg":"request completed"}
{"level":30,"time":1795818991797,"pid":18504,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/certificate/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991799,"pid":18504,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":1.4307000000001153,"msg":"request completed"}
{"level":30,"time":1795818991793,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-4","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991800,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-4","res":{"statusCode":200},"responseTime":7.404599999999846,"msg":"request completed"}
{"level":30,"time":1795818991801,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-5","req":{"method":"POST","url":"/_sim/state","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991803,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-5","res":{"statusCode":200},"responseTime":1.687400000000025,"msg":"request completed"}
{"level":30,"time":1795818991803,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-6","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991806,"pid":18504,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/certificate/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991806,"pid":18504,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.6834999999998672,"msg":"request completed"}
{"level":30,"time":1795818991809,"pid":15088,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":20.30709999999999,"msg":"request completed"}
{"level":30,"time":1795818991809,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-6","res":{"statusCode":200},"responseTime":5.733799999999974,"msg":"request completed"}
{"level":30,"time":1795818991811,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":30.07140000000004,"msg":"request completed"}
{"level":30,"time":1795818991810,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-7","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991814,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-7","res":{"statusCode":200},"responseTime":4.171799999999848,"msg":"request completed"}
{"level":30,"time":1795818991815,"pid":15088,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991814,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-8","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991815,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-8","res":{"statusCode":400},"responseTime":0.8233999999999924,"msg":"request completed"}
{"level":30,"time":1795818991816,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-9","req":{"method":"POST","url":"/_sim/state","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991816,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-9","res":{"statusCode":200},"responseTime":0.49329999999986285,"msg":"request completed"}
{"level":30,"time":1795818991816,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-a","req":{"method":"POST","url":"/sync/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991817,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-a","res":{"statusCode":200},"responseTime":0.7650999999998476,"msg":"request completed"}
{"level":30,"time":1795818991818,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-b","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991816,"pid":15088,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.49230000000011387,"msg":"request completed"}
{"level":30,"time":1795818991813,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-2","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991820,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-2","res":{"statusCode":200},"responseTime":7.085199999999986,"msg":"request completed"}
{"level":30,"time":1795818991821,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-b","res":{"statusCode":200},"responseTime":3.7889999999999873,"msg":"request completed"}
{"level":30,"time":1795818991825,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991822,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-c","req":{"method":"POST","url":"/log/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991823,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-c","res":{"statusCode":200},"responseTime":1.0444000000002234,"msg":"request completed"}
{"level":30,"time":1795818991823,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-d","req":{"method":"GET","url":"/_sim/tickets","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991823,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-d","res":{"statusCode":200},"responseTime":0.12750000000005457,"msg":"request completed"}
{"level":30,"time":1795818991823,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-e","req":{"method":"GET","url":"/_sim/logs","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991823,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-e","res":{"statusCode":200},"responseTime":0.08470000000011169,"msg":"request completed"}
{"level":30,"time":1795818991825,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-f","req":{"method":"POST","url":"/_sim/inject-error","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991826,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.5707999999999629,"msg":"request completed"}
{"level":30,"time":1795818991825,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-f","res":{"statusCode":200},"responseTime":0.7589000000000397,"msg":"request completed"}
{"level":30,"time":1795818991826,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-g","req":{"method":"POST","url":"/_sim/reset","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991826,"pid":26048,"hostname":"DESKTOP-K7HP6N4","reqId":"req-g","res":{"statusCode":200},"responseTime":0.28130000000010114,"msg":"request completed"}
{"level":30,"time":1795818991829,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991825,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.8596999999999753,"msg":"request completed"}
{"level":30,"time":1795818991830,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.761600000000044,"msg":"request completed"}
{"level":30,"time":1795818991834,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991835,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.8500000000001364,"msg":"request completed"}
{"level":30,"time":1795818991840,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991840,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.6010000000001128,"msg":"request completed"}
{"level":30,"time":1795818991846,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991847,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":1.3786999999999807,"msg":"request completed"}
{"level":30,"time":1795818991856,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991856,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.4656999999999698,"msg":"request completed"}
{"level":30,"time":1795818991859,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991859,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":400},"responseTime":0.38000000000010914,"msg":"request completed"}
{"level":30,"time":1795818991862,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991865,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-1","res":{"statusCode":200},"responseTime":3.5928999999998723,"msg":"request completed"}
{"level":30,"time":1795818991865,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-2","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991868,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-2","res":{"statusCode":200},"responseTime":3.2836999999999534,"msg":"request completed"}
{"level":30,"time":1795818991868,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-3","req":{"method":"POST","url":"/signature/request/","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"time":1795818991868,"pid":2156,"hostname":"DESKTOP-K7HP6N4","reqId":"req-3","res":{"statusCode":400},"responseTime":0.19870000000014443,"msg":"request completed"}

 Test Files  11 passed (11)
      Tests  43 passed (43)
   Start at  23:36:30
   Duration  1.27s (transform 641ms, setup 0ms, import 6.16s, tests 2.18s, environment 2ms)
```
