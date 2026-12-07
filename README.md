# API de Productos – TechLab

API REST para administrar el catálogo de productos (CRUD) con **Node.js + Express**, base de datos **Firestore (Firebase)** y autenticación con **JWT**. Lista para desplegar en **Vercel**.

## Estructura

```
index.js                      Punto de entrada: servidor Express, CORS, body-parser, 404 y errores
src/
  config/firebase.js          Conexión a Firebase / Firestore
  models/product.model.js     Acceso a datos (Firestore)
  services/                   Lógica de negocio y validaciones
  controllers/                Reciben la petición y arman la respuesta
  routes/                     products.routes.js y auth.routes.js
  middlewares/                auth.middleware.js (JWT) y error.middleware.js (404/500)
  utils/httpError.js          Error con código HTTP + timeout para Firestore
scripts/seed.js               Carga productos iniciales
vercel.json                   Configuración de despliegue
.env.example                  Variables de entorno necesarias
```

## Endpoints

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/auth/login` | No | Recibe `{ email, password }` y devuelve un Bearer token |
| GET | `/api/products` | Sí | Lista todos los productos |
| GET | `/api/products/:id` | Sí | Devuelve un producto |
| POST | `/api/products/create` | Sí | Crea un producto `{ nombre, precio, stock, categoria?, descripcion? }` |
| PUT | `/api/products/:id` | Sí | Actualiza uno o más campos |
| DELETE | `/api/products/:id` | Sí | Elimina un producto |

Las rutas protegidas requieren el header `Authorization: Bearer <token>`.

### Códigos de error

| Código | Cuándo |
|---|---|
| 400 | JSON mal formado, faltan datos o tienen tipos inválidos |
| 401 | No se envió token, o email/contraseña incorrectos en el login |
| 403 | Token inválido o vencido |
| 404 | Ruta inexistente o producto con ese id inexistente |
| 500 | Firestore no responde o error interno |

## 1. Firebase / Firestore

1. Entrá a https://console.firebase.google.com y creá un proyecto.
2. **Compilación > Firestore Database > Crear base de datos** (modo de prueba para empezar).
3. Creá la colección `products` y un primer documento con los campos:
   - `nombre` (string), `precio` (number), `stock` (number), `categoria` (string)
4. **Configuración del proyecto > Tus apps > Web (`</>`)**: registrá una app y copiá los valores de `firebaseConfig` al `.env`.
5. Reglas: el modo de prueba vence a los 30 días. Como esta API usa el SDK web, las reglas tienen que permitir leer/escribir la colección `products` (la protección real la hace el JWT de la API). Ejemplo:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /products/{id} { allow read, write: if true; }
     }
   }
   ```

## 2. Ejecutar en local

```bash
npm install
cp .env.example .env      # completar con tus datos
npm run seed              # opcional: carga 4 productos de ejemplo
npm run start             # http://localhost:3000
```

Probá los endpoints con `requests.http` (extensión REST Client de VS Code), Postman o Thunder Client.

## 3. GitHub

```bash
git init
git add .
git commit -m "API de productos con Express, Firestore y JWT"
git branch -M main
git remote add origin https://github.com/<tu-usuario>/api-productos-techlab.git
git push -u origin main
```

El `.env` está en `.gitignore`: **nunca** se sube al repositorio.

## 4. Despliegue en Vercel (CI/CD)

1. Entrá a https://vercel.com con tu cuenta de GitHub > **Add New > Project** > importá el repositorio.
2. Framework Preset: **Other**. No hace falta build command.
3. En **Environment Variables** cargá cada variable del `.env` (FIREBASE_*, JWT_SECRET, JWT_EXPIRES_IN, ADMIN_EMAIL, ADMIN_PASSWORD, FIRESTORE_COLLECTION). No cargues `PORT`.
4. **Deploy**. Vercel te da una URL pública, por ejemplo `https://api-productos-techlab.vercel.app`.
5. A partir de ahí, cada `git push` a `main` despliega automáticamente una nueva versión (integración continua). Si cambiás una variable de entorno, hacé **Redeploy** para que tome efecto.

## 5. Pruebas finales en producción

```bash
URL=https://api-productos-techlab.vercel.app

# Login
curl -X POST $URL/auth/login -H "Content-Type: application/json" \
  -d '{"email":"admin@techlab.com","password":"TU_CLAVE"}'

# Con el token recibido
curl $URL/api/products -H "Authorization: Bearer TOKEN"
curl -X POST $URL/api/products/create -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" -d '{"nombre":"Remera","precio":90,"stock":10}'
curl -X DELETE $URL/api/products/ID -H "Authorization: Bearer TOKEN"

# Errores esperados
curl $URL/ruta-inexistente           # 404
curl $URL/api/products               # 401
curl $URL/api/products -H "Authorization: Bearer xxx"   # 403
```
