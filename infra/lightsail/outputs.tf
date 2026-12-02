output "static_ip" {
  description = "Public IPv4 address of the instance. The site hostname's DNS A record points here."
  value       = aws_lightsail_static_ip.main.ip_address
}

output "dns_record" {
  description = "The record to create at the DNS provider before the first deploy."
  value       = "${var.site_hostname}. 300 IN A ${aws_lightsail_static_ip.main.ip_address}"
}

output "site_host" {
  description = "Hostname QC and the Product Owner open, and Caddy obtains a certificate for. Becomes the repository variable DEV_HOST."
  value       = var.site_hostname
}

output "site_url" {
  description = "The web build, with the API under /api and /actuator on the same origin."
  value       = "https://${var.site_hostname}"
}

output "google_web_redirect_uri" {
  description = "Redirect URI to register on the Google web OAuth client. compose.yaml already allows it on the API."
  value       = "https://${var.site_hostname}/auth/callback"
}
