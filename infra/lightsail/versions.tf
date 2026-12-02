terraform {
  required_version = ">= 1.8.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.66"
    }
  }

  # State is local. The stack is four resources with no secret in any of them, so a lost state is
  # recovered with `tofu import` rather than by rebuilding anything; docs/backend-deployment.md
  # lists the import commands.
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = "rikkaus-wealth-os"
      Environment = var.environment
      ManagedBy   = "opentofu"
    }
  }
}
