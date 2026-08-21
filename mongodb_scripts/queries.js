// ============================================================================
// SCRIPT: queries.js
// Propósito: Consultas CRUD y tuberías de agregación avanzada (Aggregation
//            Pipelines) para analizar las fichas de campo y telemetría IoT.
// Base de datos: agro_pacayales_nosql
// ============================================================================

db = db.getSiblingDB("agro_pacayales_nosql");

// ----------------------------------------------------------------------------
// CONSULTAS BÁSICAS (Filtros y Búsquedas Específicas)
// ----------------------------------------------------------------------------

print("\n=== CONSULTA 1: Monitoreos en estado Crítico o con alertas activas ===");
var criticos = db.fichas_campo.find(
  {
    $or: [
      { estado_cultivo: "Crítico" },
      { alertas: { $exists: true, $not: { $size: 0 } } }
    ]
  },
  { cultivo_id: 1, etapa_fenologica: 1, estado_cultivo: 1, "necesidades.detalle_tratamiento": 1, alertas: 1 }
).toArray();
printjson(criticos);


print("\n=== CONSULTA 2: Uvas en etapa de Maduración con grados Brix > 12.0 ===");
// Esta consulta demuestra cómo acceder a campos dinámicos embebidos en observaciones_dinamicas
var maduracionBrix = db.fichas_campo.find({
  etapa_fenologica: "Maduración",
  "observaciones_dinamicas.grados_brix": { $gt: 12.0 }
}).toArray();
printjson(maduracionBrix);


print("\n=== CONSULTA 3: Dispositivos IoT con estado de Falla o batería críticamente baja (< 15%) ===");
var fallasDispositivos = db.telemetria_sensores.find({
  $or: [
    { estado_dispositivo: "Falla" },
    { bateria_sensor: { $lt: 0.15 } }
  ]
}).toArray();
printjson(fallasDispositivos);


// ----------------------------------------------------------------------------
// AGGREGATION PIPELINES (Análisis y Reportes en Tiempo Real)
// ----------------------------------------------------------------------------

print("\n=== AGREGACIÓN 1: Promedio de temperatura y humedad ambiental por Cultivo ===");
var metrixPorCultivo = db.fichas_campo.aggregate([
  {
    $group: {
      _id: "$cultivo_id",
      cantidad_registros: { $sum: 1 },
      temperatura_promedio: { $avg: "$clima.temperatura_amb" },
      humedad_promedio: { $avg: "$clima.humedad_relativa" }
    }
  },
  {
    $project: {
      cultivo_id: "$_id",
      _id: 0,
      cantidad_registros: 1,
      temperatura_promedio: { $round: ["$temperatura_promedio", 2] },
      humedad_promedio: { $round: ["$humedad_promedio", 2] }
    }
  },
  {
    $sort: { temperatura_promedio: -1 }
  }
]).toArray();
printjson(metrixPorCultivo);


print("\n=== AGREGACIÓN 2: Última lectura de Humedad de Suelo por Parcela ===");
// Ayuda a los agrónomos a saber el nivel hídrico actual de cada sector rápidamente
var humedadRecientePorParcela = db.telemetria_sensores.aggregate([
  {
    $match: { tipo_sensor: "Humedad Suelo" }
  },
  {
    $sort: { timestamp: -1 }
  },
  {
    $group: {
      _id: "$parcela_id",
      ultima_lectura: { $first: "$lectura" },
      fecha_lectura: { $first: "$timestamp" },
      estado_sensor: { $first: "$estado_dispositivo" },
      bateria: { $first: "$bateria_sensor" }
    }
  },
  {
    $project: {
      parcela_id: "$_id",
      _id: 0,
      ultima_lectura: 1,
      fecha_lectura: 1,
      estado_sensor: 1,
      bateria_porcentaje: { $multiply: ["$bateria", 100] }
    }
  },
  {
    $sort: { parcela_id: 1 }
  }
]).toArray();
printjson(humedadRecientePorParcela);
