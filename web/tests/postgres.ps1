$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath "$PSScriptRoot/..").Path
$name = "ranband-portal-test-$([guid]::NewGuid().ToString('N'))"
$id = docker run --rm -d --name $name --network none --tmpfs /var/lib/postgresql/data:rw -e POSTGRES_HOST_AUTH_METHOD=trust postgres:16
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
  docker exec $id psql -U postgres -d postgres -X -q -v ON_ERROR_STOP=1 -f /tmp/tests/portal.sql -f /tmp/tests/showcase.sql
  if ($LASTEXITCODE -ne 0) {throw 'SQL tests failed'}
  $checks = docker exec $id psql -U postgres -d postgres -X -At -v ON_ERROR_STOP=1 -f /tmp/supabase/verify_portal.sql
  if ($LASTEXITCODE -ne 0 -or $checks -ne 't|t|t|t|t|t|t|t|t|t') {throw "Portal checks failed: $checks"}
  Write-Output 'All ten deployment checks passed'
} finally {
  # Only the disposable container started by this run. Never prune shared Docker resources.
  docker rm --force --volumes $id | Out-Null
  if ($LASTEXITCODE -ne 0) {throw "Could not remove test container $name"}
  $remaining = docker ps --all --quiet --filter "id=$id"
  if ($LASTEXITCODE -ne 0 -or $remaining) {throw "Could not confirm cleanup of $name"}
  Write-Output "Removed isolated database $name"
}
