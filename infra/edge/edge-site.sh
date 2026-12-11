#!/usr/bin/env bash
# Installs one application's site block on the shared edge and reloads it:
#
#   /opt/edge/edge-site.sh <name> <site-file>
#
# The block becomes /opt/edge/caddy/sites/<name>.caddy. A block that would break the edge never lands
# there: the whole configuration, with the candidate in place, is validated first in a throwaway
# container. Any failure after the install (the edge not starting, a rejected reload) puts the
# previous block back, so a file the running Caddy refused can never fail the next application's
# reload or a restart of the edge. Deploys of different applications serialise on /opt/edge/.lock.
set -euo pipefail

edge=/opt/edge
caddy_image=caddy:2.10.2-alpine
name="${1:?usage: edge-site.sh <name> <site-file>}"
source_file="${2:?usage: edge-site.sh <name> <site-file>}"
[[ "${name}" =~ ^[a-z0-9-]+$ ]] || { echo "site name must be lower-case letters, digits and dashes" >&2; exit 2; }
[ -f "${source_file}" ] || { echo "${source_file} does not exist" >&2; exit 2; }

exec 8> "${edge}/.lock"
flock --wait 300 8 || { echo "another deployment held the edge lock for 5 minutes" >&2; exit 1; }

edge_compose() {
  docker compose --project-directory "${edge}" -f "${edge}/compose.yaml" "$@"
}

reload() {
  edge_compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
}

install -d -m 755 "${edge}/caddy/sites"
target="${edge}/caddy/sites/${name}.caddy"
work="$(mktemp -d "${edge}/.candidate.XXXXXX")"
installed=no
had_previous=no

# shellcheck disable=SC2329 # invoked by the EXIT trap below
finish() {
  status=$?
  if [ "${status}" -ne 0 ] && [ "${installed}" = yes ]; then
    echo "edge: the ${name} site block did not take; restoring the previous one" >&2
    if [ "${had_previous}" = yes ]; then install -m 644 "${work}/previous.caddy" "${target}"; else rm -f "${target}"; fi
    reload > /dev/null 2>&1 || true
  fi
  rm -rf "${work}"
  exit "${status}"
}
trap finish EXIT

# 1. Validate the configuration the edge would load, with the candidate in place.
cp -R "${edge}/caddy" "${work}/caddy"
install -m 644 "${source_file}" "${work}/caddy/sites/${name}.caddy"
docker run --rm --network none -v "${work}/caddy:/etc/caddy:ro" "${caddy_image}" \
  caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile > /dev/null

# 2. Install it, keeping the previous block for the rollback in finish().
if [ -f "${target}" ]; then cp "${target}" "${work}/previous.caddy"; had_previous=yes; fi
install -m 644 "${source_file}" "${target}"
installed=yes

# 3. Make sure the edge runs (the first call creates it, and it reads the block at start), wait for
#    its admin endpoint, and reload.
edge_compose up --detach --remove-orphans
for _ in $(seq 1 15); do
  if edge_compose exec -T caddy wget -q -O /dev/null http://localhost:2019/config/ 2> /dev/null; then break; fi
  sleep 2
done
reload
installed=committed
echo "edge: ${name} site installed"
