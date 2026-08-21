# 📝 INFORME DE TRABAJO INDIVIDUAL Y GRUPAL: SPRINT 3
**CURSO:** GESTIÓN DE BASE DE DATOS (GBD)
**PROYECTO:** AGROPACAYALES (Plataforma de Gestión Agrícola Web y Móvil)
**UNIDAD / PROFESOR:** JC

---

## 🏛️ Carátula del Proyecto
*   **Nombre del Proyecto:** Agropacayales - Sistema Integrado de Control de Cultivos, Inventario y Cosecha.
*   **Tecnologías de Aplicativo:** Frontend Web (React), Móvil (React Native), Backend (Spring Boot / Java Maven).
*   **Integrantes:** Equipo del Proyecto Agropacayales.
*   **Sprint:** 3 (Implementación de Esquema NoSQL y Persistencia Políglota).

---

## 1️⃣ ACTIVIDAD INDIVIDUAL: Instalación y Demostración Didáctica de MongoDB Local
> **Objetivo:** Describir paso a paso la instalación y demostración del funcionamiento de MongoDB en un entorno local utilizando Docker, VS Code y MongoDB Compass.

### Paso 1: Instalación y Despliegue de MongoDB mediante Docker
Docker es la herramienta ideal para levantar MongoDB localmente sin necesidad de instalar servicios pesados en el sistema operativo anfitrión. 

1.  **Abrir la Terminal** (PowerShell o Git Bash) y descargar la última imagen oficial de MongoDB desde Docker Hub:
    ```bash
    docker pull mongo:latest
    ```
2.  **Crear y arrancar el contenedor de MongoDB**. Configuraremos las credenciales de administrador (Root) mediante variables de entorno y mapearemos el puerto estándar `27017`:
    ```bash
    docker run -d \
      --name mongodb-local \
      -p 27017:27017 \
      -e MONGO_INITDB_ROOT_USERNAME=admin \
      -e MONGO_INITDB_ROOT_PASSWORD=mi_clave_secreta_123 \
      --restart unless-stopped \
      mongo:latest
    ```
    *   `-d`: Ejecuta el contenedor en segundo plano (detached mode).
    *   `--name`: Asigna el nombre `mongodb-local` al contenedor.
    *   `-p 27017:27017`: Mapea el puerto local `27017` al puerto del contenedor.
    *   `-e MONGO_INITDB_ROOT_USERNAME=admin`: Define el usuario root.
    *   `-e MONGO_INITDB_ROOT_PASSWORD=mi_clave_secreta_123`: Define la contraseña.
3.  **Verificar el estado del contenedor** ejecutando:
    ```bash
    docker ps
    ```
    El contenedor `mongodb-local` debe figurar con el estado `Up`.

---

### Paso 2: Conexión y Uso de MongoDB en Visual Studio Code (VS Code)
VS Code cuenta con una extensión oficial que permite administrar bases de datos NoSQL sin salir del editor de código.

1.  Ir al panel de extensiones en VS Code (`Ctrl + Shift + X`).
2.  Buscar e instalar la extensión llamada **"MongoDB for VS Code"** desarrollada por *MongoDB*.
3.  Una vez instalada, aparecerá un ícono de hoja con tres nodos en la barra lateral izquierda. Hacer clic en él.
4.  Seleccionar **"Add Connection"** y luego **"Connect with Connection String"**.
5.  Introducir la cadena de conexión que incluye las credenciales configuradas en Docker:
    ```
    mongodb://admin:mi_clave_secreta_123@localhost:27017/?authSource=admin
    ```
6.  Presionar Enter. La extensión cargará y listará las bases de datos por defecto (`admin`, `config`, `local`). Desde aquí, se pueden crear archivos "Playground" (`.mongodb.js`) para escribir scripts de prueba directamente en el editor.

---

### Paso 3: Administración Visual mediante MongoDB Compass
MongoDB Compass es la interfaz gráfica de usuario (GUI) oficial para explorar y manipular datos.

1.  **Abrir MongoDB Compass** en la computadora.
2.  En el cuadro de texto **"New Connection"**, pegar la misma cadena de conexión local:
    ```
    mongodb://admin:mi_clave_secreta_123@localhost:27017/?authSource=admin
    ```
