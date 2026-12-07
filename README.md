# Proyecto final Node.js · TechLab

API REST para que la tienda oficial de un cliente administre su catálogo de productos (crear, leer, actualizar y eliminar). Tiene una arquitectura en capas, persiste los datos en **Cloud Firestore** de [Firebase](https://firebase.google.com/), protege las rutas con **JWT** y está desplegada en **Vercel**.

🌐 **URL pública:** https://backnodejst.vercel.app

| | |
|---|---|
| 🖥️ Panel web para probarla | https://backnodejst.vercel.app/ |
| ✅ Estado de la API | https://backnodejst.vercel.app/api |

## 📌 Descripción

API REST construida con Node.js y Express para manejar productos y usuarios.
Incluye:

- Arquitectura en capas: rutas → controladores → servicios → modelos.
- Persistencia en Firestore (colecciones `products` y `users`).
- Autenticación con JWT (Bearer Token) y middleware que protege las rutas.
- Contraseñas de usuarios guardadas con hash (`scrypt`), nunca en texto plano.
- Validación de datos de productos y usuarios (tipos, campos obligatorios, formato de email).
- Manejo centralizado de errores: 400, 401, 403, 404 y 500.
- CORS configurable para los frontends de la empresa.
- Panel web simple y colección de Postman para probarla.

## 🗂️ Estructura

```
index.js                      Servidor Express: CORS, body-parser, rutas, 404 y errores
src/
  config/firebase.js          Conexión a Firebase / Firestore
  routes/                     products.routes.js · auth.routes.js · users.routes.js
  controllers/                Reciben la petición y arman la respuesta
  services/                   Lógica de negocio y validaciones
  models/                     Acceso a Firestore (productos y usuarios)
  middlewares/                auth.middleware.js (JWT) · error.middleware.js (404 / errores)
  utils/                      httpError.js (errores + timeout) · password.js (hash)
  views/home.js               Panel web servido en "/"
scripts/seed.js               Carga productos iniciales
postman_collection.json       Colección de Postman con todas las pruebas
requests.http                 Las mismas pruebas para REST Client (VS Code)
vercel.json                   Configuración de despliegue
.env.example                  Variables de entorno necesarias
```

## ⚙️ Ejecutar localmente

Clonar el proyecto

```bash
  git clone https://github.com/juanlozano77/<nombre-del-repo>.git
```

Acceder al directorio e instalar dependencias

```bash
  cd <nombre-del-repo>
  npm install
```

Configurar las variables de entorno: copiar `.env.example` como `.env` y completarlo

```bash
  PORT=3000
  CORS_ORIGIN=                      # URLs permitidas separadas por coma (vacío = cualquiera)

  # Firebase (Configuración del proyecto > Tus apps > App web)
  FIREBASE_API_KEY=
  FIREBASE_AUTH_DOMAIN=
  FIREBASE_PROJECT_ID=
  FIREBASE_STORAGE_BUCKET=
  FIREBASE_MESSAGING_SENDER_ID=
  FIREBASE_APP_ID=
  FIRESTORE_COLLECTION=products
  FIRESTORE_USERS_COLLECTION=users

  # JWT
  JWT_SECRET=                       # texto largo y aleatorio
  JWT_EXPIRES_IN=1h

  # Usuario administrador
  ADMIN_EMAIL=prueba@gmail.com  
  ADMIN_PASSWORD=Talento2026
```

Cargar productos de ejemplo (opcional) y ejecutar

```bash
  npm run seed
  npm run start
```

Queda disponible en http://localhost:3000 (panel web) y http://localhost:3000/api.

## 🚧 Endpoints

> 🔒 = requiere el header `Authorization: Bearer <token>`. El token se obtiene en el login.

### 🔐 Auth

#### Login
**POST** `/auth/login`
Valida al usuario y devuelve un Bearer Token (vence en 1 h). Acepta al administrador definido en el `.env` y a los usuarios registrados en Firestore.

**Body (JSON):**
```json
{
  "email": "admin@techlab.com",
  "password": "tu_clave"
}
```

**Respuesta 200:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "type": "Bearer",
  "expiresIn": "1h",
  "user": { "email": "admin@techlab.com", "username": "admin", "role": "admin" }
}
```

---

### 📦 Products

#### Listar productos 🔒
**GET** `/api/products`
Devuelve todos los productos.

---

#### Obtener un producto 🔒
**GET** `/api/products/:id`
Devuelve el producto con el ID indicado (404 si no existe).

---

#### Crear producto 🔒
**POST** `/api/products/create`
Crea un nuevo producto. `nombre`, `precio` y `stock` son obligatorios.

**Body (JSON):**
```json
{
  "nombre": "Camisa manga larga",
  "precio": 150,
  "stock": 19,
  "categoria": "Camisas",
  "descripcion": "Algodón, talle M"
}
```

---

#### Actualizar producto 🔒
**PUT** `/api/products/:id`
Actualiza uno o más campos del producto.

**Body (JSON):**
```json
{
  "precio": 165,
  "stock": 12
}
```

---

#### Eliminar producto 🔒
**DELETE** `/api/products/:id`
Elimina el producto con el ID indicado.

---

### 🚻 Users

#### Crear usuario 🔒
**POST** `/api/users/create`
Registra un nuevo usuario (la contraseña se guarda con hash). Solo un usuario autenticado puede crear otros, para que nadie ajeno pueda registrarse y modificar el catálogo.

**Body (JSON):**
```json
{
  "username": "maria",
  "email": "maria@techlab.com",
  "password": "clave123"
}
```

## ⚠️ Códigos de error

Todas las respuestas de error tienen la forma `{ "error": "mensaje", "details": [...] }`.

| Código | Cuándo |
|---|---|
| 400 | JSON mal formado, faltan campos, tipos inválidos, email inválido o ya registrado |
| 401 | No se envió token, o email/contraseña incorrectos |
| 403 | Token inválido o vencido |
| 404 | Ruta inexistente o producto inexistente |
| 500 | Firestore no responde (timeout) o error interno |

## 🔥 Configuración de Firebase

1. En https://console.firebase.google.com crear un proyecto.
2. **Firestore Database > Crear base de datos**.
3. Crear la colección `products` con un primer documento: `nombre` (string), `precio` (number), `stock` (number), `categoria` (string). La colección `users` se crea sola con el primer registro.
4. **Configuración del proyecto > Tus apps > Web (`</>`)**: copiar los valores de `firebaseConfig` al `.env`.
5. Reglas: el modo de prueba vence a los 30 días. Como la API usa el SDK web, las reglas deben permitir acceso a ambas colecciones (la protección la hace el JWT de la API):
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /products/{id} { allow read, write: if true; }
       match /users/{id}    { allow read, write: if true; }
     }
   }
   ```
   > Para un entorno real conviene usar `firebase-admin` con una cuenta de servicio y cerrar las reglas por completo.

