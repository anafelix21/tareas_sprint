# ☁️ MANUAL DE DESPLIEGUE EN LA NUBE - TCC (TALLER DE CLOUD COMPUTING)
**ACTIVIDAD EN EQUIPO:** Aprovisionamiento y Despliegue de Aplicación Web en AWS (EC2 + MongoDB + Spring WebFlux + Angular)
**PROFESOR / UNIDAD:** LM
**PROYECTO:** Agropacayales (Módulo de Monitoreo de Parcelas)
**RAMA DE GIT:** `tcc_despliegue`

---

## 🏛️ CARÁTULA Y DETALLES DE LA ACTIVIDAD
*   **Curso:** Taller de Cloud Computing (TCC) - Sprint 2.
*   **Plataforma de Nube Elegida:** AWS (Amazon Web Services).
*   **Servicios Utilizados:** Amazon EC2 (Elastic Compute Cloud) para el cómputo y hosting de contenedores Docker.
*   **Arquitectura Desplegada:**
    *   **Base de Datos NoSQL:** MongoDB (Contenedor oficial con volumen persistente).
    *   **Backend Reactivo:** Spring WebFlux (Java 17, ejecutándose en el puerto `8080`).
    *   **Frontend SPA:** Angular (servido en Nginx en el puerto `80` para producción).
*   **Integrantes:**
    1.  Hugo Fernández (Arquitectura de Nube)
    2.  Alex Huapaya (DevOps / Aprovisionamiento AWS)
    3.  Ana Felix (Desarrollo WebFlux / Pruebas Postman)

---

## 1️⃣ PASO A PASO: APROVISIONAMIENTO EN AWS (EC2)

### Paso 1.1: Crear Instancia EC2 en la Consola de AWS
1.  Ingresar a la consola de AWS (a través de AWS Academy o cuenta propia).
2.  Ir al servicio **EC2** y hacer clic en **Launch Instance** (Lanzar Instancia).
3.  Configurar los siguientes parámetros:
    *   **Name:** `agropacayales-tcc-server`
    *   **OS (AMI):** Ubuntu 22.04 LTS (Free Tier Eligible).
    *   **Instance Type:** `t2.micro` (o `t2.small` si se requiere más estabilidad para construir la app de Angular).
    *   **Key Pair:** Crear una nueva llave llamada `tcc-key.pem` y descargarla en tu PC.
4.  **Network Settings (Security Group):**
    *   Crear un nuevo grupo de seguridad llamado `tcc-security-grp`.
    *   Agregar las siguientes **Reglas de Entrada (Inbound Rules)**:
        *   `SSH` | Puerto `22` | Origen: `My IP` (o `0.0.0.0/0` para acceso temporal).
        *   `HTTP` | Puerto `80` | Origen: `0.0.0.0/0` (Para acceder a la Web de Angular).
        *   `Custom TCP` | Puerto `8080` | Origen: `0.0.0.0/0` (Para las peticiones al Backend Spring WebFlux / Swagger).
        *   `Custom TCP` | Puerto `27017` | Origen: `0.0.0.0/0` (Opcional, para conectar Compass desde local).

---

### Paso 1.2: Conexión SSH e Instalación de Docker / Docker Compose
1.  Abrir la terminal local (Git Bash o PowerShell) en la carpeta donde descargaste la llave `tcc-key.pem`.
2.  Otorgar permisos correctos a la llave (solo en Linux/MacOS, en Windows omitir):
    ```bash
    chmod 400 tcc-key.pem
    ```
3.  Conectarse al servidor usando la IP pública de AWS EC2:
    ```bash
    ssh -i "tcc-key.pem" ubuntu@<IP_PUBLICA_EC2>
    ```
4.  **Instalar Docker y Docker Compose** en el servidor de Ubuntu ejecutando:
    ```bash
    sudo apt-get update -y
    sudo apt-get install -y docker.io docker-compose
    sudo systemctl start docker
    sudo systemctl enable docker
    # Permitir usar docker sin sudo
    sudo usermod -aG docker ubuntu
    newgrp docker
    ```

---

## 2️⃣ PASO A PASO: DESPLIEGUE DEL APLICATIVO

