// ============================================================================
// SCRIPT: insert_data.js
// Propósito: Inserción de datos de prueba (Seed Data) en MongoDB Atlas o Local
//            para validar las reglas del JSON Schema.
// Base de datos: agro_pacayales_nosql
// ============================================================================

db = db.getSiblingDB("agro_pacayales_nosql");

// 1. Limpieza de datos antiguos para evitar duplicados en la demostración
db.fichas_campo.deleteMany({});
db.telemetria_sensores.deleteMany({});

print("Limpieza de colecciones completada.");

// 2. Inserción en la colección 'fichas_campo' (Monitoreo Diario Fitosanitario)
db.fichas_campo.insertMany([
  {
    cultivo_id: 1, // Maíz (Referencia SQL Server)
    usuario_id: 11, // Supervisor 1 (Referencia SQL Server)
    fecha_registro: new Date("2026-08-15T08:30:00Z"),
    etapa_fenologica: "Crecimiento",
    estado_cultivo: "Excelente",
    clima: {
      temperatura_amb: 24.5,
      humedad_relativa: 65.0,
      condicion: "Despejado"
    },
    necesidades: {
      riego: false,
      fumigacion: false
    },
    diagnostico: "Desarrollo foliar óptimo. No se observan plagas ni deficiencias de nutrientes.",
    observaciones_dinamicas: {
      altura_promedio_cm: 85.2,
      coloracion_hojas: "Verde Oscuro",
      vigor: "Alto"
    },
    alertas: [],
    galeria_fotos: [
      "https://storage.agropacayales.com/fotos/parcela1_maiz_c_1.jpg",
      "https://storage.agropacayales.com/fotos/parcela1_maiz_c_2.jpg"
    ]
  },
  {
    cultivo_id: 2, // Espárrago (Referencia SQL Server)
    usuario_id: 12, // Supervisor 2 (Referencia SQL Server)
    fecha_registro: new Date("2026-08-16T09:15:00Z"),
    etapa_fenologica: "Floración",
    estado_cultivo: "Regular",
    clima: {
      temperatura_amb: 28.2,
      humedad_relativa: 50.0,
      condicion: "Nublado parcial"
    },
    necesidades: {
      riego: true,
      fumigacion: true,
      detalle_tratamiento: "Aplicación de fungicida orgánico preventivo contra roya del espárrago."
    },
    diagnostico: "Presencia inicial de manchas foliares en el sector B. Se detecta resequedad en la superficie del suelo.",
    observaciones_dinamicas: {
      porcentaje_floracion: 35.0,
      densidad_tallos_m2: 12,
      humedad_suelo_tensiometro: "18cb (Seco)"
    },
    alertas: ["Estrés Hídrico", "Presencia de Hongo (Puccinia asparagi)"],
    galeria_fotos: [
      "https://storage.agropacayales.com/fotos/parcela2_esparrago_fl_1.jpg"
    ]
  },
  {
    cultivo_id: 3, // Palto Has (Referencia SQL Server)
    usuario_id: 15, // Supervisor 5 (Referencia SQL Server)
    fecha_registro: new Date("2026-08-17T07:45:00Z"),
    etapa_fenologica: "Fructificación",
    estado_cultivo: "Bueno",
    clima: {
      temperatura_amb: 21.0,
      humedad_relativa: 78.0,
      condicion: "Neblina matutina"
    },
    necesidades: {
      riego: false,
      fumigacion: false
    },
    diagnostico: "Frutos cuajados en buen estado general. Riego adecuado en base a lecturas de sensores automáticos.",
    observaciones_dinamicas: {
      diametro_fruto_promedio_mm: 45.3,
      conteo_frutos_por_arbol: 110,
      conductividad_electrica_suelo: 1.2
    },
    alertas: [],
    galeria_fotos: []
  },
  {
    cultivo_id: 4, // Arándano (Referencia SQL Server)
    usuario_id: 22, // Supervisor 12 (Referencia SQL Server)
    fecha_registro: new Date("2026-08-18T10:00:00Z"),
    etapa_fenologica: "Maduración",
    estado_cultivo: "Crítico",
    clima: {
      temperatura_amb: 31.5,
      humedad_relativa: 42.0,
      condicion: "Calor extremo"
    },
    necesidades: {
      riego: true,
      fumigacion: true,
      detalle_tratamiento: "Control químico urgente con acaricida selectivo Abamectina 1.8%."
    },
    diagnostico: "Fuerte infestación de Araña Roja (Tetranychus urticae) en hojas maduras y frutos. Deshidratación severa observable por marchitez.",
    observaciones_dinamicas: {
      nivel_infestacion: "Crítico (>20 ácaros por hoja)",
      perdida_fruta_estimada_porcentaje: 15.0,
      ph_sustrato: 5.8
    },
    alertas: ["Infestación de Araña Roja", "Estrés Térmico Severo"],
    galeria_fotos: [
      "https://storage.agropacayales.com/fotos/parcela4_arandano_plaga_1.jpg",
      "https://storage.agropacayales.com/fotos/parcela4_arandano_plaga_2.jpg"
    ]
  },
  {
    cultivo_id: 5, // Uva de Mesa (Referencia SQL Server)
    usuario_id: 11, // Supervisor 1 (Referencia SQL Server)
    fecha_registro: new Date("2026-08-19T08:00:00Z"),
    etapa_fenologica: "Maduración",
    estado_cultivo: "Bueno",
    clima: {
      temperatura_amb: 23.0,
      humedad_relativa: 70.0,
      condicion: "Despejado"
    },
    necesidades: {
      riego: true,
      fumigacion: false
    },
    diagnostico: "Racimos ganando grados Brix. Se incrementará el riego ligeramente según plan de precosecha.",
    observaciones_dinamicas: {
      grados_brix: 14.5,
      peso_promedio_racimo_g: 450,
      estado_malla_antiapajaros: "Intacto"
    },
    alertas: [],
    galeria_fotos: [
      "https://storage.agropacayales.com/fotos/parcela5_uva_maduracion.jpg"
    ]
  }
]);

