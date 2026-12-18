from decimal import Decimal

from django.db import migrations


CLIENTES = [
    {
        'rut': '12345678-5',
        'nombre': 'Juan Pérez González',
        'correo': 'juan.perez@example.com',
        'telefono': '+56912345678',
    },
    {
        'rut': '23456789-K',
        'nombre': 'María Fernanda Soto',
        'correo': 'maria.soto@example.com',
        'telefono': '+56923456789',
    },
    {
        'rut': '15678901-2',
        'nombre': 'Carlos Andrés Muñoz',
        'correo': 'carlos.munoz@example.com',
        'telefono': '+56934567890',
    },
]

CATEGORIAS = [
    {
        'nombre': 'Mantención Preventiva',
        'descripcion': 'Revisiones periódicas y cambio de fluidos y filtros.',
        'activa': True,
    },
    {
        'nombre': 'Frenos',
        'descripcion': 'Inspección, rectificación y cambio de sistema de frenos.',
        'activa': True,
    },
    {
        'nombre': 'Diagnóstico Electrónico',
        'descripcion': 'Categoría temporalmente fuera de servicio.',
        'activa': False,
    },
]

VEHICULOS = [
    {
        'patente': 'ABCD12',
        'marca': 'Toyota',
        'modelo': 'Yaris',
        'anio': 2020,
        'propietario_rut': '12345678-5',
    },
    {
        'patente': 'EFGH34',
        'marca': 'Hyundai',
        'modelo': 'Tucson',
        'anio': 2019,
        'propietario_rut': '23456789-K',
    },
    {
        'patente': 'IJKL56',
        'marca': 'Chevrolet',
        'modelo': 'Sail',
        'anio': 2018,
        'propietario_rut': '15678901-2',
    },
    {
        'patente': 'MNOP78',
        'marca': 'Kia',
        'modelo': 'Rio',
        'anio': 2022,
        'propietario_rut': '12345678-5',
    },
]

ORDENES = [
    {
        'folio': 'OT-001',
        'vehiculo_patente': 'ABCD12',
        'categoria_nombre': 'Mantención Preventiva',
        'diagnostico': 'Revisión inicial de mantención programada.',
        'costo_total': '89990.00',
        'estado': 'INGRESADA',
    },
    {
        'folio': 'OT-002',
        'vehiculo_patente': 'EFGH34',
        'categoria_nombre': 'Frenos',
        'diagnostico': 'Pastillas de freno delanteras desgastadas.',
        'costo_total': '120000.00',
        'estado': 'EN_REPARACION',
    },
    {
        'folio': 'OT-003',
        'vehiculo_patente': 'IJKL56',
        'categoria_nombre': 'Mantención Preventiva',
        'diagnostico': 'Cambio completo de aceite, filtros y bujías realizado sin observaciones.',
        'costo_total': '75490.00',
        'estado': 'FINALIZADA',
    },
    {
        'folio': 'OT-004',
        'vehiculo_patente': 'MNOP78',
        'categoria_nombre': 'Frenos',
        'diagnostico': 'Ingreso por ruido en frenado trasero.',
        'costo_total': '45000.00',
        'estado': 'INGRESADA',
    },
    {
        'folio': 'OT-005',
        'vehiculo_patente': 'ABCD12',
        'categoria_nombre': 'Frenos',
        'diagnostico': 'Se requiere rectificación de discos y cambio de líquido de frenos.',
        'costo_total': '98500.00',
        'estado': 'EN_REPARACION',
    },
    {
        'folio': 'OT-006',
        'vehiculo_patente': 'EFGH34',
        'categoria_nombre': 'Mantención Preventiva',
        'diagnostico': 'Mantención preventiva completa finalizada y vehículo entregado al cliente.',
        'costo_total': '143200.00',
        'estado': 'FINALIZADA',
    },
]


def cargar_datos_iniciales(apps, schema_editor):
    Cliente = apps.get_model('taller', 'Cliente')
    CategoriaServicio = apps.get_model('taller', 'CategoriaServicio')
    Vehiculo = apps.get_model('taller', 'Vehiculo')
    OrdenTrabajo = apps.get_model('taller', 'OrdenTrabajo')

    clientes = {}
    for datos in CLIENTES:
        cliente, _ = Cliente.objects.get_or_create(
            rut=datos['rut'],
            defaults={
                'nombre': datos['nombre'],
                'correo': datos['correo'],
                'telefono': datos['telefono'],
            },
        )
        clientes[datos['rut']] = cliente

    categorias = {}
    for datos in CATEGORIAS:
        categoria, _ = CategoriaServicio.objects.get_or_create(
            nombre=datos['nombre'],
            defaults={
                'descripcion': datos['descripcion'],
                'activa': datos['activa'],
            },
        )
        categorias[datos['nombre']] = categoria

    vehiculos = {}
    for datos in VEHICULOS:
        vehiculo, _ = Vehiculo.objects.get_or_create(
            patente=datos['patente'],
            defaults={
                'marca': datos['marca'],
                'modelo': datos['modelo'],
                'anio': datos['anio'],
                'propietario': clientes[datos['propietario_rut']],
            },
        )
        vehiculos[datos['patente']] = vehiculo

    for datos in ORDENES:
        OrdenTrabajo.objects.get_or_create(
            folio=datos['folio'],
            defaults={
                'vehiculo': vehiculos[datos['vehiculo_patente']],
                'categoria': categorias[datos['categoria_nombre']],
                'diagnostico': datos['diagnostico'],
                'costo_total': Decimal(datos['costo_total']),
                'estado': datos['estado'],
            },
        )


class Migration(migrations.Migration):

    dependencies = [
        ('taller', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(cargar_datos_iniciales, migrations.RunPython.noop),
    ]
