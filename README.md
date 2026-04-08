# CDMX WiFi API

Esta aplicación es un servicio para la consulta y análisis de puntos de acceso WiFi gratuitos en la Ciudad de México. Implementada con un enfoque en **escalabilidad**, **rendimiento** y **geolocalización de alta precisión**.

---

## Arquitectura del Sistema: Hexagonal (Puertos y Adaptadores)

Se eligió la **Arquitectura Hexagonal** para asegurar que la lógica de negocio esté completamente desacoplada de los detalles técnicos.

![alt text](img/image.png)

```mermaid
graph TD
    subgraph "Infrastructure Layer (External)"
        FastifyAdapter[Fastify HTTP Adapter]
        PostGISAdapter[PostGIS DB Adapter]
        ExcelAdapter[Excel Ingestion Adapter]
    end

    subgraph "Application Layer"
        WifiService[Wifi Service / Use Cases]
    end

    subgraph "Domain Layer (Core)"
        WifiPoint[WifiPoint Entity]
        WifiRepo[WifiRepository Interface]
    end

    FastifyAdapter --> WifiService
    ExcelAdapter --> WifiRepo
    WifiService --> WifiRepo
    WifiRepo -.-> WifiPoint
    PostGISAdapter -- Implements --> WifiRepo
```

### ¿Por qué esta arquitectura?
1.  **Testabilidad:** Puedo probar la lógica de negocio sin necesidad de una base de datos real.
2.  **Mantenibilidad:** Si decidimos cambiar PostgreSQL por MongoDB, solo necesitamos crear un nuevo adaptador en la capa de infraestructura.
3.  **Claridad:** Cada pieza de código tiene una responsabilidad única y clara (S.O.L.I.D).

---

## 🛠️ Stack Tecnológico

| Tecnología | Razón de elección |
| :--- | :--- |
| **TypeScript** | Tipado fuerte para evitar errores en tiempo de ejecución. |
| **Fastify** | El framework web más rápido para Node.js con validación nativa. |
| **PostgreSQL + PostGIS** | La mejor herramienta open-source para consultas geoespaciales (proximidad). |
| **Drizzle ORM** | Ligero y Type-safe, permite escribir SQL moderno con total control. |
| **Docker** | Contenerización completa para un despliegue "un solo comando". |

---

## 🚀 Cómo Iniciar el Proyecto (Quick Start)

### Requisitos:
- Docker y Docker Compose instalados.

### Pasos:
1.  Clona el repositorio.
```bash
    git clone https://github.com/Spek7ro/cdmx-wifi-api.git
```
2.  Ejecuta el siguiente comando en la raíz del proyecto:
    ```bash
    docker-compose up --build
    ```
3.  **¡Listo!** La API procesará automáticamente el archivo Excel incluido en el primer inicio y estará disponible en `http://localhost:3000`.

### 📄 Documentación Swagger
Visita `http://localhost:3000/docs` para acceder a la interfaz de **Swagger UI**, donde podrás probar todos los endpoints.

---

## 📡 Endpoints Principales

| Método | Endpoint | Descripción | Parámetros (Query) |
| :--- | :--- | :--- | :--- |
| `GET` | `/wifi` | Listado paginado de todos los puntos | `page`, `limit` |
| `GET` | `/wifi/:id` | Detalle completo de un punto específico | - |
| `GET` | `/wifi/alcaldia/:alcaldia` | Filtrado de puntos por alcaldía | `page`, `limit` |
| `GET` | `/wifi/near` | Ordenar por proximidad a una coordenada | `lat`, `lng`, `page`, `limit` |

---

## 🛰️ Consultas Geoespaciales (PostGIS)

Para resolver el requerimiento de **proximidad**, se utiliza **PostGIS** en la base de datos. Cada punto se almacena como un tipo `GEOGRAPHY`. La consulta de proximidad se realiza directamente en el motor de BD, garantizando respuestas en milisegundos.

---

## Características Extra Implementadas
- **Carga Automática de Datos:** Lee procesa y almacena el contenido del Excel al iniciar.
- **Tipado Estricto:** Código 100% TypeScript.
- **Documentación Swagger:** Auto-generada desde el código.
- **Dockerizado:** Arquitectura multi-contenedor (App + DB).
- **Validación de Datos:** Uso de Schemas para garantizar la integridad de las entradas.

---