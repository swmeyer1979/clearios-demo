# apns-relay

APNs push relay for the clearios-demo iOS AI companion.

A tiny Node.js service. Accepts `POST /push` from the bridge and (in demo mode)
logs the payload. With `APNS_ENABLED=true` plus credentials, it forwards to
Apple via `@parse/node-apn`.

## Run

```bash
npm install
npm run dev
```

Test:

```bash
curl -s http://localhost:8788/push \
  -H 'content-type: application/json' \
  -d '{"deviceToken":"abcdef0123","payload":{"title":"hi","body":"demo"}}'
```

## Real APNs

Set:

```
APNS_ENABLED=true
APNS_KEY=/path/to/AuthKey_XXXX.p8
APNS_KEY_ID=XXXX
APNS_TEAM_ID=XXXX
APNS_TOPIC=com.example.clearios-demo
APNS_PRODUCTION=false
```

The `@parse/node-apn` dependency is `optionalDependencies`, so the demo path
runs without it installed.

## Why a separate service

Push credentials and the apn provider live in one process you can scale,
restart, and rotate independently of the behavior bridge. The bridge never
touches Apple infrastructure directly.
