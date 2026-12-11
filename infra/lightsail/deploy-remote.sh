#!/usr/bin/env bash
# Applies one deployment on the Development instance. The Backend and Frontend workflows upload this
# file with compose.yaml and the Caddyfile to a staging directory under /opt/rikkaus/incoming, then
# run it from there over SSH:
#
#   SITE_HOST=<host> <staging>/deploy-remote.sh api <image@digest>   # reads a GHCR token on stdin
#   SITE_HOST=<host> <staging>/deploy-remote.sh web <release>        # web/releases/<release> uploaded
#
# The two workflows can deploy at the same moment, and GitHub's concurrency groups cannot serialise
# them across workflows without silently dropping a pending run. So they serialise here instead: one
# lock around installing the staged configuration and running Compose, which is why the
# configuration is staged rather than copied into place by the runner. Both paths end by reloading
# Caddy, so a Caddyfile change ships with either workflow.
#
# The instance's public ports belong to the shared edge (infra/edge, at /opt/edge), which other
# applications on this VPS use too. This script installs the edge's own files, because Rikkaus owns
# the instance, and hands the edge the beta.rikkaus.capital site block through edge-site.sh.
set -euo pipefail

home=/opt/rikkaus
edge=/opt/edge
staging="$(cd "$(dirname "$0")" && pwd)"

exec 9> "${home}/.deploy.lock"
flock --wait 900 9 || { echo "another deployment held the lock for 15 minutes" >&2; exit 1; }

# A Docker configuration of this run's own. Another application's deploy on this instance runs as the
# same user under a different lock, and with a shared ~/.docker/config.json its login or logout would
# replace or remove this run's GHCR credential halfway through a pull.
DOCKER_CONFIG="$(mktemp -d)"
export DOCKER_CONFIG

# shellcheck disable=SC2329 # invoked by the EXIT trap below
cleanup() {
  rm -rf "${DOCKER_CONFIG}"
  if [ "${staging}" != "${home}" ]; then rm -rf "${staging}"; fi
}
trap cleanup EXIT

cd "${home}"

# This commit's configuration, installed under the lock. The Caddyfile goes into the directory Caddy
# mounts; a copy of this script stays beside compose.yaml for running by hand.
install -m 640 "${staging}/compose.yaml" compose.yaml
install -m 640 "${staging}/Caddyfile" caddy/Caddyfile
if [ "${staging}" != "${home}" ]; then install -m 750 "${staging}/deploy-remote.sh" deploy-remote.sh; fi

# The shared edge. /opt is root's, so the directory is created once with sudo; everything after
# that belongs to ubuntu. The edge's files are installed under its own lock, which edge-site.sh
# takes as well, so another application's deploy never reloads a half-copied configuration.
if [ ! -d "${edge}" ]; then sudo install -d -m 755 -o "$(id -un)" -g "$(id -gn)" "${edge}"; fi
install -d -m 755 "${edge}/caddy" "${edge}/caddy/sites"
if [ -d "${staging}/edge" ]; then
  (
    flock --wait 300 8 || { echo "another deployment held the edge lock for 5 minutes" >&2; exit 1; }
    install -m 644 "${staging}/edge/compose.yaml" "${edge}/compose.yaml"
    install -m 644 "${staging}/edge/Caddyfile" "${edge}/caddy/Caddyfile"
    install -m 755 "${staging}/edge/edge-site.sh" "${edge}/edge-site.sh"
  ) 8> "${edge}/.lock"
fi
# compose.yaml declares `edge` as external, so it has to exist before Compose runs.
docker network inspect edge > /dev/null 2>&1 || docker network create edge > /dev/null

# Once, at the cutover: seed the edge's certificate store from the one this project's Caddy used while
# it owned 443, so the edge serves beta.rikkaus.capital from its first second instead of waiting on a
# fresh Let's Encrypt issue. Skipped from then on, because the edge volume exists.
if ! docker volume inspect edge_caddy-data > /dev/null 2>&1 && docker volume inspect rikkaus_caddy-data > /dev/null 2>&1; then
  docker volume create --label com.docker.compose.project=edge --label com.docker.compose.volume=caddy-data \
    edge_caddy-data > /dev/null
  docker run --rm -v rikkaus_caddy-data:/from:ro -v edge_caddy-data:/to caddy:2.10.2-alpine cp -a /from/. /to/
fi

: "${SITE_HOST:?SITE_HOST must be set}"
printf 'SITE_HOST=%s\n' "${SITE_HOST}" > site.env
[ -f api-image.env ] || : > api-image.env

compose() {
  docker compose --env-file .env --env-file site.env --env-file api-image.env "$@"
}

case "${1:-}" in
  api)
    image="${2:?usage: deploy-remote.sh api <image@digest>}"

    # The token is the workflow's own GITHUB_TOKEN, valid for that run only. It is logged out again
    # straight after the pull, and the run's Docker configuration is deleted on exit, so no registry
    # credential stays on the instance.
    docker login ghcr.io --username "${GHCR_USER:?GHCR_USER must be set}" --password-stdin > /dev/null
    docker pull --quiet "${image}"
    docker logout ghcr.io > /dev/null

    printf 'API_IMAGE=%s\n' "${image}" > api-image.env
    compose up --detach --remove-orphans
    ;;

  web)
    release="${2:?usage: deploy-remote.sh web <release>}"
    [ -f "web/releases/${release}/index.html" ] || { echo "web/releases/${release} has no index.html" >&2; exit 1; }

    # Moving a symlink is atomic, so a request sees the old build or the new one, never half of
    # each. Caddy's mount is the web directory, which is why the link is resolved per request.
    ln -sfn "releases/${release}" web/current.next
    mv -Tf web/current.next web/current

    # Older builds stay for a while. A tab opened before this deploy can still load the chunks its
    # page names, and a bad build is rolled back by pointing the link at the previous one.
    # shellcheck disable=SC2012 # release names are commit SHAs
    ls -1dt web/releases/*/ | tail -n +6 | xargs -r rm -rf

    # Caddy alone, so the first web deploy does not wait for an API image that may not exist yet.
    compose up --detach --no-deps caddy
    ;;

  *)
    echo "usage: deploy-remote.sh api <image@digest> | web <release>" >&2
    exit 2
    ;;
esac

# The public hostname, straight after Compose. The first deploy after the edge was introduced is the
# one that moves 80 and 443 from this project's Caddy (recreated above without them) to the edge, and
# nothing may stand between the two: if anything after this fails, the site is still answered.
printf '%s {\n\treverse_proxy rikkaus-caddy:80\n}\n' "${SITE_HOST}" > edge-site.caddy
"${edge}/edge-site.sh" rikkaus edge-site.caddy

# A container that has just been created needs a moment before its admin endpoint answers. Reloading
# an unchanged configuration is a no-op, so this is safe on every deploy.
for _ in 1 2 3 4 5 6 7 8 9 10; do
  if compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile; then
    exit 0
  fi
  sleep 2
done
echo "Caddy did not accept the configuration; see: docker compose logs caddy" >&2
exit 1
