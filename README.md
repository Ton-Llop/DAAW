# GameAdvisor · Pràctica de DAAW 2026-27

GameAdvisor és el catàleg web on es poden consultar jocs i publicar valoracions. L'API d'ofertes és un projecte Spring Boot separat. Tant la fitxa de GameAdvisor com el client Next.js consulten les ofertes del mateix joc a través de l'API, fent servir el seu identificador.

| Servei | Carpeta | Adreça local |
|---|---|---|
| GameAdvisor (Express, Pug i sessions) | `gameadvisor-express/` | `http://localhost:3000` (`3002` si el `3000` està ocupat) |
| Game Offers API (Spring Boot i JWT) | `game-offers-api/` | `http://localhost:8080/game-offers-api` |
| Client d'ofertes (React i Next.js) | `offers-client-next/` | `http://localhost:3001` |
| Jenkins | [Jenkinsfile](game-offers-api/Jenkinsfile) | `http://localhost:9090` |

## Ordre d'arrencada

Arrenca els serveis en aquest ordre: MongoDB, l'API de Spring, GameAdvisor i el client Next.js. Express i Next.js també arrenquen sense l'API, però llavors la fitxa del joc mostra un avís en lloc de les ofertes i el client Next.js retorna un error en cercar. Per a la demostració n'hi ha prou amb els apartats 1 a 5. L'apartat 6 només cal per desplegar l'API a Tomcat amb Jenkins.

## 1. Arrencar MongoDB

En Windows, els exemples fan servir PowerShell, Docker Desktop, Node.js 20.19.0 o superior, Java 17 i Maven 3.9. Mongoose requereix aquesta versió mínima de Node, que pots comprovar amb `node --version`. Per al desplegament també calen Git, Java 21 per arrencar Jenkins i Tomcat 10.1. Obre cada servei en una pestanya de PowerShell i mantén obertes les del servidor i els clients.

Amb Docker Desktop en marxa, executa aquests comandaments el primer cop que creïs el contenidor de MongoDB.

```powershell
docker run -d --name daaw-mongo-local -p 127.0.0.1:27017:27017 mongo:7
docker ps --filter name=daaw-mongo-local
```

Per tornar a posar en marxa el mateix contenidor en una altra sessió, fes `docker start daaw-mongo-local`. A la columna `PORTS` ha de sortir `127.0.0.1:27017->27017/tcp`. Si només hi diu `27017/tcp`, el port és intern i cal un contenidor amb `-p`, com el de dalt. Express desa les dades a `gameadvisor` i Spring desa les ofertes a `gameoffers`.

## 2. Arrencar l'API amb Spring Boot

Des de la carpeta que conté aquest README, entra al projecte de l'API i arrenca Spring.

```powershell
cd .\game-offers-api
mvn spring-boot:run
```

La primera execució pot trigar mentre Maven descarrega les dependències. Quan aparegui `Started GameOffersApiApplication`, comprova l'accés a MongoDB des d'una altra pestanya.

```powershell
curl.exe -i --max-time 15 http://127.0.0.1:8080/game-offers-api/api/offers/game/prova
```

Amb una base nova, la resposta esperada és `200 OK` amb `[]`. Si la consulta triga i al registre de Spring hi surt `Connection refused` per al port `27017`, comprova que MongoDB estigui publicat amb `Test-NetConnection 127.0.0.1 -Port 27017`. Si el `8080` està ocupat, revisa `docker ps` i `Get-NetTCPConnection -LocalPort 8080 -State Listen` per trobar el servei que ja hi escolta.

Per executar els set tests de domini i casos d'ús pel teu compte, fes `mvn test` dins de `game-offers-api/`. No necessiten MongoDB, perquè proven els casos d'ús amb un repositori en memòria. Amb `mvn package` es genera `target/game-offers-api.war`. L'apartat de Jenkins explica com automatitzar aquest pas i desplegar el fitxer.

## 3. Carregar els jocs i obrir GameAdvisor

En una altra pestanya, entra a `gameadvisor-express/` des de l'arrel del repositori i arrenca Express.

```powershell
cd .\gameadvisor-express
npm.cmd ci
npm.cmd run seed  # Només si vols tornar a carregar les dades de mostra
npm.cmd start
```

`npm.cmd ci` instal·la les versions exactes de `package-lock.json`. Torna'l a executar després de cada `git pull` que canviï les dependències.

