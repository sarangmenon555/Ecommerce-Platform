from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from django.db import transaction
from django.conf import settings
import stripe
from core.permissions import IsAdminUser
from apps.accounts.models import Address
from apps.cart.models import Cart
from .models import Order, OrderItem, OrderStatusHistory
from .serializers import (
    OrderSerializer, OrderListSerializer, CreateOrderSerializer, UpdateOrderStatusSerializer
)

stripe.api_key = settings.STRIPE_SECRET_KEY


class OrderListView(generics.ListAPIView):
    serializer_class = OrderListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related('items')


class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related('items', 'status_history__created_by')


class CreateOrderView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        serializer = CreateOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        cart = get_object_or_404(Cart, user=request.user)
        cart_items = cart.items.select_related('product', 'variant').all()

        if not cart_items.exists():
            return Response({'detail': 'Cart is empty'}, status=status.HTTP_400_BAD_REQUEST)

        for item in cart_items:
            stock = item.variant.stock_quantity if item.variant else item.product.stock_quantity
            if stock < item.quantity:
                return Response(
                    {'detail': f'Insufficient stock for {item.product.name}'},
                    status=status.HTTP_400_BAD_REQUEST
                )

        shipping_data = {}
        if 'shipping_address_id' in data:
            address = get_object_or_404(Address, id=data['shipping_address_id'], user=request.user)
            shipping_data = {
                'shipping_full_name': address.full_name,
                'shipping_address_line1': address.address_line1,
                'shipping_address_line2': address.address_line2,
                'shipping_city': address.city,
                'shipping_state': address.state,
                'shipping_postal_code': address.postal_code,
                'shipping_country': address.country,
                'shipping_phone': address.phone,
            }
        else:
            shipping_data = {
                'shipping_full_name': data.get('shipping_full_name', ''),
                'shipping_address_line1': data.get('shipping_address_line1', ''),
                'shipping_address_line2': data.get('shipping_address_line2', ''),
                'shipping_city': data.get('shipping_city', ''),
                'shipping_state': data.get('shipping_state', ''),
                'shipping_postal_code': data.get('shipping_postal_code', ''),
                'shipping_country': data.get('shipping_country', ''),
                'shipping_phone': data.get('shipping_phone', ''),
            }

        subtotal = sum(item.total_price for item in cart_items)
        shipping_cost = 0
        tax = round(subtotal * 0.08, 2)
        total = subtotal + shipping_cost + tax

        order = Order.objects.create(
            user=request.user,
            payment_method=data.get('payment_method', 'stripe'),
            subtotal=subtotal,
            shipping_cost=shipping_cost,
            tax=tax,
            total=total,
            notes=data.get('notes', ''),
            **shipping_data
        )

        for item in cart_items:
            OrderItem.objects.create(
                order=order,
                product=item.product,
                variant=item.variant,
                product_name=item.product.name,
                product_sku=item.variant.sku if item.variant else item.product.sku,
                variant_name=item.variant.name if item.variant else '',
                quantity=item.quantity,
                unit_price=item.unit_price,
            )
            if item.variant:
                item.variant.stock_quantity -= item.quantity
                item.variant.save()
            else:
                item.product.stock_quantity -= item.quantity
                item.product.save()

        cart.items.all().delete()

        OrderStatusHistory.objects.create(order=order, status='pending', created_by=request.user)

        response_data = OrderSerializer(order).data

        if order.payment_method == 'stripe':
            try:
                intent = stripe.PaymentIntent.create(
                    amount=int(total * 100),
                    currency='usd',
                    metadata={'order_id': str(order.id)},
                )
                order.stripe_payment_intent_id = intent.id
                order.save()
                response_data['client_secret'] = intent.client_secret
            except stripe.error.StripeError as e:
                return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)

        return Response(response_data, status=status.HTTP_201_CREATED)


class CancelOrderView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request, pk):
        order = get_object_or_404(Order, id=pk, user=request.user)

        if order.status not in ('pending', 'confirmed'):
            return Response({'detail': 'Order cannot be cancelled'}, status=status.HTTP_400_BAD_REQUEST)

        order.status = 'cancelled'
        order.save()

        for item in order.items.select_related('product', 'variant').all():
            if item.variant:
                item.variant.stock_quantity += item.quantity
                item.variant.save()
            else:
                item.product.stock_quantity += item.quantity
                item.product.save()

        OrderStatusHistory.objects.create(order=order, status='cancelled', created_by=request.user)
        return Response(OrderSerializer(order).data)


class StripeWebhookView(APIView):
    permission_classes = []
    authentication_classes = []

    def post(self, request):
        payload = request.body
        sig_header = request.META.get('HTTP_STRIPE_SIGNATURE')

        try:
            event = stripe.Webhook.construct_event(payload, sig_header, settings.STRIPE_WEBHOOK_SECRET)
        except (ValueError, stripe.error.SignatureVerificationError):
            return Response(status=status.HTTP_400_BAD_REQUEST)

        if event['type'] == 'payment_intent.succeeded':
            intent = event['data']['object']
            order_id = intent['metadata'].get('order_id')
            if order_id:
                try:
                    order = Order.objects.get(id=order_id)
                    order.payment_status = 'paid'
                    order.status = 'confirmed'
                    order.save()
                    OrderStatusHistory.objects.create(order=order, status='confirmed')
                except Order.DoesNotExist:
                    pass

        elif event['type'] == 'payment_intent.payment_failed':
            intent = event['data']['object']
            order_id = intent['metadata'].get('order_id')
            if order_id:
                try:
                    order = Order.objects.get(id=order_id)
                    order.payment_status = 'failed'
                    order.save()
                except Order.DoesNotExist:
                    pass

        return Response({'status': 'ok'})


class AdminOrderListView(generics.ListAPIView):
    serializer_class = OrderListSerializer
    permission_classes = [IsAdminUser]
    queryset = Order.objects.all().select_related('user').prefetch_related('items')
    filterset_fields = ['status', 'payment_status', 'payment_method']
    search_fields = ['order_number', 'user__email', 'shipping_full_name']
    ordering_fields = ['created_at', 'total']


class AdminOrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAdminUser]
    queryset = Order.objects.all().select_related('user').prefetch_related('items', 'status_history')


class AdminUpdateOrderStatusView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, pk):
        order = get_object_or_404(Order, id=pk)
        serializer = UpdateOrderStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        old_status = order.status
        order.status = serializer.validated_data['status']

        if 'tracking_number' in serializer.validated_data:
            order.tracking_number = serializer.validated_data['tracking_number']

        order.save()

        if old_status != order.status:
            OrderStatusHistory.objects.create(
                order=order,
                status=order.status,
                note=serializer.validated_data.get('note', ''),
                created_by=request.user
            )

        return Response(OrderSerializer(order).data)
