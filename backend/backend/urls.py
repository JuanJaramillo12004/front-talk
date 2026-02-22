from django.contrib import admin
from django.urls import path
from chat.views import hello, users_list
from rest_framework_simplejwt.views import TokenObtainPairView, TokenVerifyView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('hello/', hello),
    path('api/login/', TokenObtainPairView.as_view(), name='login'),
    path('api/token/verify/', TokenVerifyView.as_view(), name='token_verify'),
    path('api/users/', users_list, name='users_list'),
]
