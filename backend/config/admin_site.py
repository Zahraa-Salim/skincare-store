from django.contrib.admin import AdminSite
from django.db.models import Sum, Count
from django.db.models.functions import TruncDay
from django.utils import timezone
from datetime import timedelta


class LumiereAdminSite(AdminSite):
    site_header = 'Naturals by Earth — Admin'
    site_title  = 'Naturals Admin'
    index_title = 'Dashboard'

    def index(self, request, extra_context=None):
        from orders.models import Order
        from products.models import Product
        from contact.models import ContactMessage

        now      = timezone.now()
        week_ago = now - timedelta(days=7)

        total_revenue = (
            Order.objects.filter(status='paid')
            .aggregate(v=Sum('total_price'))['v'] or 0
        )

        orders_this_week = Order.objects.filter(created_at__gte=week_ago).count()

        low_stock = (
            Product.objects.filter(stock__lt=10, is_available=True)
            .order_by('stock')[:10]
        )

        top_products = (
            Product.objects.annotate(order_count=Count('orderitem'))
            .order_by('-order_count')[:5]
        )

        unread_messages = ContactMessage.objects.filter(is_read=False).count()

        chart_qs = (
            Order.objects.filter(created_at__gte=now - timedelta(days=14))
            .annotate(day=TruncDay('created_at'))
            .values('day')
            .annotate(revenue=Sum('total_price'))
            .order_by('day')
        )
        chart_data = [
            {'day': str(r['day'].date()), 'revenue': float(r['revenue'] or 0)}
            for r in chart_qs
        ]

        extra_context = extra_context or {}
        extra_context.update({
            'total_revenue':      total_revenue,
            'orders_this_week':   orders_this_week,
            'low_stock_products': low_stock,
            'top_products':       top_products,
            'unread_messages':    unread_messages,
            'chart_data':         chart_data,
        })
        return super().index(request, extra_context)


lumiere_admin = LumiereAdminSite(name='lumiere_admin')
