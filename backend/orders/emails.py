from django.core.mail import send_mail
from django.template.loader import render_to_string


def send_order_confirmation(order):
    """Send order confirmation email. Never raises — email failures must not block checkout."""
    try:
        subject = f"Your Naturals by Earth order #{order.id} is confirmed"
        html = render_to_string('emails/order_confirmation.html', {'order': order})
        plain = (
            f"Thank you for your order!\n\n"
            f"Order #{order.id}\n"
            f"Total: ${order.total_price}\n\n"
            f"We'll notify you when it ships."
        )
        send_mail(
            subject,
            plain,
            from_email=None,
            recipient_list=[order.user.email],
            html_message=html,
            fail_silently=True,
        )
    except Exception:
        pass
