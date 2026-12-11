# Backend deployment

How the API gets from a commit to a URL a reviewer can open, and what to do when it does not.

Scope is the Development environment: one Lightsail VPS in Singapore running Caddy, the API and
PostgreSQL with Docker Compose, for the handful of QC and Product Owner reviewers. It is the
Production shape from [ARCHITECTURE_TECHNOLOGY_DECISIONS.md](../ARCHITECTURE_TECHNOLOGY_DECISIONS.md)
on a 4 GB plan, and it costs about 24 USD a month. Production is not deployed from here.
Testing does not exist yet; a second instance from the same OpenTofu stack with
`environment = "testing"` is how it would.

The web build shares this VPS and hostname; its pipeline is in
[frontend-deployment.md](frontend-deployment.md).

## What exists

| Piece | Where |
|---|---|
| Quality gate, image build, scan, push, deploy | [`.github/workflows/backend.yml`](../.github/workflows/backend.yml) |
| Container image | [`services/api/Dockerfile`](../services/api/Dockerfile) |
| VPS, static IP and firewall (OpenTofu) | [`infra/lightsail/main.tf`](../infra/lightsail/main.tf) |
| First-boot script: Docker, swap, deploy key, secrets | [`infra/lightsail/bootstrap.sh`](../infra/lightsail/bootstrap.sh) |
| What runs on the VPS | [`infra/lightsail/compose.yaml`](../infra/lightsail/compose.yaml), [`infra/lightsail/Caddyfile`](../infra/lightsail/Caddyfile) |
| What a deploy does on the VPS | [`infra/lightsail/deploy-remote.sh`](../infra/lightsail/deploy-remote.sh) |
| Shared edge proxy that owns 80/443 for every app on the VPS | [`infra/edge/compose.yaml`](../infra/edge/compose.yaml), [`infra/edge/Caddyfile`](../infra/edge/Caddyfile), [`infra/edge/edge-site.sh`](../infra/edge/edge-site.sh) |
| SSH and configuration sync, shared with the Frontend workflow | [`.github/actions/dev-vps-connect/action.yml`](../.github/actions/dev-vps-connect/action.yml) |
| Formatting, test and coverage gates | [`services/api/pom.xml`](../services/api/pom.xml) |
| Secret-scanning rules | [`.gitleaks.toml`](../.gitleaks.toml) |
| Dependency update policy | [`.github/dependabot.yml`](../.github/dependabot.yml) |

## The pipeline

A push to `main` that touches `services/api/**`, `infra/lightsail/**`, the shared action or the
workflow itself runs three jobs in order. A pull request runs only the first.

1. **verify**:
   - Gitleaks over the branch's full history.
   - `./mvnw verify` in `services/api`: Spotless formatting check, compile, Surefire unit tests,
     Failsafe integration tests against a real PostgreSQL started by Testcontainers, and a JaCoCo
     report per tier.
   - Trivy over the resolved dependencies, and Trivy over `infra/lightsail` for misconfiguration.

   Test and coverage reports are uploaded whether the job passes or fails. This job holds no
   credential.
2. **publish**: builds the image and scans it with Trivy, then pushes it to GHCR as
   `ghcr.io/thientrinhcoder/rikkaus-wealth-api:<commit SHA>` with the job's own `GITHUB_TOKEN`.
   - The scan runs before the push, so a vulnerable image never reaches the registry. A fixable
     HIGH or CRITICAL finding fails the job.
   - A commit whose image already exists reuses it rather than rebuilding it.
3. **deploy**: SSHes to the VPS and copies this commit's `compose.yaml`, `Caddyfile` and
   `deploy-remote.sh` there. Then it:
   - has the VPS pull the image **by digest**, using the run's token, which it logs out of
     straight after;
   - recreates the API container;
   - calls `/actuator/health` and `/api/v1/meta` on the public URL.

   A deployment that does not answer is a red build.