3.  Hacer clic en el botón **"Connect"**.
4.  **Demostración de funcionamiento (Operaciones CRUD Básicas)**:
    *   **Crear Base de Datos y Colección:** Hacer clic en el botón **"+" (Create Database)**. Nombrar la base de datos como `agro_test` y la colección como `monitoreo`.
    *   **Insertar Documento (Create):** Dentro de la colección `monitoreo`, hacer clic en **Add Data** -> **Insert Document**. Escribir el siguiente documento JSON para simular un sensor:
        ```json
        {
          "parcela": "Sector A",
          "sensor": "Humedad Suelo",
          "valor": 34.2,
          "fecha": new Date()
        }
        ```
    *   **Buscar Documento (Read):** En la barra de filtrado (Filter), escribir `{ "valor": { "$gt": 30 } }` y presionar **Find**. El documento recién insertado aparecerá.
    *   **Actualizar Documento (Update):** Colocar el cursor sobre el documento, presionar el ícono de lápiz (**Edit Document**), cambiar el valor de `34.2` a `38.5` y hacer clic en **Update**.
    *   **Eliminar Documento (Delete):** Hacer clic en el ícono de basura (**Delete Document**) para borrar el registro.

---

## 2️⃣ ACTIVIDAD POR EQUIPO: Arquitectura de la Base de Datos con Persistencia Políglota
> **Objetivo:** Describir, graficar y justificar la arquitectura de persistencia para el sistema Agropacayales, fundamentando la combinación de SQL Server y MongoDB.

### Análisis Funcional del Aplicativo Web y Móvil (Agropacayales)
La plataforma gestiona dos tipos de dinámicas de negocio:
1.  **Procesos Administrativos y Transaccionales Rigurosos:** Registro de usuarios (roles de acceso), gestión del inventario de insumos agrícolas (fertilizantes, pesticidas), control de cosechas finales (peso exacto, mermas), y asignación de mano de obra (contratos de operadores y horas trabajadas).
2.  **Operaciones en Campo y Adquisición de Datos Dinámicos:** Monitoreo diario del estado fitosanitario de los cultivos (fichas de campo dinámicas que cambian según el cultivo), y captura en tiempo real de telemetría IoT de sensores (humedad del suelo, pH, luminosidad, temperatura ambiental).

### Justificación de la Persistencia Políglota
La persistencia políglota consiste en usar diferentes tecnologías de bases de datos para resolver diferentes problemas de almacenamiento dentro del mismo ecosistema de software. En Agropacayales proponemos una arquitectura híbrida:

#### A. Relacional (SQL Server) - *El Corazón Transaccional*
Se mantiene para las tablas maestras y operaciones que requieren estricto cumplimiento **ACID** (Atomicidad, Consistencia, Aislamiento y Durabilidad):
*   **Control Financiero e Inventario (`insumos`, `movimiento_insumos`):** El stock de insumos no puede alterarse sin una transacción controlada. Si sale un fertilizante, el stock debe reducirse exactamente en el mismo paso para evitar inconsistencias.
*   **Personal y Pagos (`usuarios`, `asignacion_cabecera`, `asignacion_detalle`):** Se requiere el uso de llaves foráneas rígidas para asegurar la integridad referencial de qué operador trabajó en qué actividad y cuántas horas se le deben pagar.
*   **Cosechas (`harvest` y `harvest_planting_cycle`):** Datos que exigen auditorías numéricas precisas.

#### B. Documental NoSQL (MongoDB) - *La Flexibilidad en Campo e IoT*
Se introduce para almacenar los datos semiestructurados y de alta velocidad:
1.  **Fichas de Campo (`fichas_campo`):** Cada tipo de cultivo requiere un seguimiento fitosanitario diferente. 
    *   *Ejemplo:* Para un cultivo de **Uva**, al supervisor le interesa registrar dinámicamente los "Grados Brix" (azúcar del racimo) y el "Estado de la malla antipájaros".
    *   *Ejemplo:* Para un cultivo de **Arándano**, le interesa medir el "pH del sustrato de fibra de coco" y la "Densidad foliar".
    *   En SQL Server, esto obligaría a crear una tabla gigante llena de valores `NULL` o recurrir al lento patrón *EAV (Entity-Attribute-Value)*. En MongoDB, el campo `observaciones_dinamicas` almacena un documento flexible que contiene solo lo relevante para ese cultivo en específico.
2.  **Logs de Telemetría IoT (`telemetria_sensores`):** Los sensores instalados en las parcelas envían lecturas de forma continua (cada 5 o 10 minutos). Insertar esta inmensa cantidad de registros planos en SQL Server ralentizaría las consultas transaccionales de inventario. MongoDB maneja altas tasas de escritura de manera eficiente y permite archivar fácilmente logs antiguos.

