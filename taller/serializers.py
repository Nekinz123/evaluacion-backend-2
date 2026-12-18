import re
from rest_framework import serializers
from taller.models import Cliente, CategoriaServicio, Vehiculo, OrdenTrabajo


class ClienteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cliente
        fields = ['id', 'rut', 'nombre', 'correo', 'telefono']

    def validate_rut(self, value):
        rut = value.strip().upper()
        if re.search(r'\s', rut):
            raise serializers.ValidationError('El RUT no debe contener espacios.')
        if not re.fullmatch(r'\d+-[\dK]', rut):
            raise serializers.ValidationError('El RUT debe tener formato de número con guion verificador.')
        return rut


class CategoriaServicioSerializer(serializers.ModelSerializer):
    class Meta:
        model = CategoriaServicio
        fields = ['id', 'nombre', 'descripcion', 'activa']


class VehiculoSerializer(serializers.ModelSerializer):
    propietario_nombre = serializers.CharField(source='propietario.nombre', read_only=True)

    class Meta:
        model = Vehiculo
        fields = ['id', 'patente', 'marca', 'modelo', 'anio', 'propietario', 'propietario_nombre']

    def validate_patente(self, value):
        patente = value.strip().upper()
        if len(re.sub(r'[^A-Z0-9]', '', patente)) < 6:
            raise serializers.ValidationError('La patente debe contener al menos 6 caracteres alfanuméricos.')
        return patente

    def validate_anio(self, value):
        if value < 1960 or value > 2027:
            raise serializers.ValidationError('El año debe estar entre 1960 y 2027.')
        return value


class OrdenTrabajoSerializer(serializers.ModelSerializer):
    vehiculo_patente = serializers.CharField(source='vehiculo.patente', read_only=True)
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True)

    class Meta:
        model = OrdenTrabajo
        fields = [
            'id',
            'folio',
            'vehiculo',
            'vehiculo_patente',
            'categoria',
            'categoria_nombre',
            'diagnostico',
            'costo_total',
            'estado',
            'fecha_creacion',
        ]

    def validate_costo_total(self, value):
        if value <= 0:
            raise serializers.ValidationError('El costo total debe ser mayor a 0.')
        return value

    def validate(self, attrs):
        instance = self.instance
        categoria = attrs.get('categoria', instance.categoria if instance else None)
        estado = attrs.get('estado', instance.estado if instance else 'INGRESADA')
        diagnostico = attrs.get('diagnostico', instance.diagnostico if instance else '')

        if categoria is not None and not categoria.activa:
            raise serializers.ValidationError(
                'No se puede registrar ni actualizar una orden con una categoría de servicio inactiva.'
            )
        if estado == 'FINALIZADA' and len(diagnostico.strip()) < 15:
            raise serializers.ValidationError(
                'Una orden FINALIZADA debe tener un diagnóstico de al menos 15 caracteres.'
            )
        return attrs
