# Sistema de Gestión de Inventario

Proyecto web para administrar productos, categorías y usuarios.

## Tecnologías

- Node.js + Express
- EJS + Bootstrap 5
- MySQL
- `express-validator` (validaciones)
- `express-session` (sesiones)

## Requisitos

- Node.js 18+
- MySQL 8+ (o MariaDB compatible)

## Cómo levantarlo en local

1. Instala dependencias:

```bash
npm install
```

2. Crea el archivo `.env` (puedes copiar `.env.example`) con algo como esto:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=123456
DB_NAME=project
SESSION_SECRET=softura-session-secret
AUTH_USER=admin
AUTH_PASSWORD=admin123
```

3. Asegúrate de que MySQL esté encendido.

4. Ejecuta el script de base de datos:

- `database/schema.sql`

5. Inicia el proyecto:

```bash
npm start
```

Si prefieres modo desarrollo:

```bash
npm run dev
```

6. Abre en el navegador:

- [http://localhost:3000](http://localhost:3000)

## Acceso inicial

- Usuario: `admin`
- Contraseña: `admin123`

## Qué incluye

- CRUD de productos (alta, edición, baja y búsqueda)
- CRUD de categorías
- CRUD de usuarios
- Login con sesión
- Validaciones del lado servidor
- Persistencia en MySQL

## Estructura principal

- `src/controllers/` lógica de cada módulo
- `src/routes/` rutas HTTP
- `src/models/` consultas a base de datos
- `src/views/` vistas EJS
- `database/schema.sql` script SQL

## Cobertura del requerimiento

- Pantalla principal con tabla y operaciones de alta, edición, baja y búsqueda
- Formulario con nombre, cantidad y tipo de producto
- Persistencia en MySQL
- Validación de formularios
- Proyecto listo para publicarse en repositorio Git
