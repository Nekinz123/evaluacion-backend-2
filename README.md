## Requisitos previos
- Python 3.12+
- MySQL
- Entorno virtual (recomendado)

## Instalación
python -m venv venv
"venv\Scripts\activate" Para Windows         
"source venv/bin/activate" Para Linux o MacOS       
pip install -r requirements.txt

Crear la base de datos en MySQL y configurar el archivo `.env` a partir de `.env.example` bajo este formato(el mismo de .env.example):

SECRET_KEY=clave_secreta_generada
DB_NAME=eva4
DB_USER=usuario
DB_PASSWORD=contraseña

`SECRET_KEY` es obligatoria. Luego aplicar migraciones (incluyen datos de prueba):
python manage.py migrate
python manage.py runserver

Dewspues, hay que importar el respaldo `respaldo.sql` con estructura y registros precargados:
mysql -u usuario -p < respaldo.sql(o puede hacerse desde workbench importando la data en un esquema nuevo)

### Datos precargados

**Clientes**

| ID | RUT | Nombre | Correo | Teléfono |
| 1 | 12345678-5 | Juan Pérez González | juan.perez@gmail.com | +56912345678 |
| 2 | 23456789-K | María Fernanda Soto | maria.soto@gmail.com | +56923456789 |
| 3 | 15678901-2 | Carlos Andrés Muñoz | carlos.munoz@gmail.com | +56934567890 |

**Categorías de servicio**

| ID | Nombre | Descripción | Activa |
| 1 | Mantención Preventiva | Revisiones periódicas y cambio de fluidos y filtros. | Sí |
| 2 | Frenos | Inspección, rectificación y cambio de sistema de frenos. | Sí |
| 3 | Diagnóstico Electrónico | Categoría temporalmente fuera de servicio. | No |

**Vehículos**

| ID | Patente | Marca | Modelo | Año | Propietario |
| 1 | ABCD12 | Toyota | Yaris | 2020 | Juan Pérez González |
| 2 | EFGH34 | Hyundai | Tucson | 2019 | María Fernanda Soto |
| 3 | IJKL56 | Chevrolet | Sail | 2018 | Carlos Andrés Muñoz |
| 4 | MNOP78 | Kia | Rio | 2022 | Juan Pérez González |

**Órdenes de trabajo**

| Folio | Vehículo | Categoría | Diagnóstico | Costo total | Estado |
| OT-001 | ABCD12 | Mantención Preventiva | Revisión inicial de mantención programada. | $89.990 | INGRESADA |
| OT-002 | EFGH34 | Frenos | Pastillas de freno delanteras desgastadas. | $120.000 | EN_REPARACION |
| OT-003 | IJKL56 | Mantención Preventiva | Cambio completo de aceite, filtros y bujías realizado sin observaciones. | $75.490 | FINALIZADA |
| OT-004 | MNOP78 | Frenos | Ingreso por ruido en frenado trasero. | $45.000 | INGRESADA |
| OT-005 | ABCD12 | Frenos | Se requiere rectificación de discos y cambio de líquido de frenos. | $98.500 | EN_REPARACION |
| OT-006 | EFGH34 | Mantención Preventiva | Mantención preventiva completa finalizada y vehículo entregado al cliente. | $143.200 | FINALIZADA |

## Endpoints(separados por ";")
Recurso : Clientes                  ; Categorías                ; Vehículos                 ; Órdenes de trbajo
Ruta    : /api/clientes/            ; /api/categorias/          ; /api/vehiculos            ; /api/ordenes/
Métodos : GET,POST,PUT,PATCH,DELETE ; GET,POST,PUT,PATCH,DELETE ; GET,POST,PUT,PATCH,DELETE ; GET,POST,PUT,PATCH,DELETE

Los detalles usan `/api/<recurso>/<id>/`. Filtro opcional: `/api/categorias/?activa=true` o `?activa=false`. Enviar siempre `Content-Type: application/json`.

### Ejemplos de payload
**POST `/api/clientes/`**
{"rut": "11111111-1", "nombre": "Ana Torres", "correo": "ana.torres@gmail.com", "telefono": "+56911111111"}

**POST `/api/categorias/`**
{"nombre": "Alineación", "descripcion": "Alineación y balanceo de ruedas.", "activa": true}

**POST `/api/vehiculos/`**
{"patente": "ABCD12", "marca": "Toyota", "modelo": "Corolla", "anio": 2021, "propietario": 1}

**POST `/api/ordenes/`**
{"folio": "OT-007", "vehiculo": 1, "categoria": 1, "diagnostico": "Revisión completa del sistema de frenos.", "costo_total": "50000.00", "estado": "INGRESADA"}

Respuestas: `200 OK`, `201 Created`, `204 No Content`, `400 Bad Request` (validación) y `404 Not Found`.

## Validaciones principales
- **Cliente:** RUT sin espacios con formato número-guion-verificador; RUT y correo únicos.
- **Categoría:** nombre único; filtro por estado `activa`.
- **Vehículo:** patente normalizada a mayúsculas con al menos 6 caracteres alfanuméricos; año entre 1960 y 2027.
- **Orden:** costo total mayor a 0; no se permite con categoría inactiva; estado `FINALIZADA` exige diagnóstico de al menos 15 caracteres.
- **GET:** vehículos incluyen `propietario_nombre`; órdenes incluyen `vehiculo_patente` y `categoria_nombre`.