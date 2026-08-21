// ============================================================================
// SCRIPT: schema_validation.js
// Propósito: Creación de colecciones con reglas de validación JSON Schema
//            para el proyecto Agropacayales.
// Base de datos: agro_pacayales_nosql
// ============================================================================

// Seleccionar la base de datos
db = db.getSiblingDB("agro_pacayales_nosql");

// 1. Colección: fichas_campo (Monitoreo diario y estado fitosanitario)
db.createCollection("fichas_campo", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["cultivo_id", "usuario_id", "fecha_registro", "etapa_fenologica", "estado_cultivo", "clima", "necesidades"],
      properties: {
        cultivo_id: {
          bsonType: "int",
          description: "ID del cultivo (Referencia FK al sistema relacional SQL Server) - Requerido"
        },
        usuario_id: {
          bsonType: "int",
          description: "ID del usuario supervisor que registra la ficha (Referencia FK a SQL Server) - Requerido"
        },
        fecha_registro: {
          bsonType: "date",
          description: "Fecha y hora del registro - Requerido"
        },
        etapa_fenologica: {
          bsonType: "string",
          enum: ["Germinación", "Plántula", "Crecimiento", "Floración", "Fructificación", "Maduración", "Cosecha"],
          description: "Etapa de desarrollo del cultivo - Requerido"
        },
        estado_cultivo: {
          bsonType: "string",
          enum: ["Excelente", "Bueno", "Regular", "Crítico"],
          description: "Estado general fitosanitario - Requerido"
        },
        clima: {
          bsonType: "object",
          required: ["temperatura_amb", "humedad_relativa"],
          properties: {
            temperatura_amb: {
              bsonType: "double",
              description: "Temperatura ambiental en grados Celsius - Requerido"
            },
            humedad_relativa: {
              bsonType: "double",
              description: "Humedad relativa en porcentaje (0-100) - Requerido"
            },
            condicion: {
              bsonType: "string",
              description: "Condición climática actual (Despejado, Nublado, Lluvia leve, etc.)"
            }
          }
        },
        necesidades: {
          bsonType: "object",
          required: ["riego", "fumigacion"],
          properties: {
            riego: {
              bsonType: "bool",
              description: "Indica si el cultivo necesita riego - Requerido"
            },
            fumigacion: {
              bsonType: "bool",
              description: "Indica si el cultivo necesita fumigación - Requerido"
            },
            detalle_tratamiento: {
              bsonType: "string",
              description: "Detalle del químico o tratamiento si necesita fumigación"
            }
          }
        },
        diagnostico: {
          bsonType: "string",
          description: "Diagnóstico detallado del estado del cultivo"
        },
        observaciones_dinamicas: {
          bsonType: "object",
          description: "Atributos dinámicos que varían según el tipo de cultivo (Polimorfismo)"
        },
        alertas: {
          bsonType: "array",
          items: {
            bsonType: "string"
          },
          description: "Alertas activadas durante la inspección (ej. 'Presencia de Plaga: Araña Roja')"
        },
        galeria_fotos: {
          bsonType: "array",
          items: {
            bsonType: "string"
          },
          description: "URLs o rutas de fotos tomadas en el campo para auditoría visual"
        }
      }
    }
  }
});

print("Colección 'fichas_campo' creada con validación JSON Schema exitosamente.");

// 2. Colección: telemetria_sensores (Logs de sensores IoT en las parcelas)
db.createCollection("telemetria_sensores", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["parcela_id", "timestamp", "tipo_sensor", "lectura"],
      properties: {
        parcela_id: {
          bsonType: "int",
          description: "ID de la parcela (Referencia FK a SQL Server) - Requerido"
        },
        timestamp: {
          bsonType: "date",
          description: "Fecha y hora exacta de la lectura del sensor - Requerido"
        },
        tipo_sensor: {
          bsonType: "string",
          enum: ["Humedad Suelo", "Temperatura Suelo", "PH Suelo", "Luminosidad", "Flujo Agua"],
          description: "Tipo de sensor que realiza la medición - Requerido"
        },
        lectura: {
          bsonType: "double",
          description: "Valor numérico obtenido de la lectura - Requerido"
        },
        bateria_sensor: {
          bsonType: "double",
          description: "Nivel de batería restante del dispositivo sensor (0.0 a 1.0)"
        },
        estado_dispositivo: {
          bsonType: "string",
          enum: ["Activo", "Mantenimiento", "Falla"],
          description: "Estado operativo del dispositivo IoT"
        }
      }
    }
  }
});

print("Colección 'telemetria_sensores' creada con validación JSON Schema exitosamente.");
