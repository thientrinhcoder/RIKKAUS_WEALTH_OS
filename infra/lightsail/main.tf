# The Development environment is one Lightsail instance with a static IP. Everything that runs on it
# — Caddy, the API and PostgreSQL — is described by compose.yaml and the Caddyfile beside this file,
# which the deploy jobs copy onto the instance; nothing here knows about the application.

locals {
  name = "rikkaus-${var.environment}"
}

resource "aws_lightsail_instance" "main" {
  name              = local.name
  availability_zone = var.availability_zone
  blueprint_id      = var.blueprint_id
  bundle_id         = var.bundle_id

  # Runs once, at first boot: Docker, swap, the deploy key and the secrets file. See bootstrap.sh.
  user_data = templatefile("${path.module}/bootstrap.sh", {
    deploy_ssh_public_key  = trimspace(var.deploy_ssh_public_key)
    bootstrap_admin_emails = trimspace(var.bootstrap_admin_emails)
  })

  add_on {
    type          = "AutoSnapshot"
    snapshot_time = var.snapshot_time_utc
    status        = "Enabled"
  }

  lifecycle {
    # A changed launch script would replace the instance, and its database with it, for a script
    # that never runs again anyway. An instance created in the console and imported carries the
    # console's copy, which need not match this one byte for byte.
    ignore_changes = [user_data]
  }
}

# The address the site hostname's DNS A record points at, so it must survive a stop and start.
resource "aws_lightsail_static_ip" "main" {
  name = "${local.name}-ip"
}

resource "aws_lightsail_static_ip_attachment" "main" {
  static_ip_name = aws_lightsail_static_ip.main.name
  instance_name  = aws_lightsail_instance.main.name
}

# The whole firewall. PostgreSQL and the API port are deliberately absent: both are reachable only
# on the Compose network. SSH is open to the internet because GitHub-hosted runners have no fixed
# address; the instance accepts keys only, never a password.
#
# The address ranges are spelled out although they are Lightsail's defaults: left unset, the
# provider reads them back as values it did not plan and wants to replace the whole rule set on
# every plan. IPv6 is open because the instance is dual-stack; no AAAA record points at it today.
resource "aws_lightsail_instance_public_ports" "main" {
  instance_name = aws_lightsail_instance.main.name

  port_info {
    protocol   = "tcp"
    from_port  = 22
    to_port    = 22
    cidrs      = ["0.0.0.0/0"]
    ipv6_cidrs = ["::/0"]
  }

  port_info {
    protocol   = "tcp"
    from_port  = 80
    to_port    = 80
    cidrs      = ["0.0.0.0/0"]
    ipv6_cidrs = ["::/0"]
  }

  port_info {
    protocol   = "tcp"
    from_port  = 443
    to_port    = 443
    cidrs      = ["0.0.0.0/0"]
    ipv6_cidrs = ["::/0"]
  }

  # HTTP/3. Caddy offers it; a browser falls back to TCP when it is blocked.
  port_info {
    protocol   = "udp"
    from_port  = 443
    to_port    = 443
    cidrs      = ["0.0.0.0/0"]
    ipv6_cidrs = ["::/0"]
  }
}
