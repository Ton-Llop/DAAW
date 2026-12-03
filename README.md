# GameAdvisor — Práctica DAAW 2026-27

| Carpeta | Parte | Tecnología | Puerto |
|---|---|---|---|
| `gameadvisor-express/` | 1 (+3.3) | Node.js, Express 5, Pug, MongoDB, sesiones | 3000 |
| `game-offers-api/` | 2 y 3 | Spring Boot 3, Spring Data MongoDB, Spring Security, JWT, Jenkins | 8080 (Tomcat) |
| `offers-client-next/` | 4 | React 19 + Next.js 15 | 3001 |

## Requisitos
- MongoDB en `localhost:27017` (o `docker run -d --name daaw-mongo -p 27017:27017 mongo:7`)
- Node.js 20+
- JDK 17 + Maven 3.9, Apache Tomcat 10.1 (Spring Boot 3 usa `jakarta.*`, Tomcat 9 no sirve)

## Puesta en marcha

### 1. Game Offers API
```bash
cd game-offers-api
mvn test          # 6 tests (dominio + casos de uso, sin necesidad de MongoDB)
mvn package       # genera target/game-offers-api.war
```
Copiar el WAR a `TOMCAT/webapps/` (o dejar que lo despliegue Jenkins). Queda en
`http://localhost:8080/game-offers-api`. Alternativa sin Tomcat: `mvn spring-boot:run` → misma URL.

Variables configurables (ver `application.properties`): `MONGO_URI`, `JWT_SECRET`, `API_USER`, `API_PASSWORD`, `CORS_ORIGINS`.
Usuario por defecto de la API: `admin` / `admin123`.

Pruebas con Postman: importar `game-offers-api/postman/GameOffersAPI.postman_collection.json`.

### 2. GameAdvisor (Express)
```bash
cd gameadvisor-express
npm install
npm run seed      # crea admin/admin123, ana/ana123, 7 juegos y reviews; imprime los IDs de los juegos
npm start         # http://localhost:3000
npm test          # tests de dominio
```
Variables: `PORT`, `MONGO_URI`, `DB_NAME`, `OFFERS_API_URL` (por defecto `http://localhost:8080/game-offers-api`), `SESSION_SECRET`.

Para ver ofertas en la ficha de un juego: hacer login en la API, y `POST /api/offers` con el `gameId` que imprimió el seed.

### 3. Jenkins
1. Subir el repositorio completo de DAAW a Git. El `pom.xml` y el `Jenkinsfile` están en `game-offers-api/`.
2. En Jenkins: *Tools* → Maven `Maven3`, JDK `JDK17`; *Credentials* → usuario/contraseña con id `tomcat-manager`
   (usuario de Tomcat con rol `manager-script` en `tomcat-users.xml`).
3. Crear un *Pipeline* con "Pipeline script from SCM", apuntar al repositorio Git y poner
   `game-offers-api/Jenkinsfile` en *Script Path*.

Etapas: Checkout → Compile → Test (publica JUnit) → Package WAR → Deploy (Tomcat Manager `/manager/text/deploy`).
Si un test falla, `mvn test` devuelve error, la etapa falla y el despliegue no se ejecuta.

### 4. Cliente Next.js
```bash
cd offers-client-next
npm install
npm run dev       # http://localhost:3001
```
Variable: `NEXT_PUBLIC_OFFERS_API_URL` (por defecto `http://localhost:8080/game-offers-api`).
