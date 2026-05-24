from rest_framework import generics, status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.shortcuts import get_object_or_404
from django.core.cache import cache
from core.permissions import IsAdminUser, IsVendorOrAdmin
from .models import Category, Tag, Product, ProductImage, ProductVariant, Review
from .serializers import (
    CategorySerializer, TagSerializer, ProductListSerializer, ProductDetailSerializer,
    ProductCreateUpdateSerializer, ProductImageSerializer, ProductVariantSerializer, ReviewSerializer
)
from .filters import ProductFilter


class CategoryListView(generics.ListCreateAPIView):
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Category.objects.filter(parent=None, is_active=True)

    def get_permissions(self):
        if self.request.method in ['POST']:
            return [IsAdminUser()]
        return [permissions.AllowAny()]


class CategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = CategorySerializer
    lookup_field = 'slug'

    def get_permissions(self):
        if self.request.method in ['GET']:
            return [permissions.AllowAny()]
        return [IsAdminUser()]

    def get_queryset(self):
        return Category.objects.filter(is_active=True)


class TagListView(generics.ListCreateAPIView):
    queryset = Tag.objects.all()
    serializer_class = TagSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [IsAdminUser()]


class ProductListView(generics.ListAPIView):
    serializer_class = ProductListSerializer
    permission_classes = [permissions.AllowAny]
    filterset_class = ProductFilter
    search_fields = ['name', 'description', 'sku', 'tags__name']
    ordering_fields = ['price', 'created_at', 'name', 'stock_quantity']
    ordering = ['-created_at']

    def get_queryset(self):
        return Product.objects.filter(status='active').select_related('category').prefetch_related('images', 'tags', 'reviews')


class ProductDetailView(generics.RetrieveAPIView):
    serializer_class = ProductDetailSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'

    def get_queryset(self):
        return Product.objects.filter(status='active').select_related('category', 'vendor').prefetch_related('images', 'variants', 'tags', 'reviews__user')

    def retrieve(self, request, *args, **kwargs):
        cache_key = f'product_detail_{kwargs.get("slug")}'
        cached = cache.get(cache_key)
        if cached:
            return Response(cached)
        response = super().retrieve(request, *args, **kwargs)
        cache.set(cache_key, response.data, timeout=300)
        return response


class ProductCreateView(generics.CreateAPIView):
    serializer_class = ProductCreateUpdateSerializer
    permission_classes = [IsVendorOrAdmin]

    def perform_create(self, serializer):
        serializer.save(vendor=self.request.user)


class ProductUpdateView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ProductCreateUpdateSerializer
    permission_classes = [IsVendorOrAdmin]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Product.objects.all()
        return Product.objects.filter(vendor=user)

    def perform_destroy(self, instance):
        cache.delete(f'product_detail_{instance.slug}')
        instance.delete()


class ProductImageUploadView(APIView):
    permission_classes = [IsVendorOrAdmin]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request, product_id):
        product = get_object_or_404(Product, id=product_id)
        if request.user.role != 'admin' and product.vendor != request.user:
            return Response({'detail': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)

        url = request.data.get('url')
        if not url:
            return Response({'detail': 'Image URL is required'}, status=status.HTTP_400_BAD_REQUEST)

        image = ProductImage.objects.create(
            product=product,
            url=url,
            alt_text=request.data.get('alt_text', product.name),
            is_primary=not product.images.exists(),
            sort_order=product.images.count()
        )
        return Response(ProductImageSerializer(image).data, status=status.HTTP_201_CREATED)

    def delete(self, request, product_id):
        image_id = request.data.get('image_id')
        image = get_object_or_404(ProductImage, id=image_id, product_id=product_id)
        image.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ProductVariantView(generics.ListCreateAPIView):
    serializer_class = ProductVariantSerializer
    permission_classes = [IsVendorOrAdmin]

    def get_queryset(self):
        return ProductVariant.objects.filter(product_id=self.kwargs['product_id'])

    def perform_create(self, serializer):
        product = get_object_or_404(Product, id=self.kwargs['product_id'])
        serializer.save(product=product)


class ReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        return Review.objects.filter(product_id=self.kwargs['product_id'], is_approved=True)

    def perform_create(self, serializer):
        product = get_object_or_404(Product, id=self.kwargs['product_id'])
        serializer.save(user=self.request.user, product=product)


class FeaturedProductsView(generics.ListAPIView):
    serializer_class = ProductListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Product.objects.filter(status='active', is_featured=True).select_related('category').prefetch_related('images')[:12]


class AdminProductListView(generics.ListAPIView):
    serializer_class = ProductListSerializer
    permission_classes = [IsAdminUser]
    filterset_class = ProductFilter
    search_fields = ['name', 'sku']
    ordering_fields = ['price', 'created_at', 'stock_quantity']
    queryset = Product.objects.all().select_related('category', 'vendor').prefetch_related('images')


class AdminReviewListView(generics.ListAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [IsAdminUser]
    queryset = Review.objects.all().select_related('user', 'product')

    def patch(self, request, pk):
        review = get_object_or_404(Review, pk=pk)
        review.is_approved = request.data.get('is_approved', review.is_approved)
        review.save()
        return Response(ReviewSerializer(review).data)
