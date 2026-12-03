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
set -euo pipefail

home=/opt/rikkaus
staging="$(cd "$(dirname "$0")" && pwd)"

exec 9> "${home}/.deploy.lock"
flock --wait 900 9 || { echo "another deployment held the lock for 15 minutes" >&2; exit 1; }

# shellcheck disable=SC2329 # invoked by the EXIT trap below
cleanup() {
  if [ "${logged_in:-}" = yes ]; then docker logout ghcr.io > /dev/null || true; fi
  if [ "${staging}" != "${home}" ]; then rm -rf "${staging}"; fi
}
trap cleanup EXIT

cd "${home}"

# This commit's configuration, installed under the lock. The Caddyfile goes into the directory Caddy
# mounts; a copy of this script stays beside compose.yaml for running by hand.
install -m 640 "${staging}/compose.yaml" compose.yaml
install -m 640 "${staging}/Caddyfile" caddy/Caddyfile
if [ "${staging}" != "${home}" ]; then install -m 750 "${staging}/deploy-remote.sh" deploy-remote.sh; fi

: "${SITE_HOST:?SITE_HOST must be set}"
printf 'SITE_HOST=%s\n' "${SITE_HOST}" > site.env
[ -f api-image.env ] || : > api-image.env

compose() {
  docker compose --env-file .env --env-file site.env --env-file api-image.env "$@"
}

case "${1:-}" in
  api)
    image="${2:?usage: deploy-remote.sh api <image@digest>}"

    # The token is the workflow's own GITHUB_TOKEN, valid for that run only, and it is logged out
    # again straight after the pull, so no registry credential stays on the instance.
    docker login ghcr.io --username "${GHCR_USER:?GHCR_USER must be set}" --password-stdin > /dev/null
    logged_in=yes
    docker pull --quiet "${image}"
    docker logout ghcr.io > /dev/null
    logged_in=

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
