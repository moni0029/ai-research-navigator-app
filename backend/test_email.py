from app.services.email_service import send_password_reset_email

send_password_reset_email(
    "monisingh2181@gmail.com",
    "http://localhost:5173/reset-password?token=test"
)

print("Email sent successfully!")