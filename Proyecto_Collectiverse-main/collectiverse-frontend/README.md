# Collectiverse – Frontend (Angular)

Frontend que consume el backend Spring Boot de `../collectiverse` (con **Spring Security / HTTP Basic**).

## Cómo ejecutarlo

1. **Backend** (puerto 8080):
   ```bash
   cd collectiverse
   ./gradlew bootRun
   ```
2. **Frontend** (puerto 4200):
   ```bash
   cd collectiverse-frontend
   npm install
   npm start
   ```
3. Abrir http://localhost:4200

**Conexión:** el front llama a `/api/...` en su propio origen y `ng serve` lo redirige a
`http://localhost:8080` (`proxy.conf.json`). No hay CORS ni URLs de Codespaces que actualizar.
Para producción, define `apiUrl` en `src/environments/environment.ts`.

## Vistas

| Vista | Ruta | Endpoints | Acceso |
|---|---|---|---|
| Publicaciones (listar, filtrar por usuario/tipo) | `/publicaciones` | `GET /api/publication`, `/product`, `/product-image`, `/category`, `/collection` | Pública |
| Publicar (producto + imágenes + publicación) | `/publicar` | `POST /api/product`, `/api/product-image`, `/api/publication` | Requiere login |
| Mi cuenta (login, registro, perfil y mis publicaciones) | `/cuenta` | `POST /api/auth/register`, `GET /api/me` | Pública |

## Autenticación

El backend es stateless con **HTTP Basic**. El login valida las credenciales con `GET /api/me` y guarda
`usuario:clave` (base64) en `sessionStorage`; `core/auth.interceptor.ts` agrega `Authorization: Basic …`
a cada llamada y cierra la sesión si el backend responde 401. El usuario de las publicaciones y productos
sale de la sesión, **no** del body.

## Límites conocidos del backend (el front los compensa)

- `GET /api/product` y `/api/publication` devuelven solo ids: el front cruza productos, categorías,
  colecciones e imágenes para mostrar nombres y galería.
- No hay endpoints de búsqueda: los filtros por usuario y tipo se aplican en el cliente.
- Las imágenes se crean con una llamada aparte a `/api/product-image` tras crear el producto.
- Debe haber al menos una categoría en la base de datos para poder publicar.

## Estructura

```
src/app/
├── core/     # api.ts, models.ts, auth.service.ts, auth.interceptor.ts, auth.guard.ts, *.service.ts
├── pages/    # publicaciones, publicar, cuenta
└── shared/   # publication-card
```
