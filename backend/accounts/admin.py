from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from config.admin_site import lumiere_admin
from .models import User, Address


class AddressInline(admin.TabularInline):
    model  = Address
    extra  = 0
    fields = ['label','street','city','country','postal_code','is_default']


class UserAdmin(BaseUserAdmin):
    inlines      = [AddressInline]
    list_display = ['email','first_name','last_name','skin_type','is_staff']
    list_filter  = ['skin_type','is_staff','is_active']
    search_fields= ['email','first_name','last_name']
    fieldsets    = BaseUserAdmin.fieldsets + (
        ('Skin Profile', {'fields': ('skin_type','newsletter_opt_in')}),
    )


class AddressAdmin(admin.ModelAdmin):
    list_display  = ['user','label','city','country','is_default']
    list_filter   = ['label','country','is_default']
    search_fields = ['user__email','city']


lumiere_admin.register(User, UserAdmin)
lumiere_admin.register(Address, AddressAdmin)
