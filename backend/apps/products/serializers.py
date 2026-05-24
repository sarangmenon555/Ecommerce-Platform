from rest_framework import serializers
from .models import Category, Tag, Product, ProductImage, ProductVariant, Review


class CategorySerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'image', 'parent', 'children', 'product_count', 'is_active']

    def get_children(self, obj):
        children = obj.children.filter(is_active=True)
        return CategorySerializer(children, many=True).data

    def get_product_count(self, obj):
        return obj.products.filter(status='active').count()


class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ['id', 'name', 'slug']


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'url', 'alt_text', 'is_primary', 'sort_order']


class ProductVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = ['id', 'name', 'sku', 'price', 'stock_quantity', 'attributes']


class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.full_name', read_only=True)
    user_avatar = serializers.CharField(source='user.avatar', read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'user_name', 'user_avatar', 'rating', 'title', 'body', 'is_approved', 'created_at']
        read_only_fields = ['id', 'user_name', 'user_avatar', 'is_approved', 'created_at']


class ProductListSerializer(serializers.ModelSerializer):
    primary_image = serializers.SerializerMethodField()
    category_name = serializers.CharField(source='category.name', read_only=True)
    average_rating = serializers.ReadOnlyField()
    review_count = serializers.ReadOnlyField()
    discount_percentage = serializers.ReadOnlyField()
    is_in_stock = serializers.ReadOnlyField()

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'short_description', 'price', 'compare_at_price',
            'discount_percentage', 'stock_quantity', 'is_in_stock', 'primary_image',
            'category_name', 'average_rating', 'review_count', 'is_featured', 'status'
        ]

    def get_primary_image(self, obj):
        image = obj.images.filter(is_primary=True).first() or obj.images.first()
        if image:
            return ProductImageSerializer(image).data
        return None


class ProductDetailSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)
    tags = TagSerializer(many=True, read_only=True)
    category = CategorySerializer(read_only=True)
    reviews = serializers.SerializerMethodField()
    average_rating = serializers.ReadOnlyField()
    review_count = serializers.ReadOnlyField()
    discount_percentage = serializers.ReadOnlyField()
    is_in_stock = serializers.ReadOnlyField()
    vendor_name = serializers.CharField(source='vendor.full_name', read_only=True)

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'slug', 'description', 'short_description', 'sku',
            'price', 'compare_at_price', 'discount_percentage', 'stock_quantity',
            'is_in_stock', 'low_stock_threshold', 'weight', 'status', 'is_featured',
            'images', 'variants', 'tags', 'category', 'reviews', 'average_rating',
            'review_count', 'vendor_name', 'meta_title', 'meta_description',
            'created_at', 'updated_at'
        ]

    def get_reviews(self, obj):
        approved = obj.reviews.filter(is_approved=True)[:10]
        return ReviewSerializer(approved, many=True).data


class ProductCreateUpdateSerializer(serializers.ModelSerializer):
    tag_ids = serializers.ListField(child=serializers.UUIDField(), write_only=True, required=False)

    class Meta:
        model = Product
        fields = [
            'name', 'category', 'description', 'short_description', 'sku',
            'price', 'compare_at_price', 'cost_price', 'stock_quantity',
            'low_stock_threshold', 'weight', 'status', 'is_featured',
            'meta_title', 'meta_description', 'tag_ids'
        ]

    def create(self, validated_data):
        tag_ids = validated_data.pop('tag_ids', [])
        product = Product.objects.create(**validated_data)
        if tag_ids:
            product.tags.set(tag_ids)
        return product

    def update(self, instance, validated_data):
        tag_ids = validated_data.pop('tag_ids', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if tag_ids is not None:
            instance.tags.set(tag_ids)
        return instance