### Paso 2.1: Clonar el repositorio en la rama `tcc_despliegue`
1.  En la terminal SSH del servidor de AWS EC2, clonar la rama del proyecto:
    ```bash
    git clone -b tcc_despliegue https://github.com/anafelix21/tareas_sprint.git
    cd tareas_sprint/RetoDockerSwarm
    ```
    *Nota: La carpeta `RetoDockerSwarm` contiene el código del frontend (Angular), backend (WebFlux) y el archivo de orquestación `docker-compose.yml` listos.*

### Paso 2.2: Construir y Levantar los Contenedores
1.  Levantar todo el stack en segundo plano mediante Docker Compose:
    ```bash
    docker-compose up -d --build
    ```
    *Este comando descargará MongoDB de Docker Hub, compilará el código de Spring WebFlux generando su Dockerfile, compilará la SPA de Angular en Nginx, y enlazará los tres servicios en una red interna privada.*
2.  Verificar que los tres contenedores estén ejecutándose sin problemas:
    ```bash
    docker ps
    ```
    Deben visualizarse tres contenedores activos: `mongodb`, `backend` y `frontend`.
3.  (Opcional) Ver los logs del backend para asegurar la conexión con MongoDB:
    ```bash
    docker logs -f backend
    ```

---

## 3️⃣ PRUEBAS Y VALIDACIÓN DE FUNCIONAMIENTO (POSTMAN / FRONTEND)

### Paso 3.1: Pruebas del Backend Reactivo con Postman o Swagger
El backend implementa endpoints completamente reactivos (`Mono` y `Flux`) usando Spring WebFlux para el CRUD de parcelas en MongoDB.

1.  **Swagger UI:** Abrir el navegador e ingresar a la URL de documentación interactiva:
    ```
    http://<IP_PUBLICA_EC2>:8080/swagger-ui.html
    ```
2.  **Pruebas CRUD en Postman:**
    *   **GET (Listar todas las parcelas):** 
        *   Tipo: `GET`
        *   URL: `http://<IP_PUBLICA_EC2>:8080/api/parcelas`
        *   *Respuesta esperada:* Array JSON (vacío al inicio `[]` o con datos insertados).
    *   **POST (Crear parcela):** 
        *   Tipo: `POST`
        *   URL: `http://<IP_PUBLICA_EC2>:8080/api/parcelas`
        *   Headers: `Content-Type: application/json`
        *   Body (Raw JSON):
            ```json
            {
              "nombre": "Sector Lote 4",
              "cultivo": "Arándano Azul",
              "estado": "Óptimo"
            }
            ```
        *   *Respuesta esperada (HTTP 201 Created):* Documento con un ID auto-generado por MongoDB:
            ```json
            {
              "id": "64ebd3c8df94b238a83fa71f",
              "nombre": "Sector Lote 4",
              "cultivo": "Arándano Azul",
              "estado": "Óptimo"
            }
            ```
    *   **PUT (Actualizar Parcela):**
        *   Tipo: `PUT`
        *   URL: `http://<IP_PUBLICA_EC2>:8080/api/parcelas/<ID_MONGO>`
        *   Body (Raw JSON):
            ```json
            {
              "nombre": "Sector Lote 4 Modificado",
              "cultivo": "Arándano Has",
              "estado": "Crítico"
            }
            ```
    *   **DELETE (Eliminar Parcela):**
        *   Tipo: `DELETE`
        *   URL: `http://<IP_PUBLICA_EC2>:8080/api/parcelas/<ID_MONGO>`
        *   *Respuesta esperada:* HTTP 204 No Content.

### Paso 3.2: Validación del Frontend (Angular)
1.  Abrir el navegador e ingresar a la dirección IP pública del servidor:
    ```
    http://<IP_PUBLICA_EC2>
    ```
2.  Se desplegará el panel de Angular de Agropacayales.
3.  **Acción:** Hacer clic en "Crear Parcela", llenar los campos del formulario (Nombre, Cultivo, Estado) y guardar. La lista se actualizará inmediatamente de forma asíncrona mediante el consumo reactivo de los endpoints de WebFlux.

---

## 📹 GUION DETALLADO PARA EL VÍDEO EXPOSITIVO (Puntaje: 2 Ptos)
El vídeo debe tener una duración máxima recomendada de 10 minutos y registrar la participación de todos.