A pull request cannot deploy:
- `publish` runs only for a push to `main` or a manual run on `main`.
- `deploy` needs `publish`.
- Only `deploy` is given the SSH key.

The two deploy jobs may run together, so they take turns on the VPS itself. `deploy-remote.sh`
holds a lock while it installs the staged configuration and runs Compose. Each workflow keeps its
own concurrency group, because one group shared across both workflows would let one workflow's
pending run cancel the other's.

> **Development deploys from `main`.** The architecture's branch policy names `develop`, but that
> branch was never created and this repository integrates on `main`, so the Product Owner chose
> `main` as the integration branch.

## What is checked for security, and what is not

| Concern | Where | Runs on a pull request |
|---|---|---|
| Committed secrets and keys | Gitleaks in `verify`, full history | yes |
| Provider tokens at push time | GitHub secret scanning with push protection | n/a — blocks the push itself |
| Dependency vulnerabilities | Trivy filesystem scan in `verify` | yes |
| Managed versions pinned below a fix | BOM property overrides in `services/api/pom.xml` | n/a — see the comment there |
| Container and OS vulnerabilities | Trivy image scan in `publish`, before the push | no — nothing is built on a PR |
| Security defects in our own code | CodeQL **default setup**, not this workflow | yes |
| Infrastructure misconfiguration | Trivy config scan in `verify` | yes |
| Vulnerable dependencies over time | Dependabot | n/a — opens pull requests |

Two limits are worth stating rather than assuming.

**GitHub's secret scanning is narrower than its name suggests.** Push protection blocks recognised
provider tokens — an AWS key, a GitHub PAT — but `secret_scanning_non_provider_patterns` is
disabled on this repository, so a high-entropy string with no vendor prefix is not matched. This
project's most dangerous secret is exactly that shape: `RIKKAUS_JWT_SECRET` is 96 random hex characters, and
whoever holds it can mint a valid access token for any user. That is the gap
[`.gitleaks.toml`](../.gitleaks.toml) exists to close, and its rules were checked against planted
canaries in both the shapes that secret travels in — an environment assignment and the JSON
`name`/`value` pair a container definition uses — as well as against the repository's real history.

**Static analysis belongs to GitHub, not to this workflow.** CodeQL default setup is configured on
this repository and analyses `java-kotlin`, `javascript-typescript` and `python`. An advanced CodeQL
job was written into `backend.yml` first and failed on the first pull request — the two configurations
cannot coexist — so it was removed. Default setup covers more languages and needs no workflow code;
what it gives up is the `extended` query suite, which is a setting on default setup rather than a
property of the analysis:

```bash
gh api -X PATCH repos/thientrinhcoder/RIKKAUS_WEALTH_OS/code-scanning/default-setup \
  -f query_suite=extended
```

Because those checks live in a workflow GitHub owns, `publish` cannot list them under `needs:`.
Requiring static analysis before a merge is a branch-protection rule on `main` — which is the right
place for it regardless, since `publish` runs after the merge and gating it was never the control
that mattered.

**The infrastructure gate fails on any severity, unlike the vulnerability gates.** A LOW or MEDIUM
CVE is often unfixable and arrives in numbers nobody can act on, so gating on it produces a check
that gets switched off. A misconfiguration is the opposite: finite, deterministic, and every one is
a choice somebody made in a file here. The existing findings are triaged to zero, which is what
makes the stricter setting affordable.

A new infrastructure finding has two honest resolutions: change the infrastructure, or add an
`infra/lightsail/.trivyignore.yaml` entry stating what the check wants, why this environment does
not do it, what would change the answer, and an expiry. The Lightsail stack has no findings, so the
file does not exist yet. An entry with no statement should fail review.

### If the secret scan fails

Treat the credential as compromised the moment it is pushed, because the repository is public.
Rotate first, clean history second; a force-push does not un-publish anything that was already
fetched or indexed. The runtime secrets live only in `/opt/rikkaus/.env` on the VPS, so rotating them
happens there:

