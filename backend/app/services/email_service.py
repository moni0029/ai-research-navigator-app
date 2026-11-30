import os
import smtplib
from email.message import EmailMessage
from dotenv import load_dotenv
from pathlib import Path


# Load backend environment variables
BACKEND_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BACKEND_DIR / ".env")


SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_EMAIL = os.getenv("SMTP_EMAIL")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")


def send_password_reset_email(
    recipient_email: str,
    reset_link: str
):
    if not SMTP_EMAIL or not SMTP_PASSWORD:
        raise RuntimeError(
            "Gmail SMTP credentials are missing from backend/.env"
        )

    message = EmailMessage()

    message["Subject"] = "Reset Your AI Research Navigator Password"
    message["From"] = f"AI Research Navigator <{SMTP_EMAIL}>"
    message["To"] = recipient_email

    message.set_content(
        f"""
Hello,

We received a request to reset your AI Research Navigator password.

Click the link below to create a new password:

{reset_link}

This link expires in 15 minutes.

If you did not request this password reset, please ignore this email.

Regards,
AI Research Navigator Team
"""
    )

    with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
        server.starttls()
        server.login(SMTP_EMAIL, SMTP_PASSWORD)
        server.send_message(message)