### 👤 INTEGRANTE 1: Hugo Fernández (Minutos 0:00 a 3:00)
*   **Qué muestra en pantalla:** Diapositiva inicial de carátula del Taller de Cloud Computing y el diagrama de la arquitectura desplegada en AWS.
*   **Qué decir:**
    > *"Saludos profesor. Mi nombre es Hugo Fernández y presentaré la arquitectura del aplicativo web Agropacayales para el taller de Cloud Computing. Hemos elegido como proveedor de nube a **AWS** (Amazon Web Services), implementando una arquitectura de tres capas.*
    > 
    > *La persistencia se realiza sobre una base de datos NoSQL documental con **MongoDB**, ideal para el escalamiento y almacenamiento rápido de datos fitosanitarios. Nuestro backend está desarrollado con **Spring WebFlux**, haciendo uso de flujos asíncronos y no bloqueantes de programación reactiva para optimizar el rendimiento del servidor en la nube.*
    > 
    > *Finalmente, el cliente web está desarrollado con **Angular**, permitiendo al usuario interactuar de manera dinámica. A continuación, mi compañero Alex Huapaya mostrará el aprovisionamiento de recursos en la consola de AWS."*

---

### 👤 INTEGRANTE 2: Alex Huapaya (Minutos 3:00 a 6:00)
*   **Qué muestra en pantalla:** La consola web de AWS EC2 mostrando la instancia activa, la pestaña de grupos de seguridad con los puertos abiertos y luego la terminal SSH ejecutando `docker ps` para evidenciar que los tres contenedores están corriendo.
*   **Qué decir:**
    > *"Gracias Hugo. Mi nombre es Alex Huapaya y explicaré el aprovisionamiento. Como pueden observar en mi pantalla de la consola de AWS, hemos levantado una instancia de EC2 basada en Ubuntu 22.04 LTS.*
    > 
    > *En la pestaña de Seguridad, configuramos las reglas de entrada abriendo los puertos indispensables: el puerto `80` para que el público acceda al frontend de Angular, el puerto `8080` para conectar el cliente con la API reactiva de Spring WebFlux, y el puerto `27017` para la comunicación interna de la base de datos MongoDB.*
    > 
    > *Conectándome por SSH al servidor, cloné la rama `tcc_despliegue` de nuestro repositorio Git. Ejecuté Docker Compose y, al realizar el comando `docker ps`, comprobamos que el contenedor de Angular (`frontend`), de Spring WebFlux (`backend`) y el motor de `mongodb` están corriendo en la nube correctamente enlazados. Ahora mi compañera Ana Felix mostrará el funcionamiento en Postman y la UI."*

---

### 👤 INTEGRANTE 3: Ana Felix (Minutos 6:00 a 10:00)
*   **Qué muestra en pantalla:** Postman realizando peticiones CRUD a la IP pública de AWS en el puerto 8080, mostrando respuestas exitosas. Luego, la aplicación frontend de Angular abierta en `http://<IP_PUBLICA_EC2>` interactuando con el CRUD de parcelas en vivo.
*   **Qué decir:**
    > *"Gracias Alex. Mi nombre es Ana Felix y validaré el funcionamiento de la aplicación en la nube. Primero, en Postman enviaré una petición HTTP `GET` a la dirección IP pública de nuestra instancia en AWS en el puerto `8080` bajo el endpoint `/api/parcelas`... Como vemos, nos devuelve la lista vacía de forma reactiva.*
    > 
    > *Ahora enviaré una petición `POST` con formato JSON para registrar una nueva parcela... Vemos que el backend reactivo lo procesa en milisegundos y nos devuelve el objeto creado con su ID único generado por MongoDB en la nube.*
    > 
    > *Finalmente, abro el navegador e ingreso a la IP pública de AWS directamente en el puerto `80`. Como pueden ver, se despliega la interfaz de usuario en Angular de Agropacayales. Si agrego un nuevo lote y presiono guardar, el formulario envía los datos directamente al backend reactivo y la base de datos MongoDB almacena la información de inmediato.*
    > 
    > *Con esto demostramos que nuestra aplicación se encuentra completamente aprovisionada y operativa en la nube de AWS. Muchas gracias."*
