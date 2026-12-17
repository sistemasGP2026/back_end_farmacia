const constants = require('../../constants');
const Model = require('../../models/conciliacion_medicamentos');
const ModelHistorico = require('../../models/conciliacion_medicamentos_historicos');

function calcularEstado(medicamentos) {
  const rows = Array.isArray(medicamentos) ? medicamentos : [];
  return rows.some((row) => row && row.resultado === 'RECHAZADO')
    ? 'REVISAR'
    : 'APROBADO';
}

function normalizarPayload(objData) {
  const fechaActualUTC = new Date();
  const fechaActual = new Date(fechaActualUTC.setHours(fechaActualUTC.getHours() - 5));
  const medicamentos = Array.isArray(objData.Medicamentos)
    ? objData.Medicamentos
    : Array.isArray(objData.rows)
      ? objData.rows
      : [];
  const paciente = objData.Paciente || objData.paciente || {};
  const seguimiento = objData.Seguimiento || objData.seguimiento || {};

  return {
    Paciente: paciente,
    Medicamentos: medicamentos,
    Seguimiento: {
      cambioMedicacion: !!seguimiento.cambioMedicacion,
      interrupcionTratamiento: !!seguimiento.interrupcionTratamiento,
      cambioDosis: !!seguimiento.cambioDosis,
      duracionInsuficiente: !!seguimiento.duracionInsuficiente,
      tratamientoNoRequerido: !!seguimiento.tratamientoNoRequerido,
      omissionMedicamentos: !!seguimiento.omissionMedicamentos,
      dosis: !!seguimiento.dosis,
      via: !!seguimiento.via,
      frecuencia: !!seguimiento.frecuencia,
      otros: !!seguimiento.otros,
    },
    Observaciones: objData.Observaciones || objData.observaciones || '',
    Estado: calcularEstado(medicamentos),
    CodigoSede: objData.CodigoSede || '',
    UsuarioRegistroId: objData.UsuarioRegistroId || '',
    UsuarioRegistro: objData.UsuarioRegistro || '',
    UpdatedAt: fechaActual,
  };
}

function normalizarSalida(doc) {
  const item = doc && doc.toObject ? doc.toObject() : doc;
  if (!item) return item;

  return {
    ...item,
    id: item._id,
    createdAt: item.CreatedAt,
    paciente: item.Paciente || {},
    rows: item.Medicamentos || [],
    seguimiento: item.Seguimiento || {},
    observaciones: item.Observaciones || '',
  };
}

const repo = {
  listar: async (CodigoSede) => {
    try {
      const query = {};
      if (CodigoSede && CodigoSede !== 'undefined' && CodigoSede !== 'null') {
        query.CodigoSede = CodigoSede;
      }
      
      const response = await Model.find(query).sort('-CreatedAt');

      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: response.map(normalizarSalida),
      };
    } catch (e) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e.code,
        failure_message: e.message,
      };
    }
  },

  buscar: async ({ findObject }) => {
    try {
      const query = {};
      query[findObject.key] = findObject.value;
      const response = await Model.find(query).sort('-CreatedAt');

      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: response.map(normalizarSalida),
      };
    } catch (e) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e.code,
        failure_message: e.message,
      };
    }
  },

  insertar: async (objData) => {
    try {
      const payload = {
        ...normalizarPayload(objData),
        CreatedAt: new Date(),
      };
      const response = await Model.insertMany([payload]);

      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: response.map(normalizarSalida),
      };
    } catch (e) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e.code,
        failure_message: e.message,
      };
    }
  },

  actualizar: async (objData) => {
    try {
      const objFiltro = { _id: objData._id };
      const payload = normalizarPayload(objData);
      const response = await Model.findOneAndUpdate(objFiltro, payload, { new: true });

      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: normalizarSalida(response),
      };
    } catch (e) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e.code,
        failure_message: e.message,
      };
    }
  },

  eliminar: async (objData) => {
    try {
      const original = await Model.findOne({ _id: objData._id }).lean();
      if (!original) {
        return {
          status: constants.NOT_FOUND_ERROR_MESSAGE,
          failure_code: "NOT_FOUND",
          failure_message: "Registro no encontrado",
        };
      }

      const historico = {
        OriginalId: String(original._id),
        Paciente: original.Paciente || {},
        Medicamentos: original.Medicamentos || [],
        Seguimiento: original.Seguimiento || {},
        Observaciones: original.Observaciones || "",
        Estado: original.Estado || "",
        CodigoSede: original.CodigoSede || "",
        UsuarioRegistroId: original.UsuarioRegistroId || "",
        UsuarioRegistro: original.UsuarioRegistro || "",
        UsuarioEliminacionId: objData.UsuarioEliminacionId || "",
        UsuarioEliminacion: objData.UsuarioEliminacion || "",
        MotivoEliminacion: objData.MotivoEliminacion || "Eliminado por usuario",
        FechaEliminacion: objData.FechaEliminacion || new Date(),
        CreatedAt: original.CreatedAt || new Date(),
        UpdatedAt: original.UpdatedAt || new Date(),
      };

      await ModelHistorico.create(historico);
      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: normalizarSalida(response),
      };
    } catch (e) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e.code,
        failure_message: e.message,
      };
    }
  },
};

module.exports = repo;
