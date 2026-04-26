import csv
from django.contrib import admin
from django.http import HttpResponse
from django.utils.html import format_html
from config.admin_site import lumiere_admin
from .models import Order, OrderItem, Coupon


class OrderItemInline(admin.TabularInline):
    model           = OrderItem
    extra           = 0
    readonly_fields = ['product_name','unit_price','quantity','subtotal']
    can_delete      = False


def make_action(new_status, label):
    def action(modeladmin, request, queryset):
        queryset.update(status=new_status)
    action.short_description = label
    action.__name__ = f'mark_{new_status}'
    return action


def export_orders_csv(modeladmin, request, queryset):
    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = 'attachment; filename="orders.csv"'
    writer = csv.writer(response)
    writer.writerow(['Order ID', 'Customer', 'Status', 'Total', 'Date'])
    for order in queryset.select_related('user'):
        writer.writerow([
            order.id,
            order.user.email if order.user else '',
            order.status,
            order.total_price,
            order.created_at.strftime('%Y-%m-%d %H:%M'),
        ])
    return response
export_orders_csv.short_description = 'Export selected to CSV'


class OrderAdmin(admin.ModelAdmin):
    inlines         = [OrderItemInline]
    list_display    = ['id','customer_email','status_badge','total_price','created_at']
    list_filter     = ['status','created_at']
    search_fields   = ['user__email','id']
    readonly_fields = ['total_price','created_at']
    list_per_page   = 25
    date_hierarchy  = 'created_at'
    actions         = [
        export_orders_csv,
        make_action('paid',      'Mark as Paid'),
        make_action('shipped',   'Mark as Shipped'),
        make_action('delivered', 'Mark as Delivered'),
        make_action('cancelled', 'Mark as Cancelled'),
    ]

    def customer_email(self, obj):
        return obj.user.email if obj.user else '—'

    def status_badge(self, obj):
        colors = {
            'pending':    '#888',
            'paid':       '#2196f3',
            'processing': '#ff9800',
            'shipped':    '#9c27b0',
            'delivered':  '#4caf50',
            'cancelled':  '#f44336',
        }
        color = colors.get(obj.status, '#888')
        return format_html(
            '<span style="background:{};color:#fff;padding:3px 10px;'
            'border-radius:99px;font-size:11px;font-weight:600">{}</span>',
            color, obj.get_status_display()
        )
    status_badge.short_description = 'Status'


class CouponAdmin(admin.ModelAdmin):
    list_display  = ['code', 'discount_type', 'discount_value', 'uses_count', 'is_active', 'expires_at']
    list_filter   = ['discount_type', 'is_active']
    search_fields = ['code']


lumiere_admin.register(Order, OrderAdmin)
lumiere_admin.register(Coupon, CouponAdmin)
