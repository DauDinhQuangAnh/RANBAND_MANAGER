$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath "$PSScriptRoot/..").Path
$id = docker run --rm -d --network none --tmpfs /var/lib/postgresql/data:rw -e POSTGRES_HOST_AUTH_METHOD=trust postgres:16
if ($LASTEXITCODE -ne 0 -or $id -notmatch '^[0-9a-f]{64}$') { throw 'Cannot start temporary PostgreSQL' }
try {
  for ($i=0; $i -lt 45; $i++) {
    docker exec $id pg_isready -h 127.0.0.1 -U postgres *> $null
    if ($LASTEXITCODE -eq 0) {break}
    Start-Sleep -Milliseconds 400
  }
  docker cp "$root/supabase" "${id}:/tmp/supabase"
  if ($LASTEXITCODE -ne 0) {throw 'Cannot copy migrations'}
  docker cp "$root/tests" "${id}:/tmp/tests"
  if ($LASTEXITCODE -ne 0) {throw 'Cannot copy tests'}
  docker exec $id psql -U postgres -d postgres -X -q -v ON_ERROR_STOP=1 -f /tmp/tests/portal.sql
  if ($LASTEXITCODE -ne 0) {throw 'SQL tests failed'}
} finally {
  docker stop --time 2 $id | Out-Null
}
