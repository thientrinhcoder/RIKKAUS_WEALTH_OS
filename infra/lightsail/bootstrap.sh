#!/bin/sh
# First-boot script for the Development instance. Lightsail runs it once, as root, when the
# instance is created; main.tf passes it as user_data, and the console's "launch script" box takes
# the same text with the key filled in.
#
# It prepares the host and nothing else. The application arrives later, from the deploy jobs.
# Every step checks before it acts, so running it again by hand changes nothing that already exists,
# above all the secrets in /opt/rikkaus/.env.
#
# POSIX sh on purpose, with no pipefail: Lightsail may put its own /bin/sh preamble in front of a
# launch script, which turns the shebang above into a comment and runs everything under dash, where
# `set -o pipefail` is a fatal error.
set -eu

# Swap. The services fit in RAM, but a JVM start or an apt upgrade beside them should page rather
# than invoke the OOM killer.
if ! swapon --show | grep -q '^/swapfile'; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi
echo 'vm.swappiness=10' > /etc/sysctl.d/90-rikkaus-swap.conf
sysctl --system > /dev/null

# Docker and Compose from Ubuntu's own archive, so unattended-upgrades patches them with the rest of
# the system.
export DEBIAN_FRONTEND=noninteractive
# A fresh instance often runs apt-daily at boot; wait for its lock instead of failing on it.
apt-get -o DPkg::Lock::Timeout=600 update -q
apt-get -o DPkg::Lock::Timeout=600 install -y -q docker.io docker-compose-v2 rsync
systemctl enable --now docker
usermod -aG docker ubuntu

# The key GitHub Actions deploys with. Lightsail installs its own default key as well, which is what
# the console's browser SSH uses. The key is root-equivalent (ubuntu has sudo and the docker group),
# so it gets no forwarding of any kind: it can run commands and copy files, nothing more.
install -d -m 700 -o ubuntu -g ubuntu /home/ubuntu/.ssh
# shellcheck disable=SC2016 # OpenTofu's templatefile substitutes the key before this runs
deploy_key_line='no-port-forwarding,no-agent-forwarding,no-X11-forwarding ${deploy_ssh_public_key}'
grep -qxF "$deploy_key_line" /home/ubuntu/.ssh/authorized_keys 2>/dev/null \
  || echo "$deploy_key_line" >> /home/ubuntu/.ssh/authorized_keys
chown ubuntu:ubuntu /home/ubuntu/.ssh/authorized_keys
chmod 600 /home/ubuntu/.ssh/authorized_keys

install -d -m 750 -o ubuntu -g ubuntu /opt/rikkaus /opt/rikkaus/caddy /opt/rikkaus/web /opt/rikkaus/web/releases
# The shared edge (infra/edge) that owns ports 80 and 443 for every application on the instance.
install -d -m 755 -o ubuntu -g ubuntu /opt/edge /opt/edge/caddy /opt/edge/caddy/sites

# Secrets are generated here, on the instance, and never leave it: not through GitHub, not through
# the OpenTofu state. Losing this file means resetting the database password inside PostgreSQL and
# signing every tester out, so it is created once and never overwritten.
if [ ! -f /opt/rikkaus/.env ]; then
  umask 077
  {
    echo "POSTGRES_PASSWORD=$(openssl rand -hex 24)"
    echo "RIKKAUS_JWT_SECRET=$(openssl rand -hex 48)"
    echo "# Google sign-in, once the web OAuth client exists:"
    echo "# GOOGLE_OAUTH_CLIENT_ID="
    echo "# GOOGLE_OAUTH_CLIENT_SECRET="
    echo "# Verified Google addresses promoted to Admin on sign-in. Promotion only; never demotes."
    echo "RIKKAUS_BOOTSTRAP_ADMIN_EMAILS=${bootstrap_admin_emails}"
  } > /opt/rikkaus/.env
  chown ubuntu:ubuntu /opt/rikkaus/.env
fi