Executa `npm.cmd run seed` quan vulguis omplir una base de proves des de zero. El comandament esborra els jocs, usuaris i valoracions d'Express, crea set jocs amb dades de mostra i imprimeix els seus identificadors. Si ja tens dades que vols conservar, salta aquest pas.

Express espera que Mongoose es connecti a MongoDB i que el repositori d'usuaris estigui a punt abans d'obrir el port. Les sessions es desen a la mateixa base de dades, a la col·lecció `sessions`, i fan servir la connexió de Mongoose. Quan vegis `Servidor corriendo en puerto 3000...`, ja pots obrir el catàleg. Si l'arrencada acaba amb `No se pudo inicializar GameAdvisor`, comprova l'estat i el port del contenidor de MongoDB i torna a executar `npm.cmd start`.

Obre [GameAdvisor](http://localhost:3000/games). Si el navegador i `curl.exe` reben un reinici de connexió al `3000`, atura Express amb `Ctrl+C` i torna'l a arrencar amb aquests comandaments.

```powershell
$env:PORT = '3002'
npm.cmd start
```

En aquest cas, obre [GameAdvisor al port 3002](http://127.0.0.1:3002/games). El canvi de port d'Express no afecta l'adreça de l'API.

### Provar el catàleg i els permisos

1. Obre el catàleg amb la sessió tancada. Escriu `zelda` al cercador, obre una de les fitxes suggerides i consulta **Top Games**.
2. Entra amb `ana` / `ana123` i publica una valoració d'1 a 5 amb un comentari. A la fitxa pots comprovar que s'ha afegit la ressenya i que s'han actualitzat el recompte i la mitjana.
3. Tanca la sessió i entra amb `admin` / `admin123`. A la barra de dalt, prem **+ Nuevo juego**, omple el títol, el gènere, l'any i la descripció i prem **Guardar**. A la fitxa del joc de prova, prem **Editar**, canvia el títol i torna a desar-lo. Prem **Eliminar** i confirma. En tornar al catàleg, el joc de prova ja no hi ha d'aparèixer.
4. Si vols comprovar la restricció del servidor, torna a entrar amb `ana` i obre `/games/new` directament. Express ha de respondre amb `403`. També pots fer el registre amb un nom d'usuari que encara no existeixi.

Els 14 tests d'Express (domini, persistència i rutes HTTP) s'executen amb `npm.cmd test` dins de `gameadvisor-express/`. Tampoc necessiten MongoDB: els tests de rutes simulen els repositoris i fan servir els casos d'ús reals.

## 4. Crear una oferta a Postman

1. Obre Postman d'escriptori, prem **Import** i selecciona el [fitxer de la col·lecció](game-offers-api/postman/GameOffersAPI.postman_collection.json). També el pots arrossegar des de l'Explorador de Windows fins al quadre d'importació.
2. A **Collections**, selecciona **Game Offers API** i obre **Variables**. Mantén `baseUrl` a `http://localhost:8080/game-offers-api`. A `gameId`, posa l'identificador que hi ha després de `/games/` a l'adreça de la fitxa que vols provar. Si has tornat a executar el `seed`, copia el nou ID.
3. Obre cadascuna d'aquestes peticions i prem **Send**.

   | Petició | Resposta esperada |
   |---|---|
   | **1. Crear oferta SIN token** | `401`, perquè la creació demana un JWT |
   | **2. Login** | `200`. El compte de l'API és `admin` / `admin123` i la col·lecció desa el JWT a `token`. El token inclou el rol `ADMIN`, que és el que demanen la creació, la modificació i l'esborrat |
   | **3. Crear oferta CON token** | `201`. La capçalera `Location` porta l'adreça de l'oferta nova, que es pot consultar amb `GET /api/offers/{id}`. La col·lecció desa l'identificador a `offerId` |
   | **4. Crear oferta con precio negativo** | `400` amb el missatge `price no puede ser negativo` |
   | **5. Ofertas de un juego** | `200` i la llista d'ofertes del joc |
   | **6. Modificar oferta** | `200` |
   | **7. Eliminar oferta** | `204` |

4. Recarrega la fitxa a GameAdvisor per veure l'oferta. Si vols conservar-la per a la demostració, fes el pas **7** amb una altra oferta que hagis creat per provar l'esborrat.

La col·lecció crea una oferta de mostra de Steam amb un enllaç genèric. Per fer que l'enllaç apunti al joc, obre **6. Modificar oferta**, entra a **Body → raw** i canvia `store` i `url`. Per al Zelda vam fer servir `Nintendo eShop` i la fitxa oficial del joc, amb `19.99` com a preu de prova. Mantén el mateix `gameId` i la petició actualitzarà l'oferta que indica `{{offerId}}`. [Fitxa de Breath of the Wild a Nintendo](https://www.nintendo.com/es-es/Juegos/Juegos-de-Nintendo-Switch/The-Legend-of-Zelda-Breath-of-the-Wild-1173609.html)

Si Postman diu `Incorrect format`, importa el fitxer JSON des d'**Import**. Si enganxes text al quadre, hi ha d'anar el contingut del JSON. Obrir-lo des de **Files** només en mostra el contingut. [Guia d'importació de Postman](https://learning.postman.com/docs/getting-started/importing-and-exporting/importing-data/)

## 5. Veure la mateixa oferta amb Next.js

Obre una pestanya nova a l'arrel del repositori i arrenca el client.

```powershell
cd .\offers-client-next
npm.cmd ci
npm.cmd run dev
```

Obre [el client Next.js](http://localhost:3001), enganxa el mateix `gameId` i prem **Ver ofertas**. Hi ha de sortir la mateixa botiga i el mateix preu que a la fitxa de GameAdvisor. L'enllaç **Ver oferta** de la fila obre la pàgina que hagis desat a `url`.

## 6. Desplegar l'API amb Jenkins i Tomcat

### Configurar Jenkins

1. Descarrega la versió **LTS** de Jenkins en format **Generic Java package (.war)** i desa-la com a `jenkins.war`. En aquest muntatge és a Descàrregues. [Descàrrega oficial de Jenkins](https://www.jenkins.io/download/)
2. Obre PowerShell i arrenca Jenkins amb Java 21 al port `9090`.

   ```powershell
   cd "$env:USERPROFILE\Downloads"
   & 'C:\Program Files\Java\jdk-21\bin\java.exe' -jar .\jenkins.war --httpPort=9090
   ```

3. Obre [Jenkins](http://localhost:9090), introdueix la contrasenya inicial que apareix a la consola i crea l'usuari administrador. Durant l'assistent pots instal·lar els connectors suggerits. Per al pipeline cal que estiguin habilitats **Pipeline**, **Git**, **Credentials Binding** i **JUnit**.
4. A **Manage Jenkins → Tools**, afegeix aquestes instal·lacions. Desmarca **Install automatically** si ja tens Java i Maven al disc.

   | Eina | Nom al Jenkinsfile | Carpeta en aquest muntatge |
   |---|---|---|
   | JDK | `JDK17` | `C:\Program Files\Java\jdk-17` |
   | Maven | `Maven3` | `C:\Maven\apache-maven-3.9.9` |

Si l'assistent falla amb `PKIX path building failed`, revisa el primer error de la consola per trobar el connector que no s'ha pogut baixar. En aquest muntatge van quedar pendents `bouncycastle-api` i `pipeline-stage-step`. Els vam descarregar del centre oficial, vam comprovar el SHA-256 i els vam copiar amb extensió `.jpi` a `%USERPROFILE%\.jenkins\plugins` amb Jenkins aturat. Després de reiniciar Jenkins, a **Resume Installation** vam fer **Back → Select plugins to install → None → Install** per acabar l'assistent i vam comprovar l'estat a **Installed plugins**. Si Windows indica que un fitxer `.jar` està en ús, atura Jenkins abans de tocar els fitxers dels connectors. [Instal·lació manual de connectors](https://www.jenkins.io/doc/book/managing/plugins/#advanced-installation)

### Preparar Tomcat

1. Descarrega **Tomcat 10.1** amb l'opció **Core → 64-bit Windows zip** i extreu-lo. A sota es fa servir la carpeta `apache-tomcat-10.1.62` dins de la carpeta d'usuari. [Descàrrega de Tomcat 10](https://tomcat.apache.org/download-10.cgi)
2. A `conf/tomcat-users.xml`, afegeix aquestes línies just abans de `</tomcat-users>` i fora dels comentaris. Substitueix `POSA_HI_LA_TEVA_CONTRASENYA` per la clau que faràs servir a Jenkins. [Configuració de Tomcat Manager](https://tomcat.apache.org/tomcat-10.1-doc/manager-howto.html)

   ```xml
   <role rolename="manager-script"/>
   <user username="tomcat-deploy" password="POSA_HI_LA_TEVA_CONTRASENYA" roles="manager-script"/>
   ```

3. Si tens `mvn spring-boot:run` en marxa, atura'l amb `Ctrl+C` per deixar lliure el `8080`. Ara el servidor que publicarà l'API en aquest port serà Tomcat.

   ```powershell
   cd "$env:USERPROFILE\apache-tomcat-10.1.62"
   $env:JAVA_HOME = 'C:\Program Files\Java\jdk-17'
   .\bin\catalina.bat run
   ```

4. En una altra pestanya, comprova el Manager. Quan `curl.exe` ho demani, introdueix la contrasenya del fitxer XML.

   ```powershell
   curl.exe -i -u tomcat-deploy http://127.0.0.1:8080/manager/text/list
   ```

   Ha de retornar `200 OK` i un missatge que comenci amb `OK -`.

### Crear i executar el pipeline

1. A **Manage Jenkins → Credentials → System → Global credentials**, crea una credencial de tipus **Username with password** i abast **Global**. Posa `tomcat-deploy` com a usuari, la mateixa contrasenya que al fitxer de Tomcat i `tomcat-manager` com a ID. [Credencials de Jenkins](https://www.jenkins.io/doc/book/using/using-credentials/)
2. Publica el `Jenkinsfile`, el `pom.xml` i el fitxer `jenkins-settings.xml` a la branca `main` del repositori. Crea una tasca de tipus **Pipeline** amb aquests camps. Si el repositori és privat, fes servir una credencial de GitHub al camp **Credentials** del bloc Git. [Configuració d'un pipeline des de Git](https://www.jenkins.io/doc/book/pipeline/getting-started/#in-scm)

   | Camp | Valor |
   |---|---|
   | **Definition** | `Pipeline script from SCM` |
   | **SCM** | `Git` |
   | **Repository URL** | `https://github.com/Ton-Llop/DAAW.git` |
   | **Branch Specifier** | `*/main` |
   | **Script Path** | `game-offers-api/Jenkinsfile` |

3. Amb Tomcat i MongoDB en marxa, prem **Build Now** i obre la sortida de consola de l'execució. El pipeline descarrega el codi, compila amb Maven, publica els resultats de JUnit i arxiva `game-offers-api.war`. Si falla un test, Maven retorna un error i el pipeline s'atura abans de desplegar.

   Per desplegar, Jenkins executa `tomcat7:deploy-only` amb el WAR ja empaquetat. L'opció `maven.tomcat.update=true` permet actualitzar l'API si ja està desplegada. El Jenkinsfile indica l'adreça del Manager i Maven llegeix la credencial `tomcat-manager` de les variables que proporciona Jenkins. La primera execució pot trigar mentre Maven descarrega el connector de Tomcat. [Fitxer de configuració de Maven per a Jenkins](game-offers-api/jenkins-settings.xml)

4. A l'etapa **Deploy to Tomcat**, busca un missatge del Manager que comenci amb `OK -`. Quan hi surti `Finished: SUCCESS`, demana a Tomcat les ofertes d'un joc amb un ID real. Si ja hi has creat una oferta, la resposta `200` l'ha d'incloure.

   ```powershell
   $gameId = Read-Host 'ID del joc'
   curl.exe -i "http://127.0.0.1:8080/game-offers-api/api/offers/game/$gameId"
   ```

A l'execució #3, amb la versió anterior del pipeline, els tests van passar i Tomcat va retornar l'oferta del Zelda. Després de pujar canvis al codi o al Jenkinsfile, torna a llançar el pipeline i repeteix la consulta per comprovar el desplegament amb `tomcat7:deploy-only`.

## Configuració i entrega

| Projecte | Variables d'entorn |
|---|---|
| Express | `PORT`, `MONGO_URI`, `DB_NAME`, `OFFERS_API_URL`, `SESSION_SECRET` |
| Spring Boot | `MONGO_URI`, `JWT_SECRET`, `API_USER`, `API_PASSWORD`, `CORS_ORIGINS` |
| Next.js | `NEXT_PUBLIC_OFFERS_API_URL` |

Per defecte, els dos clients consulten `http://localhost:8080/game-offers-api`. Obre Next.js a `http://localhost:3001`, l'adreça que permet la configuració CORS de Spring.