- `RIKKAUS_JWT_SECRET`: replace the value with `openssl rand -hex 48` and recreate the API container
  (see *Changing runtime configuration*). Every issued token stops working.
- Database password: run `ALTER USER rikkaus PASSWORD '<new>'` through
  `docker compose ... exec postgres psql -U rikkaus`, put the same value in `.env`, then recreate
  the API container.
- The deploy key: generate a new pair and add the new public key to `~/.ssh/authorized_keys` on
  the VPS. Delete the old line, then replace the `DEV_SSH_PRIVATE_KEY` secret.

If a finding is a documented example rather than a credential, add a narrow exemption to
`.gitleaks.toml`. The existing ones match on the declaring line rather than the value, so a real
secret in the same file is still caught; keep new ones that tight.

## How a request reaches the API

```
browser ──HTTPS──> edge Caddy :443 (/opt/edge) ─┬─ beta.rikkaus.capital ──HTTP──> rikkaus-caddy:80 ─┬─ /api/*, /actuator/* ──> api:8080 ──> postgres:5432
                                                │                                                  └─ everything else ──> /srv/web/current (the web build)
                                                └─ kinetiq.rikkaus.capital ──> the Kinetiq beta (its own repo and Compose project)
```

- **The edge Caddy** is the only container that publishes 80 and 443. It terminates TLS with Let's
  Encrypt certificates it obtains and renews itself, for every hostname on the instance, and forwards
  each over the external Docker network `edge`. `beta.rikkaus.capital` is the `site_hostname`
  variable, and its DNS A record points at the static IP. Caddy proves control of the name over port
  80, so the record has to resolve before the first deploy.
- **The edge belongs to this repository** (`infra/edge`), because Rikkaus owns the instance. Every
  Rikkaus deploy installs its files at `/opt/edge`, creates the `edge` network if it is missing, and
  hands it the Rikkaus site block through `/opt/edge/edge-site.sh rikkaus <file>`. Another
  application on the VPS does the same with its own name. `edge-site.sh` validates the whole
  configuration and puts the previous block back if the new one is rejected, so one application's
  bad block cannot take another's site down.
- **The Rikkaus Caddy** no longer publishes a port. It listens on plain HTTP `:80` (compose.yaml sets
  `SITE_HOST=:80` for it), answers on the `edge` network as `rikkaus-caddy`, and still serves the web
  build and routes the API exactly as before, so the Caddyfile and its CI route check are unchanged.
  It trusts private addresses as proxies, so the API still sees the client's address and `https`.
- **API and PostgreSQL** publish no port. They are reachable only on the Compose network.
- **Firewall.** The Lightsail firewall admits 22, 80, 443/tcp and 443/udp and nothing else.
- **Same origin.** The web build is served from the same origin, so the `SameSite=Strict` refresh
  cookie works. compose.yaml sets `API_ALLOWED_ORIGINS` to that origin and
  `GOOGLE_OAUTH_REDIRECT_URIS` to its `/auth/callback` and the admin portal's `/admin/auth/callback`.

## First-time setup

You need an AWS account, `tofu`, `gh` authenticated against this repository, and an SSH client.
Lightsail can be created either way below; both end in the same OpenTofu state.

### 1. Make the deploy key

```bash
ssh-keygen -t ed25519 -N '' -C rikkaus-dev-deploy -f ~/.ssh/rikkaus-dev-deploy
```

The public half goes onto the VPS. The private half becomes a GitHub secret in step 5 and is
otherwise kept only by you.

### 2a. Create the VPS with OpenTofu

```bash
cd infra/lightsail
cp development.tfvars.example development.tfvars   # paste ~/.ssh/rikkaus-dev-deploy.pub into it
tofu init
tofu plan -var-file=development.tfvars
tofu apply -var-file=development.tfvars
```

The plan creates four resources: the instance with daily snapshots, the static IP, its
attachment, and the firewall.

### 2b. Or create it in the Lightsail console, then import it