---

### Gráfico de Arquitectura del Sistema
El siguiente diagrama detalla cómo fluyen las peticiones desde los clientes (Web y Móvil) a través del Backend de Spring Boot y cómo este deriva los datos al motor de base de datos correspondiente:

```mermaid
graph TD
    %% Clientes
    subgraph Clientes ["Capa de Cliente (Interfaces)"]
        Mobile["📱 App Móvil (React Native)<br>Supervisores / Operadores"]
        Web["💻 App Web (React.js)<br>Administradores / Analistas"]
    end

    %% Backend
    subgraph Servidor ["Servidor de Aplicación"]
        API["☕ Spring Boot Backend API Gateway"]
        Auth["Módulo Seguridad JWT"]
        JPA["Spring Data JPA (Relacional)"]
        MongoTemplate["Spring Data MongoDB (NoSQL)"]
    end

    %% Base de datos
    subgraph Persistencia ["Persistencia Políglota"]
        SQL[("🛢️ SQL Server<br>(Base de Datos Relacional)")]
        NoSQL[("🍃 MongoDB Atlas<br>(Base de Datos Documental)")]
    end

    %% Relaciones
    Mobile -->|Consultas HTTP / JSON| API
    Web -->|Consultas HTTP / JSON| API
    API --> Auth
    API --> JPA
    API --> MongoTemplate
    
    JPA -->|Transacciones ACID / Relacionales| SQL
    MongoTemplate -->|Estructuras Flexibles / Logs / IoT| NoSQL

    %% Anotaciones de contenido en DB
    subgraph Datos_SQL ["Tablas de SQL Server"]
        SQL_T["• usuarios<br>• parcelas<br>• insumos<br>• cultivos<br>• asignacion_cabecera / detalle<br>• harvest / harvest_detail"]
    end
    subgraph Datos_NoSQL ["Colecciones de MongoDB"]
        NoSQL_C["• fichas_campo (Estructura Flexible)<br>• telemetria_sensores (Logs IoT)"]
    end
    
    SQL -.-> Datos_SQL
    NoSQL -.-> Datos_NoSQL

    %% Estilos de colores Sleek Dark Mode
    style Mobile fill:#1F2937,stroke:#3B82F6,stroke-width:2px,color:#fff
    style Web fill:#1F2937,stroke:#3B82F6,stroke-width:2px,color:#fff
    style API fill:#065F46,stroke:#10B981,stroke-width:2px,color:#fff
    style Auth fill:#065F46,stroke:#10B981,stroke-width:1px,color:#fff
    style JPA fill:#0F172A,stroke:#F59E0B,stroke-width:1px,color:#fff
    style MongoTemplate fill:#0F172A,stroke:#10B981,stroke-width:1px,color:#fff
    style SQL fill:#1E3A8A,stroke:#3B82F6,stroke-width:3px,color:#fff
    style NoSQL fill:#022C22,stroke:#10B981,stroke-width:3px,color:#fff
    style Datos_SQL fill:#334155,stroke:#475569,color:#fff
    style Datos_NoSQL fill:#14532D,stroke:#166534,color:#fff
```

---

## 3️⃣ ESCENARIOS DE IMPLEMENTACIÓN LOCAL Y NUBE DE BASE DE DATOS
> **Objetivo:** Identificar en qué escenarios se recomienda una implementación local vs. en la nube (MongoDB Atlas) justificando con ejemplos prácticos.

### Matriz Comparativa de Criterios

| Criterio | Implementación Local (Docker / On-Premise) | Implementación en la Nube (MongoDB Atlas) |
| :--- | :--- | :--- |
| **Costo** | Gratuito en desarrollo; requiere hardware propio en prod. | Pago por uso (M0 es gratis para pruebas). |
| **Disponibilidad** | Depende de la red local y energía del servidor. | 99.9% de SLA garantizado por infraestructura multi-zona. |
| **Escalabilidad** | Compleja de configurar manualmente (sharding). | Horizontal y vertical con 1 clic (Auto-scaling). |
| **Mantenimiento** | Alta carga (parches, backups, seguridad de red). | Cero mantenimiento (Totalmente administrado por MongoDB). |
| **Dependencia de Internet**| Ninguna. Funciona 100% en redes internas cerradas. | Total. Requiere conexión permanente a internet. |

---

### Escenarios Recomendados con Ejemplos Prácticos

