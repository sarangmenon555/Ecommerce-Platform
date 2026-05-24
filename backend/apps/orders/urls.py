from django.urls import path
from . import views

urlpatterns = [
    path('', views.OrderListView.as_view(), name='order-list'),
    path('create/', views.CreateOrderView.as_view(), name='order-create'),
    path('<uuid:pk>/', views.OrderDetailView.as_view(), name='order-detail'),
    path('<uuid:pk>/cancel/', views.CancelOrderView.as_view(), name='order-cancel'),
    path('webhook/stripe/', views.StripeWebhookView.as_view(), name='stripe-webhook'),
    path('admin/all/', views.AdminOrderListView.as_view(), name='admin-order-list'),
    path('admin/<uuid:pk>/', views.AdminOrderDetailView.as_view(), name='admin-order-detail'),
    path('admin/<uuid:pk>/status/', views.AdminUpdateOrderStatusView.as_view(), name='admin-order-status'),
]