1. **Create instance**, then set:
   - Location `Singapore, Zone A`.
   - Platform **Linux/Unix**, blueprint **OS Only → Ubuntu 24.04 LTS**.
   - **Launch script**: the contents of `infra/lightsail/bootstrap.sh`, with both
     `${deploy_ssh_public_key}` placeholders replaced by the line in
     `~/.ssh/rikkaus-dev-deploy.pub`.
   - Plan **4 GB RAM, 2 vCPUs, 80 GB SSD** (about 24 USD), name `rikkaus-development`.
   - **Automatic snapshots** enabled, at 01:00 Vietnam time (18:00 UTC).
2. **Networking → Create static IP**, name `rikkaus-development-ip`, and attach it to the instance.
3. On the instance's **Networking** tab, set the IPv4 firewall to exactly SSH (TCP 22), HTTP
   (TCP 80), HTTPS (TCP 443) and Custom UDP 443.
4. Import:

   ```bash
   cd infra/lightsail
   cp development.tfvars.example development.tfvars   # paste ~/.ssh/rikkaus-dev-deploy.pub into it
   tofu init
   tofu import -var-file=development.tfvars aws_lightsail_instance.main rikkaus-development
   tofu import -var-file=development.tfvars aws_lightsail_static_ip.main rikkaus-development-ip
   tofu import -var-file=development.tfvars aws_lightsail_static_ip_attachment.main rikkaus-development-ip
   tofu plan -var-file=development.tfvars
   tofu apply -var-file=development.tfvars
   ```

   The provider cannot import the firewall, so the plan shows
   `aws_lightsail_instance_public_ports.main` as *created*. Applying it rewrites the same four rules.
   Expect only that and in-place tag updates. A *must be replaced* on the instance means its name,
   zone, blueprint or plan differs from the variables; fix the variables, never the instance.

### 3. Point the hostname at the VPS

At the DNS provider for `rikkaus.capital`, create the record OpenTofu prints:

```bash
cd infra/lightsail && tofu output -raw dns_record
# beta.rikkaus.capital. 300 IN A 13.250.41.7
```

That means type **A**, name **beta**, value the static IP, TTL 300 seconds.
- **No AAAA record:** the static IP is IPv4 only, and an AAAA record pointing elsewhere would send
  IPv6 browsers, and Let's Encrypt, to the wrong place.
