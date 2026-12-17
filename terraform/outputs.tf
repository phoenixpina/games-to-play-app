output "instance_public_ip" {
  description = "Public IP address of the Games to Play EC2 instance."
  value       = aws_instance.games_to_play.public_ip
}

output "application_url" {
  description = "URL for the deployed application."
  value       = "http://${aws_instance.games_to_play.public_ip}"
}
