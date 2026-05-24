from django.urls import path
from . import views

urlpatterns = [
    path('', views.ProductListView.as_view(), name='product-list'),
    path('featured/', views.FeaturedProductsView.as_view(), name='featured-products'),
    path('create/', views.ProductCreateView.as_view(), name='product-create'),
    path('<slug:slug>/', views.ProductDetailView.as_view(), name='product-detail'),
    path('<uuid:pk>/edit/', views.ProductUpdateView.as_view(), name='product-update'),
    path('<uuid:product_id>/images/', views.ProductImageUploadView.as_view(), name='product-images'),
    path('<uuid:product_id>/variants/', views.ProductVariantView.as_view(), name='product-variants'),
    path('<uuid:product_id>/reviews/', views.ReviewListCreateView.as_view(), name='product-reviews'),
    path('categories/', views.CategoryListView.as_view(), name='category-list'),
    path('categories/<slug:slug>/', views.CategoryDetailView.as_view(), name='category-detail'),
    path('tags/', views.TagListView.as_view(), name='tag-list'),
    path('admin/all/', views.AdminProductListView.as_view(), name='admin-product-list'),
    path('admin/reviews/', views.AdminReviewListView.as_view(), name='admin-review-list'),
]
