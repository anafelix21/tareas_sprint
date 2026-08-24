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

### Paso 1.2: Alternativas de Despliegue de la Aplicación

Tienes dos opciones para realizar el despliegue del aplicativo en AWS. Elige la que más te sea conveniente:

#### 🚀 MÉTODO A: Despliegue Automático (Recomendado - ¡Cero comandos en terminal!)

Si no deseas utilizar la terminal (`cmd`, Git Bash o PowerShell) ni ingresar comandos manualmente por SSH, puedes automatizar todo el proceso configurando el script de **User Data** (Datos de usuario) en la consola de AWS durante la creación de la instancia:

1. Al crear la instancia EC2 en el paso 1.1, despliega la sección **Advanced Details** (Detalles avanzados) en la parte inferior del formulario.
2. Baja hasta encontrar el campo de texto **User data** (Datos de usuario).
3. Pega el siguiente script exactamente como se muestra a continuación:

```bash
#!/bin/bash
# Registrar la salida para depuración si fuera necesario
exec > /var/log/user-data.log 2>&1
echo "=== INICIANDO DESPLIEGUE AUTOMÁTICO DE AGROPACAYALES ==="

# 1. Configurar 2GB de memoria Swap (Indispensable para evitar congelamientos en t2.micro)
echo "Configurando memoria Swap..."
fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo "/swapfile none swap sw 0 0" >> /etc/fstab

# 2. Actualizar el sistema e instalar Docker y Docker Compose
echo "Instalando Docker..."
apt-get update -y
apt-get install -y docker.io docker-compose

# 3. Iniciar y habilitar el servicio de Docker
systemctl start docker
systemctl enable docker

# 4. Agregar al usuario ubuntu al grupo docker
usermod -aG docker ubuntu

# 5. Inicializar Docker Swarm (Indispensable para que funcione el driver overlay en docker-compose)
echo "Inicializando Docker Swarm..."
docker swarm init --advertise-addr 127.0.0.1 || true

# 6. Clonar el repositorio en la rama tcc_despliegue
echo "Clonando repositorio..."
cd /home/ubuntu
git clone -b tcc_despliegue https://github.com/anafelix21/tareas_sprint.git
chown -R ubuntu:ubuntu /home/ubuntu/tareas_sprint

# 7. Levantar todos los servicios del proyecto con docker-compose
echo "Construyendo y levantando contenedores..."
cd /home/ubuntu/tareas_sprint/RetoDockerSwarm
docker-compose up -d --build

echo "=== DESPLIEGUE AUTOMÁTICO COMPLETADO ==="
```

4. Haz clic en **Launch Instance** (Lanzar Instancia).
5. Espera de **3 a 5 minutos** para que la instancia se cree, instale Docker, descargue el código y compile/levante los contenedores en segundo plano.
6. ¡Listo! Puedes pasar directamente al **Paso 3.1** para validar el funcionamiento usando la IP pública de tu instancia. No necesitas abrir terminales ni ingresar ningún comando manual.

---

#### 💻 MÉTODO B: Despliegue Manual (Vía Terminal / SSH)

Si prefieres realizar el proceso de forma manual o necesitas grabarlo para tu exposición, sigue las siguientes instrucciones:

##### Subpaso B.1: Conexión SSH al Servidor
1. Abrir la terminal local (Git Bash o PowerShell) en la carpeta donde descargaste la llave `tcc-key.pem`.
2. Otorgar permisos correctos a la llave (solo en Linux/MacOS, en Windows omitir):
   ```bash
   chmod 400 tcc-key.pem
   ```
3. Conectarse al servidor usando la IP pública de AWS EC2:
   ```bash
   ssh -i "tcc-key.pem" ubuntu@<IP_PUBLICA_EC2>
   ```

##### Subpaso B.2: Instalación de Docker y Docker Compose
Ejecuta los siguientes comandos en la terminal SSH conectada al servidor:
```bash
sudo apt-get update -y
sudo apt-get install -y docker.io docker-compose
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker ubuntu
newgrp docker
```

##### Subpaso B.3: Clonar el repositorio y levantar los contenedores
1. En la misma terminal SSH, clona el proyecto y ve al directorio correspondiente:
   ```bash
   git clone -b tcc_despliegue https://github.com/anafelix21/tareas_sprint.git
   cd tareas_sprint/RetoDockerSwarm
   ```
2. Levanta todo el stack en segundo plano mediante Docker Compose:
   ```bash
   docker-compose up -d --build
   ```
   *Este comando descargará MongoDB de Docker Hub, compilará el código de Spring WebFlux generando su Dockerfile, compilará la SPA de Angular en Nginx, y enlazará los tres servicios en una red interna privada.*
3. Verifica que los tres contenedores estén ejecutándose sin problemas:
   ```bash
   docker ps
   ```
   Deben visualizarse tres contenedores activos: `mongodb`, `backend` y `frontend`.
4. (Opcional) Ver los logs del backend para asegurar la conexión con MongoDB:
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
