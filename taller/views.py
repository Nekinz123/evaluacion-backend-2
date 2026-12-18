from rest_framework import viewsets

from taller.models import Cliente, CategoriaServicio, Vehiculo, OrdenTrabajo
from taller.serializers import ClienteSerializer, CategoriaServicioSerializer, VehiculoSerializer, OrdenTrabajoSerializer


class ClienteViewSet(viewsets.ModelViewSet):
    queryset = Cliente.objects.all()
    serializer_class = ClienteSerializer


class CategoriaServicioViewSet(viewsets.ModelViewSet):
    serializer_class = CategoriaServicioSerializer

    def get_queryset(self):
        queryset = CategoriaServicio.objects.all()
        activa = self.request.query_params.get('activa')
        if activa is not None:
            if activa.lower() == 'true':
                queryset = queryset.filter(activa=True)
            elif activa.lower() == 'false':
                queryset = queryset.filter(activa=False)
        return queryset


class VehiculoViewSet(viewsets.ModelViewSet):
    queryset = Vehiculo.objects.select_related('propietario').all()
    serializer_class = VehiculoSerializer


class OrdenTrabajoViewSet(viewsets.ModelViewSet):
    queryset = OrdenTrabajo.objects.select_related('vehiculo', 'categoria').all()
    serializer_class = OrdenTrabajoSerializer
