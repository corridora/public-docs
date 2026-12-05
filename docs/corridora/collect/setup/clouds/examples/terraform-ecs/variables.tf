variable "aws_region" {
  type = string
}

variable "task_family" {
  type    = string
  default = "corridora-shop-api"
}

variable "service_name" {
  type    = string
  default = "shop-api-aws"
}

variable "environment" {
  type    = string
  default = "production"
}

variable "release" {
  type = string
}

variable "image" {
  description = "Instrumented image compatible with the existing ECS service."
  type        = string
}

variable "execution_role_arn" {
  description = "Existing role with image-pull and secret-retrieval permissions."
  type        = string
}

variable "task_role_arn" {
  description = "Optional existing role for the application's AWS API access."
  type        = string
  default     = null
}

variable "otlp_headers_secret_arn" {
  description = "ARN only. Secret value must contain X-CORRIDORA-KEY=the-ingest-key."
  type        = string
}

variable "corridora_endpoint" {
  type    = string
  default = "https://ingest.corridora.ai"
}

variable "application_environment" {
  description = "Additional nonsecret app environment. Telemetry settings take precedence."
  type        = map(string)
  default     = {}
}
