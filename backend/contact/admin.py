from django.contrib import admin
from config.admin_site import lumiere_admin
from .models import ContactMessage


def mark_as_read(modeladmin, request, queryset):
    queryset.update(is_read=True)
mark_as_read.short_description = 'Mark selected as read'


class ContactMessageAdmin(admin.ModelAdmin):
    list_display  = ['name','email','subject','is_read','created_at']
    list_filter   = ['is_read','subject']
    search_fields = ['name','email','message']
    readonly_fields = ['name','email','subject','message','created_at']
    actions       = [mark_as_read]


lumiere_admin.register(ContactMessage, ContactMessageAdmin)