print("Datos insertados en 'fichas_campo' correctamente.");

// 3. Inserción en la colección 'telemetria_sensores' (Lecturas en tiempo real de IoT)
db.telemetria_sensores.insertMany([
  // Parcela 1 (Maíz)
  {
    parcela_id: 1,
    timestamp: new Date("2026-08-20T08:00:00Z"),
    tipo_sensor: "Humedad Suelo",
    lectura: 32.5, // en %
    bateria_sensor: 0.95,
    estado_dispositivo: "Activo"
  },
  {
    parcela_id: 1,
    timestamp: new Date("2026-08-20T08:00:00Z"),
    tipo_sensor: "Temperatura Suelo",
    lectura: 21.4, // en °C
    bateria_sensor: 0.95,
    estado_dispositivo: "Activo"
  },
  // Parcela 2 (Espárrago)
  {
    parcela_id: 2,
    timestamp: new Date("2026-08-20T08:05:00Z"),
    tipo_sensor: "Humedad Suelo",
    lectura: 19.8, // % de humedad bajo (estrés hídrico detectado)
    bateria_sensor: 0.88,
    estado_dispositivo: "Activo"
  },
  {
    parcela_id: 2,
    timestamp: new Date("2026-08-20T08:05:00Z"),
    tipo_sensor: "PH Suelo",
    lectura: 6.8, // pH neutro
    bateria_sensor: 0.85,
    estado_dispositivo: "Activo"
  },
  // Parcela 4 (Arándanos)
  {
    parcela_id: 4,
    timestamp: new Date("2026-08-20T08:10:00Z"),
    tipo_sensor: "Humedad Suelo",
    lectura: 15.2, // Muy seco, requiere riego
    bateria_sensor: 0.76,
    estado_dispositivo: "Activo"
  },
  {
    parcela_id: 4,
    timestamp: new Date("2026-08-20T08:10:00Z"),
    tipo_sensor: "Temperatura Suelo",
    lectura: 29.8, // Temperatura alta en sustrato
    bateria_sensor: 0.76,
    estado_dispositivo: "Activo"
  },
  {
    parcela_id: 4,
    timestamp: new Date("2026-08-20T08:20:00Z"),
    tipo_sensor: "Luminosidad",
    lectura: 85000.0, // Lux elevados
    bateria_sensor: 0.75,
    estado_dispositivo: "Activo"
  },
  // Dispositivo con fallas o batería baja
  {
    parcela_id: 5,
    timestamp: new Date("2026-08-20T08:25:00Z"),
    tipo_sensor: "Humedad Suelo",
    lectura: 0.0, // Falla en lectura
    bateria_sensor: 0.05,
    estado_dispositivo: "Falla"
  },
  {
    parcela_id: 3,
    timestamp: new Date("2026-08-20T08:30:00Z"),
    tipo_sensor: "Flujo Agua",
    lectura: 12.4, // Litros por minuto durante riego
    bateria_sensor: 0.92,
    estado_dispositivo: "Activo"
  },
  {
    parcela_id: 3,
    timestamp: new Date("2026-08-20T08:45:00Z"),
    tipo_sensor: "Flujo Agua",
    lectura: 0.0, // Riego apagado
    bateria_sensor: 0.92,
    estado_dispositivo: "Activo"
  }
]);

print("Datos insertados en 'telemetria_sensores' correctamente.");
print("--- SEEDING COMPLETADO CON ÉXITO ---");
