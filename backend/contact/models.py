from django.db import models


class ContactMessage(models.Model):
    SUBJECT_CHOICES = [
        ('order_issue',       'Order Issue'),
        ('product_question',  'Product Question'),
        ('ingredient_query',  'Ingredient Query'),
        ('wholesale',         'Wholesale Enquiry'),
        ('general',           'General'),
    ]
    name       = models.CharField(max_length=100)
    email      = models.EmailField()
    subject    = models.CharField(
        max_length=30, choices=SUBJECT_CHOICES, default='general'
    )
    message    = models.TextField(max_length=2000)
    is_read    = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} — {self.get_subject_display()}"
