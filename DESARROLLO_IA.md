# Desarrollo con apoyo de IA

## Contexto

Este documento registra cómo se utilizó inteligencia artificial generativa como herramienta de apoyo durante el desarrollo de **RutaSur Fleet & Service API** (Django + Django REST Framework + MySQL). La IA se empleó para orientar, revisar y corregir, sin reemplazar la comprensión ni la validación del estudiante sobre el código entregado.

## Acompañamiento durante el proceso de creación

Durante la elaboración del proyecto, la IA actuó como apoyo transversal en distintas etapas:

- **Interpretación de requisitos:** ayudó a desglosar las indicaciones de la guía y contrastarlas con el estado real del proyecto.
- **Diseño e implementación:** sirvió de consulta para organizar modelos, validaciones, serialización, vistas y configuración del framework.
- **Depuración y corrección:** cuando surgieron errores de configuración, validación o estructura, orientó la causa probable y el camino de corrección, explicando el motivo de cada ajuste.
- **Seguridad y buenas prácticas:** aportó recomendaciones sobre manejo de secretos, credenciales, formato de respuestas y separación de responsabilidades.
- **Documentación:** apoyó la redacción y revisión de la documentación técnica del proyecto.

Las sugerencias obtenidas se aplicaron de forma crítica: el estudiante revisó, comprendió y verificó los cambios antes de incorporarlos.

## Actividades realizadas en esta sesión de revisión y ajuste

En la sesión final de revisión se trabajó en lo siguiente:

1. **Análisis de brechas:** se comparó el proyecto existente con los requisitos de la evaluación para identificar lo que ya cumplía y lo que faltaba.
2. **Corrección de seguridad en la configuración:** se eliminó una clave secreta escrita directamente en el código y se reemplazó por una variable de entorno obligatoria, de modo que el proyecto no arranque sin ella.
3. **Documentación:** se creó el `README.md` con las instrucciones de instalación, configuración del entorno, migraciones, datos precargados, endpoints, validaciones y ejemplos de uso.
4. **Verificación:** se ejecutó la comprobación del framework para confirmar que la configuración del proyecto seguía siendo válida tras los cambios.

## Uso responsable y criterios adoptados

- No se incorporaron credenciales reales ni secretos en el repositorio; la configuración sensible se gestiona mediante variables de entorno.
- Las respuestas y sugerencias de la IA fueron revisadas y adaptadas al caso, considerando las reglas de negocio y el formato exigido.
- Los cambios se probaron con las herramientas disponibles del proyecto antes de darlos por válidos.
- La IA se consideró un apoyo de estudio y orientación, manteniendo la autoría y responsabilidad del estudiante sobre la solución final.