- **Proxied providers:** if the provider offers a proxy (Cloudflare's orange cloud), leave it **off**
  (DNS only), so Caddy can complete its certificate challenge and SSH reaches the VPS.

Wait until the name resolves before going on:

```bash
dig +short beta.rikkaus.capital A    # must print the static IP
```

### 4. Wait for the first boot

The launch script installs Docker and generates the secrets, which takes two to three minutes
after the instance reports *Running*:

```bash
HOST="$(cd infra/lightsail && tofu output -raw site_host)"
ssh -i ~/.ssh/rikkaus-dev-deploy "ubuntu@${HOST}" 'cloud-init status --wait && docker --version && test -f /opt/rikkaus/.env && echo ready'
```

The first connection asks you to trust the host key. Compare it with the fingerprint printed by the
same command in the console's browser SSH:

```bash
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

### 5. Hand the VPS to GitHub

```bash
cd infra/lightsail
HOST="$(tofu output -raw site_host)"
gh variable set DEV_HOST --body "${HOST}"
gh variable set DEV_SSH_KNOWN_HOSTS --body "$(ssh-keygen -F "${HOST}" -f ~/.ssh/known_hosts | grep -v '^#')"
gh api -X PUT "repos/thientrinhcoder/RIKKAUS_WEALTH_OS/environments/development" \
  --input - <<'EOF'
{ "deployment_branch_policy": { "protected_branches": false, "custom_branch_policies": true } }
EOF
gh api -X POST "repos/thientrinhcoder/RIKKAUS_WEALTH_OS/environments/development/deployment-branch-policies" \
  -f name=main -f type=branch
gh secret set DEV_SSH_PRIVATE_KEY --env development < ~/.ssh/rikkaus-dev-deploy
```

- **The known-hosts value** is taken from your own `known_hosts`, which step 4 filled after you
  checked the fingerprint, so the pipeline pins the key you verified. It is recorded under the
  hostname, which is why step 3 comes first.
- **The deploy key is root on the VPS.** `ubuntu` has passwordless sudo and the docker group, so
  whoever holds the key holds the database and `RIKKAUS_JWT_SECRET`. That is why it is an
  *environment* secret, readable only by jobs that declare `environment: development` on `main`,
  rather than a repository secret that any workflow on any branch could print. The two `gh api`
  calls restrict that environment to `main`.

Until both variables exist, `deploy` skips itself and the rest of the pipeline still runs. If the
variables exist but the secret does not, the first deploy step fails with a message naming it.

### 6. Deploy and verify

```bash
gh workflow run Backend --ref main
gh run watch
curl -s "https://${HOST}/actuator/health" | jq
curl -s "https://${HOST}/api/v1/meta" | jq
```

Expected:

```json
{ "groups": ["liveness", "readiness"], "status": "UP" }
{ "application": "rikkaus-wealth-api", "apiVersion": "v1",
  "buildVersion": "0.0.1-SNAPSHOT", "serverTime": "2026-12-01T14:18:09.418Z" }
```

The first request after a fresh instance can take a few seconds longer while Caddy obtains its
certificate. Then deploy the web build the same way; see
[frontend-deployment.md](frontend-deployment.md).

## Changing runtime configuration

The parts of the container's environment that follow from the hostname are set in compose.yaml and
ship with a deploy:
- the allowed origin;
- the Google redirect URI;
- the JVM flags.

Secrets and Google credentials are in `/opt/rikkaus/.env` on the VPS. To change one, SSH in, edit
the file, and recreate the API container:

```bash
ssh -i ~/.ssh/rikkaus-dev-deploy "ubuntu@${HOST}"
cd /opt/rikkaus
nano .env    # e.g. uncomment GOOGLE_OAUTH_CLIENT_ID and set it
docker compose --env-file .env --env-file site.env --env-file api-image.env up --detach api
```

Compose notices the changed file and recreates only the API. To make the three `--env-file`
flags shorter, add `alias dc='docker compose --env-file .env --env-file site.env --env-file api-image.env'`
to `~/.bashrc` on the VPS.

### The first Admin of an environment

Sign-in is invitation-only, so a new environment needs one Admin to send the first invitations. The API
promotes to `ADMIN` any address listed in `RIKKAUS_BOOTSTRAP_ADMIN_EMAILS` (comma-separated,
case-insensitive) the first time it signs in with a **verified** Google email, and writes a
`BOOTSTRAP_PROMOTION` audit row. It only ever promotes: taking an address off the list does not demote
it; demote from the admin portal instead. An empty or absent value promotes nobody.

| Environment | Where the list comes from |
|---|---|
| Local (`local` profile) | The environment variable only; no address is committed, so a fresh local database has no Admin until you start the API with it, for example `RIKKAUS_BOOTSTRAP_ADMIN_EMAILS=you@example.com`. |
| Development (Lightsail) | `RIKKAUS_BOOTSTRAP_ADMIN_EMAILS` in `/opt/rikkaus/.env`. A new instance writes it at first boot from the OpenTofu variable `bootstrap_admin_emails` in the git-ignored `development.tfvars`; an existing instance ignores that variable, because the launch script never runs again. |
| Tests | `application-test.yml` lists two fake `example.com` addresses. |

On the running Development instance, add the line and recreate the API:

```bash
ssh -i ~/.ssh/rikkaus-dev-deploy "ubuntu@${HOST}"
cd /opt/rikkaus
nano .env    # RIKKAUS_BOOTSTRAP_ADMIN_EMAILS=admin@example.com
docker compose --env-file .env --env-file site.env --env-file api-image.env up --detach api
```

Then sign in once through the member app with that Google account, and open the admin portal.

### The admin portal's Google redirect URI

The admin gate redeems a Google code for `https://<site_hostname>/admin/auth/callback`, which compose.yaml
already adds to `GOOGLE_OAUTH_REDIRECT_URIS`. Google refuses a redirect URI it does not know, so register
it once in Google Cloud Console: **APIs & Services → Credentials →** the web OAuth client **→ Authorized
redirect URIs → Add URI**, enter `https://beta.rikkaus.capital/admin/auth/callback`, and save. For local
development add `http://localhost:8081/admin/auth/callback` to the same list. The change can take a few
minutes to reach Google's servers.

Changing the plan size (`bundle_id`) is a `tofu apply` that **replaces the instance**, and its
database with it. Move by snapshot instead:
1. Create a new instance from the latest snapshot with the larger plan.
2. Move the static IP to it.
3. Import it in place of the old one.

## Routine operations

**Read the logs.**

```bash
cd /opt/rikkaus && dc logs --follow api      # or caddy, postgres
```

**Roll back the API image only.** The previous images are still on the VPS, so pin one and
recreate the container. `docker images --digests` lists them:

```bash
cd /opt/rikkaus
printf 'API_IMAGE=%s\n' 'ghcr.io/thientrinhcoder/rikkaus-wealth-api@sha256:<previous digest>' > api-image.env
dc up --detach api
```

**Roll back the web build only.** Point the link at an earlier release; Caddy follows it on the next
request:

```bash
cd /opt/rikkaus/web && ln -sfn releases/<sha> current.next && mv -Tf current.next current
```

**Roll back everything to an earlier commit.** Run `gh run rerun <run-id>` on that commit's run.
This also reinstalls that commit's Caddyfile and compose.yaml, which can drop a rewrite that a
newer web build needs, so prefer the two commands above. GitHub keeps re-runs available for about
30 days.

**Do not re-run a deploy from before the shared edge.** A commit older than `infra/edge` stages a
compose.yaml in which this project's Caddy publishes 80 and 443. The edge holds them now, so that
Caddy fails to start, and the edge keeps proxying to a `rikkaus-caddy` that no longer exists: the site
answers 502. To go back to the old layout on purpose, release the ports first, then deploy the old
commit:

```bash
cd /opt/edge && docker compose down     # the Kinetiq site goes down with it
gh run rerun <run-id of the pre-edge commit>
```

**Back up.** Lightsail snapshots the whole disk daily and keeps the last seven. To restore one:
1. Create an instance from it.
2. Move the static IP to that instance.

For a copy you can take elsewhere:

```bash
cd /opt/rikkaus && dc exec -T postgres pg_dump -U rikkaus -Fc rikkaus > rikkaus-$(date +%Y%m%d).dump
```

**Patch the host.** Ubuntu's unattended upgrades install security updates on their own, Docker
included. Reboot when `/var/run/reboot-required` exists:

```bash
sudo reboot
```

Docker and every container start again on their own.

**Stop paying.** Lightsail bills a stopped instance the same as a running one, so the only way to
stop paying is to delete it. **Deleting an instance deletes its automatic snapshots too**, so take
a manual one first:

```bash
aws lightsail create-instance-snapshot --region ap-southeast-1 \
  --instance-name rikkaus-development --instance-snapshot-name rikkaus-development-final
aws lightsail get-instance-snapshot --region ap-southeast-1 \
  --instance-snapshot-name rikkaus-development-final --query 'instanceSnapshot.state'   # wait for "available"
tofu destroy -var-file=development.tfvars
```

A retained snapshot costs about 0.05 USD per GB a month. `destroy` also releases the static IP. An
instance restored later gets a new address, which means:
- a new hostname;
- a new Google redirect URI;
- a new host key, so steps 3 to 5 of first-time setup have to be repeated.

## Log format and what is never logged

The API container sets no Spring profile, so it writes **one JSON object per line** to stdout
(Logstash layout, chosen in `services/api/src/main/resources/logback-spring.xml`), and Docker keeps
that output on the VPS, three 10 MB files per container. The `local` profile keeps the readable
one-line pattern.

Every request produces exactly one `INFO` line, `request completed`, with these members:

| Member | Example | Notes |
|---|---|---|
| `correlationId` | `8f14e45f-ea8b-4c2d-9a3e-5b7c1d0f2a96` | Same value as the `X-Correlation-Id` header and the `correlationId` of an error body |
| `userId` | `0f2c8d14-6b3a-4c7e-9f51-8ad2e6b40c93` | The UUID only, and only when an access token was verified |
| `httpMethod`, `httpStatus`, `durationMs` | `POST`, `201`, `18` | |
| `httpRoute` | `/api/v1/assets/{assetId}` | The route **template**; `unmatched` when the request never reached a handler (a 401 from the security chain, an unknown path) |

`/actuator/health` probes are logged at `DEBUG`, so health checks do not flood the log. Any line
logged while a request is served also carries `correlationId` and `userId`. An exception appears as a
`stack_trace` member holding class names and stack frames only.

Never written to the log, by any profile:

- request or response bodies, query strings, raw request paths, and any header value — `Authorization`
  and `Cookie` included;
- access tokens, refresh tokens, Google tokens or codes, and the generated fallback password (the
  auto-configuration that printed one is excluded);
- email addresses or display names;
- amounts, and the names or notes of assets, liabilities, goals, cash-flow entries, or feedback text;
- the message of any exception — a parse error quotes the body and a constraint violation quotes the
  row, so only the class name and frames are printed, and the PostgreSQL driver runs with
  `logServerErrorDetail=false` so a row never reaches an exception message in the first place.

As a safety net, every message and string member is scanned and JWT-, Google-token-, `Bearer`- and
email-shaped substrings are replaced with `[redacted]`. That net catches only what has a shape;
amounts and record names are kept out at the source. Anyone adding a log statement must log
identifiers and counts, never a request, an entity or a field the user typed. The rules live in
`shared/observability` (`RequestLogFields`, `LogRedaction`), and the procedure that proved them —
grepping the whole process output for planted tokens, an email, `4.200.000.000` and
`Căn hộ Thảo Điền` — is
[`manual-test-guide-feedback-observability.md`](manual-test-guide-feedback-observability.md).

Find a request by its correlation identifier, on the VPS:

```bash
cd /opt/rikkaus
docker compose --env-file .env --env-file site.env --env-file api-image.env logs --no-log-prefix api \
  | grep '"correlationId":"8f14e45f-ea8b-4c2d-9a3e-5b7c1d0f2a96"' | jq
```

Lines the JVM itself writes to stderr before Logback starts, or outside it, are plain text, not JSON.

## When something is wrong

**`deploy` is skipped.** `DEV_HOST` or `DEV_SSH_KNOWN_HOSTS` is not set, or the run is not on `main`.

**`Host key verification failed`.** The instance was recreated, so it has a new host key. Repeat
steps 4 and 5 for `DEV_SSH_KNOWN_HOSTS`.

**`Permission denied (publickey)`.** `DEV_SSH_PRIVATE_KEY` does not match a line in
`/home/ubuntu/.ssh/authorized_keys`. The launch script adds the key only at first boot.

**The health check times out.** Read `dc logs api`. The usual causes:
- the application failing to start, with the reason in the first thirty lines;
- PostgreSQL not yet healthy after a reboot.

**`denied` or `unauthorized` pulling from ghcr.io.** The package is not linked to this repository,
or the job lacks `packages: read`. The first push from the workflow links it; a package created any
other way needs **Package settings → Manage Actions access** to grant this repository read access.

**The browser shows a certificate error.** The edge has not obtained a certificate yet. Read
`cd /opt/edge && docker compose logs caddy`: port 80 must be reachable for the ACME challenge, and
Let's Encrypt limits how many certificates a registered domain can receive per week. The edge keeps
its certificates in its `caddy-data` volume, so this matters only for a new instance and for the
first deploy that introduced the edge, which issues `beta.rikkaus.capital` once more.

**The site answers 502.** The edge cannot reach `rikkaus-caddy`: check `dc ps` shows Caddy running
and `docker network inspect edge` lists it. `ls /opt/edge/caddy/sites` shows which hostnames the
edge serves.

**Flyway fails to validate.** A migration was edited after it had been applied. Checksums are
compared on every start-up and `clean-disabled` is true, so the fix is a new migration, never an
edit to an applied one.

## Capacity

The default plan is `medium_3_0`: 4 GB RAM, 2 vCPUs, 80 GB SSD and 4 TB of transfer a month.

- **Memory.** compose.yaml caps Caddy at 128 MiB, the API at 1.5 GiB (1 GiB of heap) and
  PostgreSQL at 768 MiB, about 2.4 GB together. At 1 GB settings the three were measured at about
  370 MiB after start-up and 900 requests, so these caps are headroom for the beta, not current use.
- **What is left.** Roughly 1.5 GB stays free for the operating system, Docker and a second small
  app, plus the 2 GiB swap file for spikes.
- **CPU is burstable.** Lightsail's general-purpose plans earn CPU credits while idle and spend
  them under load. A beta's bursty traffic suits that. Sustained high CPU, such as a batch job
  running for hours, gets throttled to the plan's baseline. Lightsail's console graphs the
  remaining burst capacity.
- **Moving to a larger plan.** `large_3_0` (8 GB, about 44 USD) is the next step up. Move by
  snapshot as described under *Changing runtime configuration*, then raise the memory limits in
  compose.yaml.

## Known limitations

These are accepted for this environment, not oversights.

- **The admin gate does not require Google's `auth_time`.** The Google OAuth app is still in Testing,
  and Google sends `auth_time` only to a published, verified app with "Session age claims" enabled.
  compose.yaml therefore sets `RIKKAUS_ADMIN_REQUIRE_GOOGLE_AUTH_TIME=false`, and the gate judges
  freshness by the ID token's `iat`: the code was redeemed within five minutes, but nothing proves Google
  asked for the password again beyond `prompt=login`. Remove the variable once the app is verified and
  the setting is on.
- **The hostname lives in two places.** `site_hostname` in OpenTofu (the outputs and this runbook)
  and the repository variable `DEV_HOST` (everything the deploys build). Moving to another name
  takes:
  1. an A record for it pointing at the static IP;
  2. both values changed;
  3. a deploy of each workflow, after which Caddy issues the new certificate;
  4. the new Google redirect URI registered.
- **One instance, no redundancy.** A deploy recreates the API container, so the API is unavailable
  for the ten to twenty seconds the JVM takes to start. A failed instance is restored from the
  previous night's snapshot.
- **Backups stay in AWS.** Daily snapshots live in the same account and region. That is enough for
  Development, which holds no real user data. Production's encrypted off-host backup rule is
  unaffected.
- **SSH is open to the internet.** GitHub-hosted runners have no fixed address. The VPS accepts keys
  only. The deploy key is root-equivalent and has no forwarding rights, and it is an environment
  secret limited to `main`; see step 5 of first-time setup.
- **No metrics or alarms.** Logs stay on the VPS, rotated at 30 MB per container. Lightsail's own
  console shows CPU, network and status checks.
- **The image registry is GHCR, not ECR.** The architecture names ECR. GHCR needs no AWS
  credential in CI and no registry token on the VPS, which is why Development uses it.
- **No coverage floor.** JaCoCo reports both tiers and fails on neither. A threshold nobody agreed
  to gets satisfied by deleting assertions; agreeing one is a separate decision.
- **Dependabot security updates are disabled at the repository level.** `.github/dependabot.yml`
  opens scheduled version-bump pull requests, but an out-of-cycle security advisory raises nothing
  until the toggle in Settings → Code security is switched on. That setting is the repository
  owner's to change.
