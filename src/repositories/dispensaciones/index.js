const constants = require('../../constants');
const Model = require('../../models/dispensaciones');
const ModelD = require('../../models/farmacia_devoluciones');
const ModelDA = require('../../models/devoluciones_aprovechamiento_confirmadas');
const ModelHistorico = require('../../models/dispensaciones_historicos');

const uuidv1 = require('../../../node_modules/uuid/v1');
const mongo = require('mongodb');

const v1options = {
  node: [0x01, 0x23, 0x45, 0x67, 0x89, 0xab],
  clockseq: 0x1234,
  msecs: new Date().getTime(),
  nsecs: 5678
};

uuidv1(v1options);


const META_MENSUAL_MINUTOS = 1440;
const UMBRAL_RIESGO_MINUTOS = 2160;

function obtenerClasificacionIndicador(promedioMinutos) {
  if (promedioMinutos <= META_MENSUAL_MINUTOS) {
    return 'CUMPLE';
  }

  if (promedioMinutos <= UMBRAL_RIESGO_MINUTOS) {
    return 'EN RIESGO';
  }

  return 'CRITICO';
}

const repo = {

  listar: async (CodigoSede) => {
    try {
      //find query
      // let query = {"Empresa": new mongo.ObjectID(idEmpresa)};
      let query = {
        "ArrayMedicamentos.Estado": "Dispensado",
        "Borrador": false,
      };
      const fechaActualUTC = new Date();
      // Calcula la fecha y hora actual en UTC-5
      const fechaActual = new Date(fechaActualUTC.setHours(fechaActualUTC.getHours() - 5));
      const fechaAnterior = new Date(fechaActual.getTime() - (24 * 60 * 60 * 1000));


      if (CodigoSede != null && CodigoSede != "" && CodigoSede != undefined) {
        query.Sede = CodigoSede;
      }

      query.FechaRegistro = { $gte: fechaAnterior, $lte: fechaActual };
      //find object
      let response = await Model.aggregate
        (
          [
            {
              $match: query
            },
            { $sort: { FechaRegistro: 1 } }
          ]
        )


      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        datos: response,
        failure_code: failure_code,
        failure_message: failure_message,
      };

    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },

  listarHistorial: async (objData) => {
    try {
      //find query
      let objFiltroMatch = new Object();
      let query = new Object();

      if (objData.NombreUsuario != null && objData.NombreUsuario != "") {
        objFiltroMatch.NombreUsuario = objData.NombreUsuario
      }
      if (objData.IdentificacionPaciente != null && objData.IdentificacionPaciente != "") {
        objFiltroMatch.IdentificacionPaciente = objData.IdentificacionPaciente
      }
      if (objData.NombreUnidadFuncional != null && objData.NombreUnidadFuncional != "") {
        objFiltroMatch.NombreUnidadFuncional = objData.NombreUnidadFuncional
      }
      if (objData.NombrePabellon != null && objData.NombrePabellon != "") {
        objFiltroMatch.NombrePabellon = objData.NombrePabellon
      }
      if (objData.FechaInicio != null && objData.FechaInicio != "" && objData.FechaFin != null && objData.FechaFin != "") {
        let Fin = objData.FechaFin.substr(0, 10)
        Fin = Fin + "T23:59:21.889Z"
        let FechaInicio = objData.FechaInicio.substr(0, 10)
        FechaInicio = FechaInicio + "T00:00:00.000Z"
        objFiltroMatch.FechaRegistro = { $gte: new Date(FechaInicio), $lte: new Date(Fin) };
      }
      if (objData.Sede != null && objData.Sede != "" && objData.Sede != undefined) {
        objFiltroMatch.CodigoCentroAtencion = objData.Sede;
      }
      if (objData.search != null && objData.search != "" && objData.search != undefined) {
        query = {
          $or: [
            { IdentificacionPaciente: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { NombreCompleto: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { Pabellon: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { NombreCentroAtencion: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { TipoDocumento: { $regex: ".*" + objData.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }
          ]
        }
      }
      //find object
      let response = await Model.aggregate
        (
          [
            {
              $match: objFiltroMatch
            },
            {
              $match: query
            },
            { $sort: { FechaRegistro: -1 } }
          ]
        )

      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        datos: response,
        failure_code: failure_code,
        failure_message: failure_message,
      };

    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },

  buscar: async ({ findObject }) => {
    try {
      //find query
      let query = {};
      query[findObject.key] = findObject.value;

      //find object
      let response = await Model.find(query).sort('Nombre');

      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        roles: response,
        failure_code: failure_code,
        failure_message: failure_message,
      };

    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },

  buscarBorrador: async ({ findObject }) => {
    try {
      //find query
      let query = {
        "IdentificacionPaciente": findObject.key,
        "Borrador": true
      };

      //find object
      let response = await Model.aggregate([
        { $match: query },
        { $unwind: "$ArrayMedicamentos" }
      ])

      // find(query).sort('Nombre');

      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        datos: response,
        failure_code: failure_code,
        failure_message: failure_message,
      };

    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },

  informe: async (objData) => {
    try {
      //find query
      let query = {};

      if (objData.FechaInicio != null && objData.FechaInicio != "" && objData.FechaFin != null && objData.FechaFin != "") {
        let Fin = objData.FechaFin
        Fin = Fin + ":00.000Z"
        let FechaInicio = objData.FechaInicio
        FechaInicio = FechaInicio + ":00.000Z"
        query.FechaRegistro = { $gte: new Date(FechaInicio), $lte: new Date(Fin) };
      }
      if (objData.Sede) {
        query.CodigoCentroAtencion = objData.Sede;
      }



      //find object
      let response = await Model.aggregate([
        { $match: query },
        {
          $unwind: "$ArrayMedicamentos"
        },
        {
          $unwind: "$ArrayMedicamentos.Productos"
        },
        {
          $project: {
            _id: "$_id",
            FechaRegistro: "$FechaRegistro",
            Paciente: "$NombreCompleto",
            IdentificacionPaciente: "$IdentificacionPaciente",
            Edad: "$Edad",
            UnidadFuncional: "$UnidadFuncional",
            Erp: "$Erp",
            CentroAtencion: "$NombreCentroAtencion",
            Caso: "$Caso",
            Plan: "$Plan",
            UsuarioFarmacia: "$UsuarioFarmacia",
            TipoDocumento: "$TipoDocumento",
            Medicamento: "$ArrayMedicamentos.Generico",
            CantidadMedicamento: "$ArrayMedicamentos.Cantidad",
            Producto: "$ArrayMedicamentos.Productos.Nombre",
            CodigoEntrega: "$ArrayMedicamentos.Productos.CodigoEntrega",
            Codigo: "$ArrayMedicamentos.Productos.Codigo",
            CantidadProducto: "$ArrayMedicamentos.Productos.Cantidad",
            Aprovechamiento: "$ArrayMedicamentos.Aprovechamiento",
            NombreUnidadFuncional: "$ArrayMedicamentos.NombreUnidadFuncional",
            CodigoUnidadFuncional: "$ArrayMedicamentos.CodigoUnidadFuncional",
            UsuarioSolicitante: "$ArrayMedicamentos.NombreUsuario",
            CodigoBodegaUsuario: "$CodigoBodegaUsuario",
            NombreBodegaUsuario: "$NombreBodegaUsuario"
          }
        }
      ])

      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        datos: response,
        failure_code: failure_code,
        failure_message: failure_message,
      };

    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },

  informeTiempoCiclo: async (objData) => {
    try {
      let query = {};

      if (objData.FechaInicio != null && objData.FechaInicio != "" && objData.FechaFin != null && objData.FechaFin != "") {
        let Fin = objData.FechaFin + ":59.999Z";
        let FechaInicio = objData.FechaInicio + ":00.000Z";
        query.FechaRegistro = { $gte: new Date(FechaInicio), $lte: new Date(Fin) };
      }

      if (objData.Sede) {
        query.CodigoCentroAtencion = objData.Sede;
      }

      let response = await Model.aggregate([
        { $match: query },
        { $unwind: "$ArrayMedicamentos" },
        {
          $addFields: {
            FechaPrescripcionDate: {
              $convert: {
                input: "$ArrayMedicamentos.FechaPrescripcion",
                to: "date",
                onError: null,
                onNull: null
              }
            }
          }
        },
        {
          $match: {
            FechaRegistro: { $ne: null },
            FechaPrescripcionDate: { $ne: null }
          }
        },
        {
          $addFields: {
            TiempoCicloMinutos: {
              $divide: [
                { $subtract: ["$FechaRegistro", "$FechaPrescripcionDate"] },
                60000
              ]
            },
            ServicioSolicitante: {
              $ifNull: [
                "$ArrayMedicamentos.NombreUnidadFuncional",
                "$UnidadFuncional"
              ]
            },
            TipoOrden: {
              $ifNull: ["$ArrayMedicamentos.TipoOrden", "NO_CLASIFICADA"]
            },
            Turno: {
              $switch: {
                branches: [
                  {
                    case: {
                      $and: [
                        {
                          $gte: [
                            { $hour: { date: "$FechaRegistro", timezone: "America/Bogota" } },
                            6
                          ]
                        },
                        {
                          $lt: [
                            { $hour: { date: "$FechaRegistro", timezone: "America/Bogota" } },
                            14
                          ]
                        }
                      ]
                    },
                    then: "MANANA"
                  },
                  {
                    case: {
                      $and: [
                        {
                          $gte: [
                            { $hour: { date: "$FechaRegistro", timezone: "America/Bogota" } },
                            14
                          ]
                        },
                        {
                          $lt: [
                            { $hour: { date: "$FechaRegistro", timezone: "America/Bogota" } },
                            22
                          ]
                        }
                      ]
                    },
                    then: "TARDE"
                  }
                ],
                default: "NOCHE"
              }
            }
          }
        },
        {
          $match: {
            TiempoCicloMinutos: { $gte: 0 }
          }
        },
        {
          $facet: {
            mensual: [
              {
                $group: {
                  _id: null,
                  OrdenesDispensadas: { $sum: 1 },
                  PromedioMinutos: { $avg: "$TiempoCicloMinutos" },
                  MinimoMinutos: { $min: "$TiempoCicloMinutos" },
                  MaximoMinutos: { $max: "$TiempoCicloMinutos" }
                }
              }
            ],
            diario: [
              {
                $group: {
                  _id: {
                    Fecha: {
                      $dateToString: {
                        format: "%Y-%m-%d",
                        date: "$FechaRegistro",
                        timezone: "America/Bogota"
                      }
                    }
                  },
                  OrdenesDispensadas: { $sum: 1 },
                  PromedioMinutos: { $avg: "$TiempoCicloMinutos" }
                }
              },
              { $sort: { "_id.Fecha": 1 } },
              {
                $project: {
                  _id: 0,
                  Fecha: "$_id.Fecha",
                  OrdenesDispensadas: 1,
                  PromedioMinutos: "$PromedioMinutos",
                  PromedioHoras: {
                    $divide: ["$PromedioMinutos", 60]
                  }
                }
              }
            ],
            porTurno: [
              {
                $group: {
                  _id: "$Turno",
                  OrdenesDispensadas: { $sum: 1 },
                  PromedioMinutos: { $avg: "$TiempoCicloMinutos" }
                }
              },
              { $sort: { OrdenesDispensadas: -1 } },
              {
                $project: {
                  _id: 0,
                  Turno: "$_id",
                  OrdenesDispensadas: 1,
                  PromedioMinutos: "$PromedioMinutos",
                  PromedioHoras: {
                    $divide: ["$PromedioMinutos", 60]
                  }
                }
              }
            ],
            porServicioSolicitante: [
              {
                $group: {
                  _id: "$ServicioSolicitante",
                  OrdenesDispensadas: { $sum: 1 },
                  PromedioMinutos: { $avg: "$TiempoCicloMinutos" }
                }
              },
              { $sort: { OrdenesDispensadas: -1 } },
              {
                $project: {
                  _id: 0,
                  ServicioSolicitante: { $ifNull: ["$_id", "NO_REGISTRADO"] },
                  OrdenesDispensadas: 1,
                  PromedioMinutos: "$PromedioMinutos",
                  PromedioHoras: {
                    $divide: ["$PromedioMinutos", 60]
                  }
                }
              }
            ],
            porTipoOrden: [
              {
                $group: {
                  _id: "$TipoOrden",
                  OrdenesDispensadas: { $sum: 1 },
                  PromedioMinutos: { $avg: "$TiempoCicloMinutos" }
                }
              },
              { $sort: { OrdenesDispensadas: -1 } },
              {
                $project: {
                  _id: 0,
                  TipoOrden: { $ifNull: ["$_id", "NO_CLASIFICADA"] },
                  OrdenesDispensadas: 1,
                  PromedioMinutos: "$PromedioMinutos",
                  PromedioHoras: {
                    $divide: ["$PromedioMinutos", 60]
                  }
                }
              }
            ]
          }
        }
      ]);

      const resultado = response && response.length > 0 ? response[0] : {};
      const mensual = resultado.mensual && resultado.mensual.length > 0 ? resultado.mensual[0] : null;

      const promedioMensualMinutos = mensual ? Number(mensual.PromedioMinutos.toFixed(2)) : 0;
      const clasificacionMensual = obtenerClasificacionIndicador(promedioMensualMinutos);

      const medicionDiaria = (resultado.diario || []).map((dia) => {
        return {
          ...dia,
          PromedioMinutos: Number(dia.PromedioMinutos.toFixed(2)),
          PromedioHoras: Number(dia.PromedioHoras.toFixed(2)),
          Clasificacion: obtenerClasificacionIndicador(dia.PromedioMinutos)
        };
      });

      const porTurno = (resultado.porTurno || []).map((item) => {
        return {
          ...item,
          PromedioMinutos: Number(item.PromedioMinutos.toFixed(2)),
          PromedioHoras: Number(item.PromedioHoras.toFixed(2))
        };
      });

      const porServicioSolicitante = (resultado.porServicioSolicitante || []).map((item) => {
        return {
          ...item,
          PromedioMinutos: Number(item.PromedioMinutos.toFixed(2)),
          PromedioHoras: Number(item.PromedioHoras.toFixed(2))
        };
      });

      const porTipoOrden = (resultado.porTipoOrden || []).map((item) => {
        return {
          ...item,
          PromedioMinutos: Number(item.PromedioMinutos.toFixed(2)),
          PromedioHoras: Number(item.PromedioHoras.toFixed(2))
        };
      });

      let status = constants.SUCCEEDED_MESSAGE;

      return {
        status: status,
        datos: {
          FichaTecnica: {
            NombreIndicador: 'Tiempo de ciclo de dispensacion',
            Proceso: 'Dispensacion de medicamentos - Farmacia hospitalaria',
            TipoIndicador: 'Eficiencia / Calidad del servicio',
            TendenciaEsperada: 'Descendente',
            Formula: 'Tiempo de ciclo = FechaRegistro - FechaPrescripcion',
            UnidadMedida: 'Minutos por orden dispensada',
            FrecuenciaMedicion: 'Diaria',
            FrecuenciaAnalisis: 'Mensual',
            TiempoRespuestaIndicador: 'Informe mensual en los primeros 5 dias habiles del mes siguiente',
            MetaInstitucionalMinutos: META_MENSUAL_MINUTOS,
            Rangos: {
              Cumple: 'Promedio mensual <= 1440 minutos (24h)',
              EnRiesgo: 'Promedio mensual > 1440 y <= 2160 minutos (36h)',
              Critico: 'Promedio mensual > 2160 minutos (>36h)'
            }
          },
          ResumenMensual: {
            OrdenesDispensadas: mensual ? mensual.OrdenesDispensadas : 0,
            PromedioMinutos: promedioMensualMinutos,
            PromedioHoras: Number((promedioMensualMinutos / 60).toFixed(2)),
            MinimoMinutos: mensual ? Number(mensual.MinimoMinutos.toFixed(2)) : 0,
            MaximoMinutos: mensual ? Number(mensual.MaximoMinutos.toFixed(2)) : 0,
            Clasificacion: clasificacionMensual
          },
          MedicionDiaria: medicionDiaria,
          Desagregacion: {
            PorTipoOrden: porTipoOrden,
            PorTurno: porTurno,
            PorServicioSolicitante: porServicioSolicitante
          },
          ParametrosConsulta: {
            FechaInicio: objData.FechaInicio || null,
            FechaFin: objData.FechaFin || null,
            Sede: objData.Sede || null
          }
        },
        failure_code: undefined,
        failure_message: undefined,
      };

    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },

  informeAprovechamiento: async (objData) => {
    try {
      //find query
      let query = {};

      if (objData.FechaInicio != null && objData.FechaInicio != "" && objData.FechaFin != null && objData.FechaFin != "") {
        let Fin = objData.FechaFin
        Fin = Fin + ":00.000Z"
        let FechaInicio = objData.FechaInicio
        FechaInicio = FechaInicio + ":00.000Z"
        query.FechaRegistro = { $gte: new Date(FechaInicio), $lte: new Date(Fin) };
      }
      if (objData.Sede) {
        query.CodigoCentroAtencion = objData.Sede;
      }

      //find object
      let response = await Model.aggregate([
        { $match: query },
        {
          $unwind: "$ArrayMedicamentos"
        },
        { $match: { "ArrayMedicamentos.Aprovechamiento": { $gte: 1 } } },
        {
          $project: {
            _id: "$_id",
            FechaRegistro: "$FechaRegistro",
            Paciente: "$NombreCompleto",
            IdentificacionPaciente: "$IdentificacionPaciente",
            Edad: "$Edad",
            UnidadFuncional: "$UnidadFuncional",
            Erp: "$Erp",
            CentroAtencion: "$NombreCentroAtencion",
            Caso: "$Caso",
            Plan: "$Plan",
            UsuarioFarmacia: "$UsuarioFarmacia",
            TipoDocumento: "$TipoDocumento",
            Medicamento: "$ArrayMedicamentos.Generico",
            CantidadMedicamento: "$ArrayMedicamentos.Cantidad",
            Productos: "$ArrayMedicamentos.Productos",
            CantidadProducto: "$ArrayMedicamentos.Aprovechamiento",
            CodigoBodegaUsuario: "$CodigoBodegaUsuario",
            NombreBodegaUsuario: "$NombreBodegaUsuario"
          }
        }
      ])

      // find(query).sort('Nombre');

      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        datos: response,
        failure_code: failure_code,
        failure_message: failure_message,
      };

    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },

  AudiroriaMedicamentos: async (objData) => {
    try {
      //find query
      let query = {};

      if (objData.FechaInicio != null && objData.FechaInicio != "" && objData.FechaFin != null && objData.FechaFin != "") {
        let Fin = objData.FechaFin
        Fin = Fin + ":00.000Z"
        let FechaInicio = objData.FechaInicio
        FechaInicio = FechaInicio + ":00.000Z"
        query.FechaRegistro = { $gte: new Date(FechaInicio), $lte: new Date(Fin) };
      }
      if (objData.Sede) {
        query.CodigoCentroAtencion = objData.Sede;
      }

      if (objData.Paciente) {
        query.IdentificacionPaciente = objData.Paciente;
      }

      //find object
      let response = await Model.aggregate([
        { $match: query },
        {
          $unwind: "$ArrayMedicamentos"
        },
        {
          $unwind: "$ArrayMedicamentos.Productos"
        },
        {
          $project: {
            _id: "$_id",
            FechaRegistro: "$FechaRegistro",
            Paciente: "$NombreCompleto",
            IdentificacionPaciente: "$IdentificacionPaciente",
            Edad: "$Edad",
            UnidadFuncional: "$UnidadFuncional",
            Erp: "$Erp",
            CentroAtencion: "$NombreCentroAtencion",
            Caso: "$Caso",
            Plan: "$Plan",
            UsuarioFarmacia: "$UsuarioFarmacia",
            TipoDocumento: "$TipoDocumento",
            Medicamento: "$ArrayMedicamentos.Generico",
            CantidadMedicamento: "$ArrayMedicamentos.Cantidad",
            Producto: "$ArrayMedicamentos.Productos.Nombre",
            CantidadProducto: "$ArrayMedicamentos.Productos.Cantidad"
          }
        }
      ])

      // find(query).sort('Nombre');

      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        datos: response,
        failure_code: failure_code,
        failure_message: failure_message,
      };

    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },

  insertar: async (objData) => {
    try {

      let status, failure_code, failure_message;

      //find object
      let response = await Model.insertMany([objData]);

      //set values
      if (response != null && response.length > 0) {
        //Set status
        status = constants.SUCCEEDED_MESSAGE;
      } else {
        //Set status
        status = constants.SUCCEEDED_MESSAGE;
      }

      //return response
      return {
        status: status,
        roles: response,
        failure_code: failure_code,
        failure_message: failure_message,
      };

    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },

  actualizar: async (objData) => {
    try {

      let status, failure_code, failure_message;
      let response = "";

      if (objData.length > 0) {
        for (let i = 0; i < objData.length; i++) {

          let objFiltro = { _id: objData[i]._id };

          //find object
          response = await Model.findOneAndUpdate(objFiltro, objData[i]);
        }
      } else {
        let objFiltro = { IdentificacionPaciente: objData.IdentificacionPaciente };
        //find object
        response = await Model.findOneAndUpdate(objFiltro, objData);
      }


      //set values
      if (response != null && response.length > 0) {
        //Set status
        status = constants.SUCCEEDED_MESSAGE;
      } else {
        //Set status
        status = constants.SUCCEEDED_MESSAGE;
      }

      //return response
      return {
        status: status,
        roles: response,
        failure_code: failure_code,
        failure_message: failure_message,
      };

    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },

  eliminar: async (objData) => {
    try {

      let status, failure_code, failure_message;

      let objFiltro = { _id: objData._id };

      //find object
      let response = await Model.findOneAndRemove(objFiltro, objData);


      //set values
      if (response != null && response.length > 0) {
        //Set status
        status = constants.SUCCEEDED_MESSAGE;
      } else {
        //Set status
        status = constants.SUCCEEDED_MESSAGE;
      }

      //return response
      return {
        status: status,
        roles: response,
        failure_code: failure_code,
        failure_message: failure_message,
      };

    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },

  consultarFiltros: async () => {
    try {

      let responsePabellon = await Model.aggregate([
        {
          $match: {}
        },
        {
          $group:
          {
            _id: "$CodigoPabellon",
            Nombre: { $first: "$NombrePabellon" }
          }
        },
        {
          $project:
          {
            _id: { $ifNull: ["$_id", "SIN PABELLON"] },
            Nombre: { $ifNull: ["$Nombre", "Sin Pabellon"] }
          }
        }
      ])
      let responseUnidad = await Model.aggregate([
        {
          $match: {}
        },
        {
          $group:
          {
            _id: "$CodigoUnidadFuncional",
            Nombre: { $first: "$NombreUnidadFuncional" }
          }
        },
        {
          $project:
          {
            _id: { $ifNull: ["$_id", "SIN PABELLON"] },
            Nombre: { $ifNull: ["$Nombre", "Sin UnidadFuncional"] }
          }
        }
      ])
      let responseMedico = await Model.aggregate([
        {
          $match: {}
        },
        {
          $group:
          {
            _id: "$NombreUsuario",
            Nombre: { $first: "$NombreUsuario" }
          }
        },
        {
          $project:
          {
            _id: { $ifNull: ["$_id", "N.A"] },
            Nombre: { $ifNull: ["$Nombre", "N.A"] }
          }
        }
      ])

      let responsePacientes = await Model.aggregate([
        {
          $match: {}
        },
        {
          $group:
          {
            _id: "$IdentificacionPaciente",
            Nombre: { $first: "$NombreCompleto" }
          }
        },
        {
          $project:
          {
            _id: { $ifNull: ["$_id", "N.A"] },
            Nombre: { $ifNull: ["$Nombre", "N.A"] }
          }
        }
      ])
      let response = { Pabellon: responsePabellon, UnidadFuncional: responseUnidad, Medico: responseMedico, Pacientes: responsePacientes }
      //set values
      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        datos: response,
        failure_code: failure_code,
        failure_message: failure_message,
      };

    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },

  consultarHistorial: async (objData) => {
    try {
      let query = { Caso: objData.Caso };


      let response = await Model.aggregate([
        { $match: query },
        { $unwind: "$ArrayMedicamentos" },
        {
          $lookup: {
            "from": "prescripciones",
            "localField": "IdentificacionPaciente",
            "foreignField": "IdentificacionPaciente",
            "as": "DataPrescripcion",
          }
        },
        {
          $lookup: {
            "from": "devoluciones",
            "localField": "IdentificacionPaciente",
            "foreignField": "IdentificacionPaciente",
            "as": "DataDevoluciones",
          }
        },
        {
          $lookup: {
            "from": "farmacia_devoluciones",
            "localField": "IdentificacionPaciente",
            "foreignField": "IdentificacionPaciente",
            "as": "DataFDevoluciones",
          }
        },
        {
          $lookup: {
            "from": "farmacia_solicitudes_devoluciones",
            "localField": "Caso",
            "foreignField": "Caso",
            "as": "DataSDevolucionesA",
          }
        }, {
          $lookup: {
            "from": "farmacia_devoluciones_aprovechamiento_confirmadas",
            "localField": "Caso",
            "foreignField": "Caso",
            "as": "DataFDevolucionesA",
          }
        },
        {
          $group:
          {
            _id: "$ArrayMedicamentos.CodigoServicio",
            IdentificacionPaciente: { $first: "$IdentificacionPaciente" }
            , NombreCompleto: { $first: "$NombreCompleto" }
            , Edad: { $first: "$Edad" }
            , Erp: { $first: "$Erp" }
            , CodigoErp: { $first: "$CodigoErp" }
            , Caso: { $first: "$Caso" }
            , IdPaciente: { $first: "$IdPaciente" }
            , DataPrescripcion: { $first: "$DataPrescripcion" }
            , DataDevoluciones: { $first: "$DataDevoluciones" }
            , DataFDevoluciones: { $first: "$DataFDevoluciones" }
            , DataFDevolucionesA: { $first: "$DataFDevolucionesA" }
            , DataSDevolucionesA: { $first: "$DataSDevolucionesA" }
            , TotalMedicamentos: { $sum: "$CantidadMedicamentos" }
            , Generico: { $first: "$ArrayMedicamentos.Generico" }
            , Entrega: { $sum: "$ArrayMedicamentos.Entrega" }
            , TotaSolicitado: { $first: 0 }
            , TotaDevolucion: { $first: 0 }
            , TotaDevolucionN: { $first: 0 }
            , TotaDevolucionA: { $first: 0 }
            , TotaRecibidoA: { $first: 0 }
            , TotalRecibidoN: { $first: 0 }
            , TotaRecibidoA: { $first: 0 }
            , TotaAplicado: { $first: 0 }
            , TotaPendiente: { $first: 0 }
            , TotaCobrado: { $first: 0 }
            , TotalAprovechamieno: {
              $sum:
                { $cond: [{ $gt: ["$ArrayMedicamentos.Aprovechamiento", 0] }, 1, 0] }
            }
            , ArrayMedicamentos: {
              $push: {
                UnidadFuncional: "$UnidadFuncional",
                CodigoUnidadFuncional: "$CodigoUnidadFuncional",
                CantidadMedicamentos: "$CantidadMedicamentos",
                ArrayMedicamentos: "$ArrayMedicamentos",
                _id: "$_id"
              }
            }
          }
        }
      ])

      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        datos: response,
        failure_code: failure_code,
        failure_message: failure_message,
      };

    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },


  listarPacientes: async (Sede, search) => {
    try {
      let query = {};
      query.Sede = Sede;
      let query2 = {};

      if (search != null && search != "null" && search != "" && search != undefined) {
        query2 = {
          $or: [
            { IdentificacionPaciente: { $regex: ".*" + search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { NombreCompleto: { $regex: ".*" + search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } },
            { Caso: { $regex: ".*" + search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }
          ]
        }
      }

      let response = await Model.aggregate([
        {
          $match: query
        },
        {
          $match: query2
        }
        ,
        { $unwind: "$ArrayMedicamentos" },
        {
          $group:
          {
            _id: "$IdentificacionPaciente",
            NombrePaciente: { $first: "$NombreCompleto" },
            TipoDocumento: { $first: "$TipoDocumento" },
            IdPaciente: { $first: "$IdPaciente" },
          }
        },
        { $limit: 100 }
      ])

      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        datos: response,
        failure_code: failure_code,
        failure_message: failure_message,
      };

    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },

  listarProductos: async (Identificacion, Sede) => {
    try {

      let response = await Model.aggregate([
        {
          $match: { IdentificacionPaciente: Identificacion, Sede: Sede }
        },
        { $unwind: "$ArrayMedicamentos" },
        { $unwind: "$ArrayMedicamentos.Productos" },
        {
          $group:
          {
            _id: "$ArrayMedicamentos.Productos.Nombre",
            IdPaciente: { $first: "$IdPaciente" },
            TipoID: { $first: "$TipoDocumento" },
            IdentificacionPaciente: { $first: "$IdentificacionPaciente" },
            NombrePaciente: { $first: "$NombreCompleto" },
            IdPrescripcion: { $first: "$ArrayMedicamentos.IdPrescripcion" },
            CodigoPrescripcion: { $first: "$ArrayMedicamentos.CodigoPrescripcion" },
            IdDetallePrescripcion: { $first: "$ArrayMedicamentos.IdDetallePrescripcion" },
            FechaRegistro: { $first: "$FechaRegistro" },
            Caso: { $first: "$Caso" },
            Codigo: { $first: "$ArrayMedicamentos.Productos.Codigo" },
            CodigoCentroAtencion: { $first: "$CodigoCentroAtencion" },
            NombreCentroAtencion: { $first: "$NombreCentroAtencion" },
            CodigoUnidadFuncional: { $first: "$CodigoUnidadFuncional" },
            NombreUnidadFuncional: { $first: "$UnidadFuncional" },
            NombrePabellon: { $first: "$Pabellon" },
            Piso: { $first: "$Piso" },
            NombreCama: { $first: "$NombreCama" },
            Medicamento: { $first: "$ArrayMedicamentos.Generico" },
            Origen: { $first: "$ArrayMedicamentos.Origen" },
            Entregado: { $sum: "$ArrayMedicamentos.Productos.Cantidad" },
            Pendiente: { $first: "0" },
            Producto: { $first: "$ArrayMedicamentos.Productos.Nombre" },
            CantidadUnidadEquivalente: { $first: "$ArrayMedicamentos.Productos.Equivalencia" },
            Dosis: { $first: "0" },
            Concentracion: { $first: "0" },
            CodigoServicio: { $first: "$CodigoServicio" },
            Generico: { $first: "$ArrayMedicamentos.Generico" },
            CodigoPlan: { $first: "$IdPlan" },
            NombrePlan: { $first: "$NombrePlan" },
            CodigoAdministradora: { $first: "$CodigoErp" },
            NombreAdministradora: { $first: "$Erp" },
            CodigoCum: { $first: "$ArrayMedicamentos.Productos.CodigoCum" },
            NombreUsuario: { $first: "$ArrayMedicamentos.NombreUsuario" },
            MovimientoEntrega: { $first: "$ArrayMedicamentos.Productos.CodigoEntrega" },
            CantidadDevolver: { $sum: "$ArrayMedicamentos.Productos.Cantidad" },
            Lote: { $first: "$ArrayMedicamentos.Productos.Lote" },
            IdMovDetalle: { $first: "0" },
            Costo: { $first: "$ArrayMedicamentos.Productos.Costo" },
            IdDevolucion: { $first: "0" },
          }
        }
      ])

      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      return {
        status: status,
        datos: response,
        failure_code: failure_code,
        failure_message: failure_message,
      };

    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },

  informeDescuentos: async (objData) => {
    const cursores = [];
    try {
      //find query
      let query = {};

      if (objData.FechaInicio != null && objData.FechaInicio != "" && objData.FechaFin != null && objData.FechaFin != "") {
        let Fin = objData.FechaFin
        Fin = Fin + ":00.000Z"
        let FechaInicio = objData.FechaInicio
        FechaInicio = FechaInicio + ":00.000Z"
        query.FechaRegistro = { $gte: new Date(FechaInicio), $lte: new Date(Fin) };
      }
      if (objData.Sede) {
        query.CodigoCentroAtencion = objData.Sede;
      }



      //find object
      const responseQuery = Model.aggregate([
        { $match: query },
        { $unwind: "$ArrayMedicamentos" },
        { $unwind: "$ArrayMedicamentos.Productos" },
        {
          $addFields: {
            "ArrayMedicamentos.Productos.Cantidad": { $toDouble: "$ArrayMedicamentos.Productos.Cantidad" }
          }
        },
        {
          $addFields: {
            "ArrayMedicamentos.Aprovechamiento": { $toDouble: "$ArrayMedicamentos.Aprovechamiento" }
          }
        },  
        {
          $group: {
            _id: { IdentificacionPaciente: "$IdentificacionPaciente", Codigo: "$ArrayMedicamentos.Productos.Codigo", CodigoUnidadFuncional: "$CodigoUnidadFuncional", CodigoBodegaUsuario: "$CodigoBodegaUsuario" },
            FechaRegistro: { $first: "$FechaRegistro" },
            CantidadDevolver: { $first: "$matchingMedicamento.ArrayMedicamentos.CantidadDevolver" },
            Paciente: { $first: "$NombreCompleto" },
            IdentificacionPaciente: { $first: "$IdentificacionPaciente" },
            Edad: { $first: "$Edad" },
            CodigoUnidadFuncional: { $first: "$CodigoUnidadFuncional" },
            UnidadFuncional: { $first: "$UnidadFuncional" },
            Erp: { $first: "$Erp" },
            CentroAtencion: { $first: "$NombreCentroAtencion" },
            Caso: { $first: "$Caso" },
            Plan: { $first: "$Plan" },
            UsuarioFarmacia: { $first: "$UsuarioFarmacia" },
            TipoDocumento: { $first: "$TipoDocumento" },
            Medicamento: { $first: "$ArrayMedicamentos.Generico" },
            CantidadMedicamento: { $first: "$ArrayMedicamentos.Cantidad" },
            IdPrescripcion: { $first: "$ArrayMedicamentos.IdPrescripcion" },
            Producto: { $first: "$ArrayMedicamentos.Productos.Nombre" },
            CodigoEntrega: { $first: "$ArrayMedicamentos.Productos.CodigoEntrega" },
            Codigo: { $first: "$ArrayMedicamentos.Productos.Codigo" },
            CantidadProducto: { $sum: "$ArrayMedicamentos.Productos.Cantidad" },
            CantidadProductoAprov: { $sum: { $ifNull: ["$ArrayMedicamentos.Aprovechamiento", 0] } },
            CodigoBodegaUsuario: { $first: "$CodigoBodegaUsuario" },
            NombreBodegaUsuario: { $first: "$NombreBodegaUsuario" },
            CantidadDevolverA: { $first: "" }
          }
        },
        {
          $addFields: {
            CantidadRestante: {
              $subtract: [
                { $toDouble: "$CantidadProducto" }, // Convierte a número
                {
                  $add: [ // Suma varias propiedades 
                    { $ifNull: [{ $toDouble: "$CantidadProductoAprov" }, 0] },
                  ]
                }
              ]
            }
          }
        },
        {
          $addFields: {
            CantidadProducto: {
              $subtract: [
                { $toDouble: "$CantidadProducto" }, // Convierte a número
                {
                  $add: [ // Suma varias propiedades 
                    { $ifNull: [{ $toDouble: "$CantidadProductoAprov" }, 0] },
                  ]
                }
              ]
            }
          }
        },
        { $sort: { Codigo: 1, IdentificacionPaciente: 1, CodigoUnidadFuncional: 1, CodigoBodegaUsuario: 1 } }
      ]).allowDiskUse(true);

      const responseDQuery = ModelD.aggregate([
        { $match: query },
        {
          $unwind: "$ArrayMedicamentos"
        },
        {
          $lookup: {
            "from": "empresa_unidades",
            "localField": "UnidadFuncional",
            "foreignField": "Nombre",
            "as": "DataUnidad",
          }
        },
        {
          $addFields: {
            DataUnidad: { $arrayElemAt: ["$DataUnidad", 0] }  // Toma el primer item del array DataUnidad
          }
        }, 
        {
          $addFields: {
            "ArrayMedicamentos.CantidadDevolver": { $toDouble: "$ArrayMedicamentos.CantidadDevolver" }
          }
        }, 
       
        {
          $group: {
            _id: { IdentificacionPaciente: "$IdentificacionPaciente", Codigo: "$ArrayMedicamentos.Producto", CodigoUnidadFuncional: "$DataUnidad.Codigo", CodigoBodegaUsuario: "$CodigoBodegaUsuario" },
            FechaRegistro: { $first: "$FechaRegistro" },
            Paciente: { $first: "$NombreCompleto" },
            IdentificacionPaciente: { $first: "$IdentificacionPaciente" },
            Edad: { $first: "$Edad" },
            UnidadFuncional: { $first: "$UnidadFuncional" },
            CodigoUnidadFuncional: { $first: "$DataUnidad.Codigo" },
            Erp: { $first: "$Erp" },
            CentroAtencion: { $first: "$NombreCentroAtencion" },
            Caso: { $first: "$Caso" },
            Plan: { $first: "$Plan" },
            UsuarioFarmacia: { $first: "$UsuarioFarmacia" },
            TipoDocumento: { $first: "$TipoDocumento" },
            Medicamento: { $first: "$ArrayMedicamentos.Generico" },
            CantidadMedicamento: { $first: "$CantidadMedicamentos" },
            Producto: { $first: "$ArrayMedicamentos.Generico" },
            CodigoEntrega: { $first: "$ArrayMedicamentos.MovimientoEntrega" },
            Codigo: { $first: "$ArrayMedicamentos.Producto" },
            CantidadDevolver: { $sum: "$ArrayMedicamentos.CantidadDevolver" },
            CodigoBodegaUsuario: { $first: "$CodigoBodegaUsuario" },
            NombreBodegaUsuario: { $first: "$NombreBodegaUsuario" }
          }
        },
        { $sort: { Codigo: 1, IdentificacionPaciente: 1, CodigoUnidadFuncional: 1, CodigoBodegaUsuario: 1 } }
      ]).allowDiskUse(true);

      const responseDAQuery = ModelDA.aggregate([
        { $match: query },
        {
          $unwind: "$ArrayMedicamentos"
        },
        {
          $lookup: {
            "from": "empresa_unidades",
            "localField": "CodigoUnidadFuncional",
            "foreignField": "Codigo",
            "as": "DataUnidad",
          }
        },
        {
          $addFields: {
            DataUnidad: { $arrayElemAt: ["$DataUnidad", 0] }  // Toma el primer item del array DataUnidad
          }
        }, 
        {
          $addFields: {
            "ArrayMedicamentos.CantidadDevolver": { $toDouble: "$ArrayMedicamentos.CantidadDevolver" }
          }
        },
        {
          $group: {
            _id: { IdentificacionPaciente: "$IdentificacionPaciente", Codigo: "$ArrayMedicamentos.Producto", CodigoUnidadFuncional: "$CodigoUnidadFuncional", CodigoBodegaUsuario: "$CodigoBodegaUsuario" },
            FechaRegistro: { $first: "$FechaRegistro" },
            Paciente: { $first: "$NombreCompleto" },
            IdentificacionPaciente: { $first: "$IdentificacionPaciente" },
            Edad: { $first: "$Edad" },
            CodigoUnidadFuncional: { $first: "$CodigoUnidadFuncional" },
            UnidadFuncional: { $first: "$DataUnidad.Nombre" },
            Erp: { $first: "$Erp" },
            CentroAtencion: { $first: "$NombreCentroAtencion" },
            Caso: { $first: "$Caso" },
            Plan: { $first: "$Plan" },
            UsuarioFarmacia: { $first: "$UsuarioFarmacia" },
            TipoDocumento: { $first: "$TipoDocumento" },
            Producto: { $first: "$ArrayMedicamentos.Producto" },
            CodigoEntrega: { $first: "$DataBodega.CodigoEntrega" },
            Codigo: { $first: "$ArrayMedicamentos.Codigo" },
            CantidadDevolverA: { $sum: "$ArrayMedicamentos.CantidadDevolver" },
            CodigoBodegaUsuario: { $first: "$CodigoBodegaUsuario" },
            NombreBodegaUsuario: { $first: "$NombreBodegaUsuario" }
          }
        },
        { $sort: { Codigo: 1, IdentificacionPaciente: 1, CodigoUnidadFuncional: 1, CodigoBodegaUsuario: 1 } }
      ]).allowDiskUse(true);

      const paginado = objData.pagina !== undefined || objData.tamanoPagina !== undefined;
      const pagina = Math.max(1, parseInt(objData.pagina, 10) || 1);
      const tamanoPagina = Math.min(1000, Math.max(1, parseInt(objData.tamanoPagina, 10) || 500));
      const inicioPagina = (pagina - 1) * tamanoPagina;
      const datos = [];
      let total = 0;
      const agregarResultado = (registro) => {
        if (!paginado || (total >= inicioPagina && datos.length < tamanoPagina)) {
          datos.push(registro);
        }
        total++;
      };
      const camposClave = ["Codigo", "IdentificacionPaciente", "CodigoUnidadFuncional", "CodigoBodegaUsuario"];
      const compararClaves = (a, b) => {
        for (const campo of camposClave) {
          const valorA = a[campo] == null ? "" : String(a[campo]);
          const valorB = b[campo] == null ? "" : String(b[campo]);
          const comparacion = valorA < valorB ? -1 : valorA > valorB ? 1 : 0;
          if (comparacion !== 0) {
            return comparacion;
          }
        }
        return 0;
      };

      cursores.push(
        responseQuery.cursor({ batchSize: 500 }),
        responseDQuery.cursor({ batchSize: 500 }),
        responseDAQuery.cursor({ batchSize: 500 })
      );
      const iteradores = cursores.map(cursor => cursor[Symbol.asyncIterator]());
      const avanzarIterador = async (iterador) => {
        const resultado = await iterador.next();
        return resultado.done ? null : resultado.value;
      };
      let [dispensacion, devolucion, aprovechamiento] = await Promise.all(
        iteradores.map(avanzarIterador)
      );

      while (dispensacion || devolucion || aprovechamiento) {
        const registros = [dispensacion, devolucion, aprovechamiento].filter(Boolean);
        let registroMinimo = registros[0];
        for (const registro of registros.slice(1)) {
          if (compararClaves(registro, registroMinimo) < 0) {
            registroMinimo = registro;
          }
        }

        const usarDispensacion = dispensacion && compararClaves(dispensacion, registroMinimo) === 0;
        const usarDevolucion = devolucion && compararClaves(devolucion, registroMinimo) === 0;
        const usarAprovechamiento = aprovechamiento && compararClaves(aprovechamiento, registroMinimo) === 0;
        const registroDevolucion = usarDevolucion ? devolucion : null;
        const registroAprovechamiento = usarAprovechamiento ? aprovechamiento : null;
        const actuales = [dispensacion, devolucion, aprovechamiento];
        const siguientes = await Promise.all(iteradores.map((iterador, indice) => {
          const debeAvanzar = [usarDispensacion, usarDevolucion, usarAprovechamiento][indice];
          return debeAvanzar ? avanzarIterador(iterador) : Promise.resolve(actuales[indice]);
        }));
        [dispensacion, devolucion, aprovechamiento] = siguientes;

        if (usarDispensacion) {
          if (usarDevolucion) {
            registroMinimo.CantidadRestante -= registroDevolucion.CantidadDevolver;
            registroMinimo.CantidadDevolver = registroDevolucion.CantidadDevolver + registroMinimo.CantidadDevolver;
          }
          if (usarAprovechamiento) {
            registroMinimo.CantidadRestante -= registroAprovechamiento.CantidadDevolverA;
            registroMinimo.CantidadDevolverA = registroAprovechamiento.CantidadDevolverA + registroMinimo.CantidadDevolverA;
          }
          agregarResultado(registroMinimo);
        } else {
          if (usarAprovechamiento) {
            registroAprovechamiento.CantidadRestante = 0 - registroAprovechamiento.CantidadDevolverA;
            agregarResultado(registroAprovechamiento);
          }
          if (usarDevolucion) {
            registroDevolucion.CantidadRestante = 0 - registroDevolucion.CantidadDevolver;
            agregarResultado(registroDevolucion);
          }
        }
      }

      const paginacion = paginado ? {
        pagina,
        tamanoPagina,
        total,
        hayMas: inicioPagina + datos.length < total
      } : undefined;

      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        datos,
        paginacion,
        failure_code: failure_code,
        failure_message: failure_message,
      };

    } catch (e2) {
      await Promise.all(cursores.map(cursor => {
        if (typeof cursor.close === "function") {
          return Promise.resolve().then(() => cursor.close()).catch(() => undefined);
        }
        if (typeof cursor.destroy === "function") {
          cursor.destroy();
        }
        return Promise.resolve();
      }));
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },

  
  informePeriodo: async (objData) => {
    try {
      if (!objData.FechaInicio || !objData.FechaFin) {
        return {
          status: constants.FAILED_MESSAGE,
          datos: [],
          failure_code: 'MISSING_DATES',
          failure_message: 'FechaInicio y FechaFin son requeridas',
        };
      }

      // Función auxiliar para dividir el rango en períodos de 6 meses
      const dividirEnPeriodos = (fechaInicio, fechaFin) => {
        const periodos = [];
        let inicio = new Date(fechaInicio);
        const fin = new Date(fechaFin);

        while (inicio < fin) {
          let finPeriodo = new Date(inicio);
          finPeriodo.setMonth(finPeriodo.getMonth() + 6);
          
          if (finPeriodo > fin) {
            finPeriodo = fin;
          }

          periodos.push({
            inicio: new Date(inicio),
            fin: new Date(finPeriodo)
          });

          inicio = new Date(finPeriodo);
          inicio.setMilliseconds(inicio.getMilliseconds() + 1);
        }

        return periodos;
      };

      const añoActual = new Date().getFullYear();
      const periodos = dividirEnPeriodos(objData.FechaInicio, objData.FechaFin);

      // Pipeline optimizado sin proyecciones innecesarias
      const crearPipeline = (query) => [
        { $match: query },
        {
          $unwind: "$ArrayMedicamentos"
        },
        {
          $unwind: "$ArrayMedicamentos.Productos"
        },
        {
          $project: {
            _id: "$_id",
            FechaRegistro: "$FechaRegistro",
            Paciente: "$NombreCompleto",
            IdentificacionPaciente: "$IdentificacionPaciente",
            Edad: "$Edad",
            UnidadFuncional: "$UnidadFuncional",
            Erp: "$Erp",
            CentroAtencion: "$NombreCentroAtencion",
            Caso: "$Caso",
            Plan: "$Plan",
            UsuarioFarmacia: "$UsuarioFarmacia",
            TipoDocumento: "$TipoDocumento",
            Medicamento: "$ArrayMedicamentos.Generico",
            CantidadMedicamento: "$ArrayMedicamentos.Cantidad",
            Producto: "$ArrayMedicamentos.Productos.Nombre",
            CodigoEntrega: "$ArrayMedicamentos.Productos.CodigoEntrega",
            Codigo: "$ArrayMedicamentos.Productos.Codigo",
            CantidadProducto: "$ArrayMedicamentos.Productos.Cantidad",
            Aprovechamiento: "$ArrayMedicamentos.Aprovechamiento",
            NombreUnidadFuncional: "$ArrayMedicamentos.NombreUnidadFuncional",
            CodigoUnidadFuncional: "$ArrayMedicamentos.CodigoUnidadFuncional",
            CodigoBodegaUsuario: "$CodigoBodegaUsuario",
            NombreBodegaUsuario: "$NombreBodegaUsuario"
          }
        }
      ];

      let todosLosResultados = [];
      let totalPeriodos = periodos.length;
      let periodoActual = 0;

      for (const periodo of periodos) {
        periodoActual++;
        
        let query = {
          FechaRegistro: { $gte: periodo.inicio, $lte: periodo.fin }
        };

        if (objData.Sede) {
          query.CodigoCentroAtencion = objData.Sede;
        }

        const añoPeriodo = periodo.inicio.getFullYear();
        
        let ModeloAUsar;
        if (añoPeriodo < añoActual) {
          const existeEnHistorico = await ModelHistorico.findOne(query).select('_id').lean();
          ModeloAUsar = existeEnHistorico ? ModelHistorico : Model;
        } else {
          ModeloAUsar = Model;
        }

        console.log(`[${periodoActual}/${totalPeriodos}] Procesando ${periodo.inicio.toISOString().split('T')[0]} a ${periodo.fin.toISOString().split('T')[0]}`);
        
        const startTime = Date.now();

        // Usar cursor para streaming de datos
        const cursor = ModeloAUsar.aggregate(crearPipeline(query))
          .allowDiskUse(true)
          .cursor({ batchSize: 1000 });

        let countPeriodo = 0;
        let batch = [];
        const BATCH_SIZE = 5000;

        // Procesar con cursor usando for await...of
        for await (const doc of cursor) {
          batch.push(doc);
          countPeriodo++;

          // Cada 5000 registros, consolidar en el array principal
          if (batch.length >= BATCH_SIZE) {
            todosLosResultados = todosLosResultados.concat(batch);
            batch = [];
            
            // Log de progreso cada 10000 registros
            if (countPeriodo % 10000 === 0) {
              const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
              console.log(`   → ${countPeriodo} registros procesados en ${elapsed}s...`);
            }
          }
        }

        // Agregar el último batch
        if (batch.length > 0) {
          todosLosResultados = todosLosResultados.concat(batch);
        }

        const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
        console.log(`✓ Completado en ${elapsed}s: ${countPeriodo} registros | Total acumulado: ${todosLosResultados.length}`);
      }

      console.log(`\n✅ Proceso completo: ${todosLosResultados.length} registros totales`);

      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: todosLosResultados,
        failure_code: null,
        failure_message: null,
      };

    } catch (e2) {
      console.error('Error en informePeriodo:', e2.message);
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },

  informeMasivo: async (objData) => {
    try {
      if (!objData || !objData.FechaInicio || !objData.FechaFin) {
        return {
          status: constants.FAILED_MESSAGE,
          datos: [],
          failure_code: 'MISSING_DATES',
          failure_message: 'FechaInicio y FechaFin son requeridas',
        };
      }

      const dividirEnPeriodos = (fechaInicio, fechaFin) => {
        const periodos = [];
        let inicio = new Date(fechaInicio);
        const fin = new Date(fechaFin);

        while (inicio < fin) {
          let finPeriodo = new Date(inicio);
          finPeriodo.setMonth(finPeriodo.getMonth() + 6);

          if (finPeriodo > fin) {
            finPeriodo = fin;
          }

          periodos.push({
            inicio: new Date(inicio),
            fin: new Date(finPeriodo)
          });

          inicio = new Date(finPeriodo);
          inicio.setMilliseconds(inicio.getMilliseconds() + 1);
        }

        return periodos;
      };

      const pipelineBase = (query) => [
        { $match: query },
        { $unwind: '$ArrayMedicamentos' },
        { $unwind: '$ArrayMedicamentos.Productos' },
        {
          $project: {
            _id: '$_id',
            FechaRegistro: '$FechaRegistro',
            Paciente: '$NombreCompleto',
            IdentificacionPaciente: '$IdentificacionPaciente',
            Edad: '$Edad',
            UnidadFuncional: '$UnidadFuncional',
            Erp: '$Erp',
            CentroAtencion: '$NombreCentroAtencion',
            Caso: '$Caso',
            Plan: '$Plan',
            UsuarioFarmacia: '$UsuarioFarmacia',
            TipoDocumento: '$TipoDocumento',
            Medicamento: '$ArrayMedicamentos.Generico',
            CantidadMedicamento: '$ArrayMedicamentos.Cantidad',
            Producto: '$ArrayMedicamentos.Productos.Nombre',
            CodigoEntrega: '$ArrayMedicamentos.Productos.CodigoEntrega',
            Codigo: '$ArrayMedicamentos.Productos.Codigo',
            CantidadProducto: '$ArrayMedicamentos.Productos.Cantidad',
            Aprovechamiento: '$ArrayMedicamentos.Aprovechamiento',
            NombreUnidadFuncional: '$ArrayMedicamentos.NombreUnidadFuncional',
            CodigoUnidadFuncional: '$ArrayMedicamentos.CodigoUnidadFuncional',
            CodigoBodegaUsuario: '$CodigoBodegaUsuario',
            NombreBodegaUsuario: '$NombreBodegaUsuario'
          }
        }
      ];

      const yearActual = new Date().getFullYear();
      const periodos = dividirEnPeriodos(objData.FechaInicio, objData.FechaFin);
      let allResults = [];

      for (const periodo of periodos) {
        let query = {
          FechaRegistro: { $gte: new Date(periodo.inicio), $lte: new Date(periodo.fin) }
        };

        if (objData.Sede) {
          query.CodigoCentroAtencion = objData.Sede;
        }

        const yearPeriodo = periodo.inicio.getFullYear();
        const ModeloAUsar = yearPeriodo < yearActual ? ModelHistorico : Model;

        const cursor = ModeloAUsar.aggregate(pipelineBase(query))
          .allowDiskUse(true)
          .cursor({ batchSize: 1000 });

        let batch = [];
        const BATCH_SIZE = 5000;

        for await (const doc of cursor) {
          batch.push(doc);

          if (batch.length >= BATCH_SIZE) {
            allResults = allResults.concat(batch);
            batch = [];
          }
        }

        if (batch.length > 0) {
          allResults = allResults.concat(batch);
        }
      }
      
      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: allResults,
        failure_code: null,
        failure_message: null,
      };

    } catch (e2) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message,
      };
    }
  },


}; module.exports = repo;
