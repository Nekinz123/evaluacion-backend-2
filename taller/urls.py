from django.urls import path, include
from django.views.generic import TemplateView
from rest_framework.routers import DefaultRouter

from taller.views import ClienteViewSet, CategoriaServicioViewSet, VehiculoViewSet, OrdenTrabajoViewSet

router = DefaultRouter()
router.register('clientes', ClienteViewSet, basename='clientes')
router.register('categorias', CategoriaServicioViewSet, basename='categorias')
router.register('vehiculos', VehiculoViewSet, basename='vehiculos')
router.register('ordenes', OrdenTrabajoViewSet, basename='ordenes')

urlpatterns = [
    path('', TemplateView.as_view(template_name='taller/index.html'), name='inicio'),
    path('api/', include(router.urls)),
]