#### 🛡️ Escenario 1: Cuándo implementar MongoDB de forma LOCAL (Edge Farm Gateways)
Se recomienda la instalación local en entornos de **desarrollo**, de **pruebas de software**, o en **nodos de borde (Edge Computing)** donde la conectividad a Internet es nula o inestable.

*   **Caso Práctico en Agropacayales (Nodo de Borde en Campo):**
    Imaginemos una de las parcelas de Agropacayales ubicada en una zona rural andina o de la selva profunda donde la señal celular (3G/4G/5G) es intermitente o inexistente. 
    *   **Solución:** Instalamos un servidor local de bajo costo (como una mini-PC industrial o una Raspberry Pi 4) con Docker levantando un contenedor local de MongoDB en la caseta de control de riego del campo. 
    *   Los sensores IoT envían datos directamente a esta base de datos local a través de una red LoRaWAN privada (sin costo de internet). Los supervisores registran sus fichas de campo desde su celular conectándose al Wi-Fi de la caseta de control. 
    *   Una vez al día (o cuando se activa una antena satelital temporal), un proceso automatizado sincroniza la base de datos MongoDB local con la nube de MongoDB Atlas.

---

#### ☁️ Escenario 2: Cuándo implementar MongoDB en la NUBE (MongoDB Atlas)
Se recomienda utilizar MongoDB Atlas para los entornos de **producción**, cuando se requiere **alta disponibilidad global**, **backups automatizados** y herramientas integradas de **analítica de datos**.

*   **Caso Práctico en Agropacayales (Panel de Control y Alertas Centralizadas):**
    El Gerente Agrícola y los ingenieros agrónomos necesitan acceder a la plataforma desde la oficina central en Lima o desde sus hogares para monitorear el estado fitosanitario de todas las parcelas y recibir alertas tempranas de plagas en tiempo real.
    *   **Solución:** Al hospedar la base de datos en MongoDB Atlas (AWS, Azure o GCP), la aplicación móvil y el panel web consultan directamente una base de datos distribuida en la nube. 
    *   Atlas se encarga automáticamente de replicar la información (Replica Sets) en tres servidores diferentes. Si uno falla, otro toma el control en milisegundos sin caída del servicio.
    *   Además, se hace uso de **Atlas Charts** para crear tableros visuales interactivos de tendencias de humedad del suelo, facilitando la toma de decisiones sobre planes de riego semanales.

---

## 4️⃣ IMPLEMENTACIÓN DEL ESQUEMA EN MONGODB ATLAS Y GUION DE VIDEO
> **Objetivo:** Describir paso a paso la implementación del esquema fitosanitario y de telemetría en MongoDB Atlas, adjuntar los scripts reales y detallar la pauta didáctica para la grabación del video explicativo.

### Paso a paso: Creación de la BD en MongoDB Atlas
1.  **Registrarse / Iniciar Sesión:** Entrar a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) y crear una cuenta gratuita.
2.  **Crear un Clúster:** Seleccionar la opción de clúster **M0 (Shared/Free Tier)**. Elegir el proveedor de nube de preferencia (se sugiere **AWS**) y una región cercana (ej. `us-east-1` N. Virginia). Asignarle un nombre al clúster (ej. `ClusterAgro`).
3.  **Configurar Seguridad de Acceso de Base de Datos:**
    *   Crear un usuario de base de datos con permisos de lectura y escritura (ej. Usuario: `agro_user`, Contraseña: `SecurePassword2026`).
4.  **Configurar Seguridad de Red (Network Access):**
    *   Agregar una regla de IP. Para propósitos del proyecto académico, se puede agregar la IP `0.0.0.0/0` (permitir conexiones desde cualquier ubicación) o configurar la IP pública actual de desarrollo.
5.  **Obtener Cadena de Conexión:** Hacer clic en el botón **Connect** -> **Drivers**, seleccionar Node.js/Java y copiar la cadena de conexión URI proporcionada. Deberá verse similar a:
    ```
    mongodb+srv://agro_user:SecurePassword2026@clusteragro.abcde.mongodb.net/?retryWrites=true&w=majority
    ```

---

### Scripts Utilizados en el Sprint 3
Los scripts reales que definen las reglas de validación de esquemas (JSON Schema), insertan datos agrícolas realistas y realizan análisis con tuberías de agregación avanzada se han estructurado en archivos separados dentro de la carpeta `mongodb_scripts/`:

1.  **Validación de Esquema e Integridad (`schema_validation.js`):** Define las reglas para la colección de fichas de campo (con validaciones de tipos, campos obligatorios y enums para etapas fenológicas y estado fitosanitario) y para la colección de telemetría IoT.
    *   *Ubicación del archivo:* [schema_validation.js](file:///c:/Users/anacr/OneDrive/Imágenes/Desktop/correccion/mongodb_scripts/schema_validation.js)
2.  **Inserción de Datos de Prueba (`insert_data.js`):** Carga 5 registros con escenarios reales de cultivos peruanos (Maíz, Espárrago con estrés hídrico, Arándano con infestación de araña roja, Uva de mesa en maduración y Palto Has).
    *   *Ubicación del archivo:* [insert_data.js](file:///c:/Users/anacr/OneDrive/Imágenes/Desktop/correccion/mongodb_scripts/insert_data.js)
3.  **Consultas y Análisis de Datos (`queries.js`):** Contiene consultas avanzadas de filtrado e incluye dos tuberías de agregación para calcular promedios de temperatura/humedad por cultivo y obtener la lectura más reciente de humedad del suelo de cada parcela.
    *   *Ubicación del archivo:* [queries.js](file:///c:/Users/anacr/OneDrive/Imágenes/Desktop/correccion/mongodb_scripts/queries.js)

---

---

## 👥 DISTRIBUCIÓN DE ENTREGAS POR INTEGRANTE (3 MIEMBROS)
Para asegurar que todo el equipo obtenga la máxima nota, se recomienda distribuir los entregables y las cargas individuales de la siguiente manera:

### 1. Ana Felix (Tú) - Líder de Implementación y NoSQL
*   **Qué sube al aula virtual:**
    1.  **Informe de Sprint 3 Completo:** (Este documento en formato PDF/Word) que incluye todas las secciones grupales e individuales.
    2.  **Actividad Individual (Paso 1, 2 y 3):** Con sus capturas de pantalla de MongoDB Compass y Docker ejecutándose en su propia PC.
    3.  **Scripts de la Base de Datos NoSQL:** La carpeta `mongodb_scripts/` comprimida con los archivos `schema_validation.js`, `insert_data.js` y `queries.js`.
    4.  **Enlace al Video Grupal:** Link de YouTube o Google Drive del video demostrativo de 10 minutos.

### 2. Alex Huapaya - Administrador de Cloud & DevOps
*   **Qué sube al aula virtual:**
    1.  **Informe de Sprint 3 Completo.**
    2.  **Actividad Individual (Paso 1, 2 y 3):** Con sus propias capturas de pantalla de Docker y VS Code en su máquina.
    3.  **Configuración de Atlas:** Captura de pantalla del Panel de Control de MongoDB Atlas donde se vea su clúster activo, las métricas de red y el usuario de la base de datos `agro_user`.
    4.  **Enlace al Video Grupal.**

### 3. Hugo Fernández - Arquitecto y Modelador Relacional/NoSQL
*   **Qué sube al aula virtual:**
    1.  **Informe de Sprint 3 Completo.**
    2.  **Actividad Individual (Paso 1, 2 y 3):** Con sus capturas individuales del CRUD local en su PC.
    3.  **Diagrama de Arquitectura Políglota:** El diagrama en formato PNG/PDF del flujo de persistencia políglota para el informe.
    4.  **Enlace al Video Grupal.**

---

## 📹 GUION DETALLADO DEL VIDEO DEMOSTRATIVO POR INTEGRANTES (Máx. 10 Minutos)

### 👤 PARTE 1: Hugo Fernández (Minuto 0:00 a 3:15)
*   **Tema:** Introducción, Explicación del Proyecto y Justificación de Persistencia Políglota.
*   **Acciones en pantalla:** Mostrar diapositivas con la carátula, nombres del equipo y el **Gráfico de Arquitectura Mermaid** de persistencia políglota.
*   **Guion de lo que debe decir:**
    > *"Buenos días profesor, mi nombre es Hugo Fernández. En esta oportunidad, nuestro grupo va a exponer el esquema de base de datos para el proyecto **Agropacayales**, una plataforma web y móvil que optimiza la gestión de cultivos, inventarios de insumos y asignación de mano de obra en campo.*
    > 
    > *Como equipo, hemos propuesto una **arquitectura de persistencia políglota** porque nuestro sistema maneja dos tipos de información muy distintos. Por un lado, tenemos los procesos transaccionales tradicionales como el registro de usuarios, las horas trabajadas en las asignaciones de operadores, el inventario riguroso de insumos y el pesaje final de la cosecha. Para estos procesos utilizamos **SQL Server**, ya que su consistencia ACID asegura que no ocurran descuadres financieros.*
    > 
    > *Por otro lado, para el monitoreo fitosanitario y la telemetría de sensores en tiempo real de las parcelas, SQL Server resulta muy rígido e ineficiente. Es aquí donde implementamos **MongoDB** en la nube de Atlas. En este video, mis compañeros explicarán cómo se implementó este esquema y cómo procesamos estos datos dinámicos. Doy pase a mi compañero Alex Huapaya."*

---

### 👤 PARTE 2: Alex Huapaya (Minuto 3:15 a 6:30)
*   **Tema:** Escenarios Local vs Nube y Demostración de MongoDB Atlas.
*   **Acciones en pantalla:** Navegador web mostrando el clúster en MongoDB Atlas. Mostrar la pestaña "Database Access" (usuarios), "Network Access" (IPs habilitadas) y el botón de conexión. Luego abrir MongoDB Compass conectado al clúster de Atlas.
*   **Guion de lo que debe decir:**
    > *"Gracias, Hugo. Mi nombre es Alex Huapaya. Yo les hablaré sobre cuándo usar MongoDB de forma local y cuándo en la nube, y les mostraré la configuración del clúster.*
    > 
    > *Para Agropacayales, el escenario **Local** con Docker es fundamental en el desarrollo y para las parcelas rurales sin conectividad. Si no hay señal celular, un servidor de borde local con Docker acumula los registros de los sensores de humedad y los sincroniza cuando hay conexión. Sin embargo, para **Producción**, implementamos **MongoDB Atlas** en la nube de AWS.*
    > 
    > *Como pueden ver en mi pantalla, aquí tenemos nuestro clúster M0 activo en MongoDB Atlas. Hemos configurado la seguridad creando un usuario de base de datos llamado `agro_user` con permisos de lectura y escritura. En el acceso de red, habilitamos temporalmente la IP `0.0.0.0/0` para que todo el equipo pueda conectarse desde sus hogares. Copiamos esta URI de conexión de Atlas y la importamos en MongoDB Compass, permitiéndonos administrar remotamente la base de datos de manera gráfica y segura. Ahora doy el pase a mi compañera Ana Felix."*

---

### 👤 PARTE 3: Ana Felix (Minuto 6:30 a 10:00)
*   **Tema:** Reglas de validación, Inserción de Datos Reales y Ejecución de Consultas con Aggregations.
*   **Acciones en pantalla:** Mostrar VS Code con los scripts `schema_validation.js`, `insert_data.js` y `queries.js`. Ejecutar los comandos en la terminal integrada para poblar la base de datos y mostrar los resultados JSON generados. Finalmente, mostrar las colecciones creadas en Compass.
*   **Guion de lo que debe decir:**
    > *"Gracias, Alex. Mi nombre es Ana Felix, y yo explicaré la implementación del esquema fitosanitario y la analítica en MongoDB.*
    > 
    > *En el archivo `schema_validation.js`, definimos las reglas de validación en JSON Schema para nuestra colección `fichas_campo`. Como observan, validamos datos estrictos como los IDs relacionados de SQL Server (`cultivo_id`, `usuario_id`), pero mantenemos la flexibilidad usando el objeto `observaciones_dinamicas`. Esto nos permite agregar grados Brix para uvas o niveles de ácaros para arándanos sin cambiar la estructura.*
    > 
    > *Procederé a ejecutar el script `insert_data.js` en nuestra consola para simular registros agrícolas peruanos reales... Como ven, la inserción ha sido exitosa en el clúster remoto. Ahora, ejecutando `queries.js`, mostramos el potencial de MongoDB:*
    > 
    > *Primero, filtramos rápidamente las fichas de campo en estado 'Crítico', identificando una plaga de Araña Roja en los arándanos. Segundo, ejecutamos un Aggregation Pipeline que promedia la humedad y temperatura por parcela utilizando los logs de sensores. Esto nos permite saber, en tiempo real, qué cultivos necesitan una orden de riego inmediata en SQL Server.*
    > 
    > *Concluimos que la persistencia políglota es la mejor opción para Agropacayales: mantiene el sistema ordenado, rápido y preparado para operar tanto en oficinas administrativas como en medio de los campos de cultivo. Muchas gracias."*