## 🚀 Despliegue en Vercel (CI/CD)

1. Subir el proyecto a GitHub (el `.env` está en `.gitignore` y nunca se sube).
2. En https://vercel.com: **Add New > Project** > importar el repositorio. Framework: **Other**.
3. En **Environment Variables** cargar todas las variables del `.env`, excepto `PORT`.
4. **Deploy**. Cada `git push` a `main` despliega automáticamente una nueva versión.
5. Si se cambia una variable de entorno: **Deployments > ⋯ > Redeploy**.

## 🧪 Pruebas

### Panel web
Entrar a https://backnodejst.vercel.app/, iniciar sesión y listar, crear, editar o eliminar productos. Los errores se muestran con su código de estado.

### Postman
1. **Import** > `postman_collection.json`.
2. En la colección, pestaña **Variables**: completar `email` y `password` del administrador.
3. Clic derecho en la colección > **Run collection**. Se ejecutan 16 pedidos, en orden:
   - **Login:** guarda el token automáticamente.
   - **CRUD de productos:** crea un producto, lo consulta, lo actualiza, lo elimina y verifica que ya no exista.
   - **Usuarios:** registra un usuario, inicia sesión con él y prueba el email duplicado y los datos inválidos.
   - **Errores:** 404, 401, 403 y 400.

   Cada pedido verifica el código de estado esperado.

### PowerShell

```powershell
$url = "https://backnodejst.vercel.app"
$r = Invoke-RestMethod -Method Post -Uri "$url/auth/login" -ContentType "application/json" -Body '{"email":"TU_MAIL","password":"TU_CLAVE"}'
$h = @{Authorization = "Bearer $($r.token)"}

Invoke-RestMethod -Uri "$url/api/products" -Headers $h
Invoke-RestMethod -Method Post -Uri "$url/api/products/create" -Headers $h -ContentType "application/json" -Body '{"nombre":"Remera","precio":90,"stock":10}'
```

## 💻 Tecnologías

- [Node.js](https://nodejs.org)
- [Express](https://expressjs.com)
- [Firebase / Cloud Firestore](https://firebase.google.com/products/firestore)
- [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken)
- [cors](https://github.com/expressjs/cors) · [body-parser](https://github.com/expressjs/body-parser) · [dotenv](https://github.com/motdotla/dotenv)
- [Vercel](https://vercel.com)

## 👤 Autor

- [Juan Lozano](https://github.com/juanlozano77)
