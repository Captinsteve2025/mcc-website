#!/usr/bin/env bash
# Creates a disposable PostgreSQL and PostgREST pair for the enquiry suite.
set -euo pipefail
cd "$(dirname "$0")/../.."
fixture="mcc-enquiry-test-$$"
fixture_dir="$(mktemp -d)"
cleanup() {
  docker rm -f "$fixture-rest" "$fixture-pg" >/dev/null 2>&1 || true
  docker network rm "$fixture" >/dev/null 2>&1 || true
  rm -r "$fixture_dir"
}
trap cleanup EXIT

docker network create "$fixture" >/dev/null
docker run -d --name "$fixture-pg" --network "$fixture" -e POSTGRES_PASSWORD=fixture-local postgres:16-alpine >/dev/null
for _ in $(seq 1 40); do
  if docker exec "$fixture-pg" pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1; then break; fi
  sleep 1
done
docker exec "$fixture-pg" psql -U postgres -v ON_ERROR_STOP=1 -c "
  CREATE ROLE anon;
  CREATE ROLE authenticated;
  CREATE ROLE service_role BYPASSRLS;
  CREATE ROLE fixture_api LOGIN PASSWORD 'fixture-only';
  GRANT anon, service_role TO fixture_api;
" >/dev/null
for migration in 20261111165445 20261122175241 20261125200000 20261125203000 20261205170000 20261208180000; do
  docker exec -i "$fixture-pg" psql -U postgres -v ON_ERROR_STOP=1 < supabase/migrations/"${migration}"_*.sql >/dev/null
done
docker exec -i "$fixture-pg" psql -U postgres -v ON_ERROR_STOP=1 < tests/fixtures/charter-enquiry-permissions.sql

fixture_secret="mcc-isolated-test-jwt-secret-with-no-access-to-real-services"
export ENQUIRY_FIXTURE_KEY
ENQUIRY_FIXTURE_KEY="$(node -e '
const { createHmac } = require("node:crypto");
const encode = input => Buffer.from(JSON.stringify(input)).toString("base64url");
const body = encode({ alg: "HS256", typ: "JWT" }) + "." + encode({ role: "service_role" });
process.stdout.write(body + "." + createHmac("sha256", process.argv[1]).update(body).digest("base64url"));
' "$fixture_secret")"
docker run -d --name "$fixture-rest" --network "$fixture" -p 127.0.0.1::3000 \
  -e PGRST_DB_URI="postgres://fixture_api:fixture-only@$fixture-pg/postgres" \
  -e PGRST_DB_ANON_ROLE=anon -e PGRST_JWT_SECRET="$fixture_secret" postgrest/postgrest:v12.2.12 >/dev/null
fixture_port="$(docker port "$fixture-rest" 3000/tcp | cut -d: -f2)"
export ENQUIRY_FIXTURE_URL="http://127.0.0.1:$fixture_port"
export ENQUIRY_FIXTURE_EMAIL_LOG="$fixture_dir/email.jsonl"
export ENQUIRY_FIXTURE_PG="$fixture-pg"
: > "$ENQUIRY_FIXTURE_EMAIL_LOG"
for _ in $(seq 1 20); do
  if curl --noproxy '*' -fs "$ENQUIRY_FIXTURE_URL/" -o /dev/null; then break; fi
  sleep 1
done
npm exec -- playwright test --config=playwright.enquiry.config.ts "$@"
