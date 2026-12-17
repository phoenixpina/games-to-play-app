variable "aws_region" {
  description = "AWS region where the application will be deployed."
  type        = string
  default     = "us-west-2"
}

variable "instance_type" {
  description = "EC2 instance size for the application."
  type        = string
  default     = "t3.micro"
}
