const constants = require('../../constants');
const Model = require('../../models/solicitudes_requisiciones');
const ModelDispensacion = require('../../models/farmacia_dispensaciones_requisiciones');
const mongo = require('mongodb');

const repo = {

  listar: async (idEmpresa) => {
    try {
      //find query
      let query = { "SedeDestino": idEmpresa };

      //find object
      let response = await Model.find(query).sort({ 'Fecha': -1 });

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
      console.log("query buscar usuario", query);
      //find object
      let response = await Model.find(query).populate('Empresa').sort('PrimerNombre');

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

      let objFiltro = { _id: objData._id };

      //find object
      response = await Model.findOneAndUpdate(objFiltro, objData, { new: true }) // { new: true } para que retorne la data actualizada 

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

  eliminar: async (objdata) => {
    try {

      let status, failure_code, failure_message;
      let response = null;
        let objFiltro = { _id: objdata._id };
        let Estado = false;
        if(objdata.ArrayMedicamentos){
        for (let i = 0; i < objdata.ArrayMedicamentos.length; i++) {
          if (objdata.ArrayMedicamentos[i].Pendiente != 0) {
            Estado = true
          }
        }
      }
        if (Estado) {
          //find object
          let Array = [];
          for (let k = 0; k < objdata.ArrayMedicamentos.length; k++) {
            if (objdata.ArrayMedicamentos[k].Pendiente != 0) {
              // console.log('Pendiente --->', objdata.ArrayMedicamentos[k].Pendiente)
              objdata.ArrayMedicamentos[k].Cantidad = objdata.ArrayMedicamentos[k].Pendiente
              Array.push(objdata.ArrayMedicamentos[k])
            }
          }
          objdata.ArrayMedicamentos = Array
          response = await Model.findByIdAndUpdate(objFiltro, objdata);
        } else {

          //find object
          response = await Model.findOneAndRemove(objFiltro, objdata);
        }
      // }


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

  validarIngreso: async (findObject) => {
    try {

      //find object
      let response = await Model.find(findObject).populate('Empresa').sort('PrimerNombre');

      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        usuarios: response,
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

  validarIngreso2: async (findObject) => {
    try {

      let query = new Object({

        Login: { $regex: findObject.Login, $options: "i" }
        , Clave: findObject.Clave

      });
      console.log("query validar  22222", query);
      //find object
      let response = await Model.find(query, { _id: 1, Empresa: 1, Rol: 1, PrimerNombre: 1, NombreCompleto: 1 }).populate('Rol');
      console.log("response validar  22222", response);
      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        usuarios: response,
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
  listarporestado: async (objParameters) =>{
    try {
      //find query
      let query = {
        "SedeDestino": objParameters.value,
        "Estado": objParameters.key
      };
      // query = {};

      //let query = { "Codigo": "001" };

      //find object
      let response = await Model.find(query).sort({'Fecha': -1});
      // console.log(query);
      // console.log(response)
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
  listarPorIdentificacion: async (objParameters) => {
    try {
      //find query
      let query = {
        "Empresa": new mongo.ObjectID(objParameters.value),
        "Identificacion": objParameters.key
      };
      // query = {};

      //let query = { "Codigo": "001" };

      //find object
      let response = await Model.find(query).sort('Nombre');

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
  consultar: async ({ findObject }) => {
    try {

      //find query

      // let query = { "Empresa": new mongo.ObjectID(findObject.IdEmpresa) };
      let query = {};
      if (findObject.search) {
        query = { $or: [{ SedeDestino: { $regex: ".*" + findObject.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }, { Unidades: { $regex: ".*" + findObject.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }, { Observaciones: { $regex: ".*" + findObject.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }, { Usuario: { $regex: ".*" + findObject.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }, { txtFecha: { $regex: ".*" + findObject.search.replace(new RegExp(' ', 'g'), '.*'), $options: "i" } }] }

      }

      //find object
      let response = await Model.aggregate(
        [
          // { $match: query }
          { $match: query }
          , { $sort: { 'SedeDestino': 1 } }
        ]
      );

      // .find(query,{ $or: [ { quantity: { $lt: 20 } }, { price: 10 } ] } ).sort({ 'NombreCompleto': 1 }).skip(Number(findObject.start) > 0 ? Number(findObject.start) : 0).limit(Number(findObject.length));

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
        failure_message: e2.message
      };
    }
  },

  informe: async (objData) => {
    try {

      //find query  
      let query = {}
      let queryD = {}
      if (objData.FechaInicio != null && objData.FechaInicio != "" && objData.FechaFin != null && objData.FechaFin != "") {
        let Fin = objData.FechaFin
        Fin = Fin + ":00.000Z"
        let FechaInicio = objData.FechaInicio
        FechaInicio = FechaInicio + ":00.000Z"
        query.FechaRegistroDispensacion = { $gte: new Date(FechaInicio), $lte: new Date(Fin) };
        queryD.Fecha = { $gte: new Date(FechaInicio), $lte: new Date(Fin) };
      }

      if (objData.Sede && objData.Sede != null && objData.Sede != "") {
        query.Sede = objData.Sede
        queryD.SedeDestino = objData.Sede
      }


      let response = await Model.aggregate(
        [
          { $match: queryD },
          { $unwind: '$ArrayMedicamentos' },
          {
            $group: {
              _id: { Descripcion: "$ArrayMedicamentos.Descripcion"
                , Codigo: "$ArrayMedicamentos.Codigo"
                , Sede: "$SedeDestino", Unidades: "$Unidades" },
              SedeDestino: { $first: "$SedeDestino" },
              Unidades: { $first: "$Unidades" },
              Medicamento: { $first: "$ArrayMedicamentos.Descripcion" },
              CodigoMedicamento: { $first: "$ArrayMedicamentos.Codigo" },
              TotalSolicitado: { $sum: "$ArrayMedicamentos.Cantidad" },
              TotalPendiente: { $sum: "$ArrayMedicamentos.Pendiente" }
            }
          }
        ]
      );

      let responseDispensado = await ModelDispensacion.aggregate(
        [
          { $match: query },
          { $unwind: '$ArrayMedicamentos' },
          { $unwind: '$ArrayMedicamentos.Productos' },
          {
            $addFields: {
              "ArrayMedicamentos.Productos.Cantidad": { $toDouble: "$ArrayMedicamentos.Productos.Cantidad" }
            }
          },
          {
            $group: {
              _id: {
                Producto: "$ArrayMedicamentos.Productos.Nombre",
                Codigo: "$ArrayMedicamentos.Productos.Codigo",
                Medicamento: "$ArrayMedicamentos.Descripcion",
                CodigoMedicamento: "$ArrayMedicamentos.Codigo",
                Sede: "$Sede",
                Unidades: "$Unidades"
              },
              SedeDestino: { $first: "$Sede" },
              Unidades: { $first: "$Unidades" },
              Producto: { $first: "$ArrayMedicamentos.Productos.Nombre" },
              CodigoProducto: { $first: "$ArrayMedicamentos.Productos.Codigo" },
              Medicamento: { $first: "$ArrayMedicamentos.Descripcion" },
              CodigoMedicamento: { $first: "$ArrayMedicamentos.Codigo" },
              CantidadDispensada: { $sum: "$ArrayMedicamentos.Productos.Cantidad" }
            }
          }
        ]
      );

      // Cruce de resultados
      let reporte = response.map(solicitud => {
        // Buscar dispensación correspondiente por código de medicamento y sede
        let dispensado = responseDispensado.find(d =>
          d.CodigoMedicamento === solicitud.CodigoMedicamento &&
          d.Medicamento === solicitud.Medicamento &&
          d.SedeDestino === solicitud.SedeDestino &&
          d.Unidades === solicitud.Unidades
        );
        return {
          SedeDestino: solicitud.SedeDestino,
          Unidades: solicitud.Unidades,
          Medicamento: solicitud.Medicamento,
          CodigoMedicamento: solicitud.CodigoMedicamento,
          TotalSolicitado: solicitud.TotalSolicitado,
          TotalPendiente: solicitud.TotalPendiente,
          CantidadDispensada: dispensado ? dispensado.CantidadDispensada : 0,
          Producto: dispensado ? dispensado.Producto : null,
          CodigoProducto: dispensado ? dispensado.CodigoProducto : null
        };
      });

      responseDispensado.forEach(dispensado => {
        let existe = reporte.find(r =>
          r.CodigoMedicamento === dispensado.CodigoMedicamento &&
          r.SedeDestino === dispensado.SedeDestino &&
          r.Unidades === dispensado.Unidades
        );
        if (!existe) {
          reporte.push({
            SedeDestino: dispensado.SedeDestino,
            Unidades: dispensado.Unidades,
            Medicamento: dispensado.Medicamento,
            CodigoMedicamento: dispensado.CodigoMedicamento,
            TotalSolicitado: dispensado.CantidadDispensada,
            TotalPendiente: 0,
            CantidadDispensada: dispensado.CantidadDispensada,
            Producto: dispensado.Producto,
            CodigoProducto: dispensado.CodigoProducto
          });
        }
      });

      //set values
      let status, failure_code, failure_message;

      status = constants.SUCCEEDED_MESSAGE;

      //return response
      return {
        status: status,
        datos: reporte,
        failure_code: failure_code,
        failure_message: failure_message,
      };

    } catch (e2) {

      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e2.code,
        failure_message: e2.message
      };
    }
  },

  obtenerResumenUltimosTresMeses: async () => {
    try {
      const now = new Date();
      const inicioMesActual = new Date(now.getFullYear(), now.getMonth(), 1);
      const inicioRango = new Date(inicioMesActual.getFullYear(), inicioMesActual.getMonth() - 2, 1);

      const responseSolicitudes = await Model.aggregate([
        {
          $match: {
            Fecha: { $gte: inicioRango, $lte: now }
          }
        },
        {
          $project: {
            year: { $year: "$Fecha" },
            month: { $month: "$Fecha" },
            solicitadas: { $literal: 1 }
          }
        },
        {
          $group: {
            _id: {
              year: "$year",
              month: "$month"
            },
            solicitadas: { $sum: "$solicitadas" }
          }
        }
      ]).allowDiskUse(true);

      const responseEntregadas = await ModelDispensacion.aggregate([
        {
          $match: {
            FechaRegistroDispensacion: { $gte: inicioRango, $lte: now }
          }
        },
        {
          $project: {
            year: { $year: "$FechaRegistroDispensacion" },
            month: { $month: "$FechaRegistroDispensacion" },
            entregadas: { $literal: 1 }
          }
        },
        {
          $group: {
            _id: {
              year: "$year",
              month: "$month"
            },
            entregadas: { $sum: "$entregadas" }
          }
        }
      ]).allowDiskUse(true);

      const meses = [];
      for (let i = 2; i >= 0; i--) {
        const fecha = new Date(inicioMesActual.getFullYear(), inicioMesActual.getMonth() - i, 1);
        meses.push({
          year: fecha.getFullYear(),
          month: fecha.getMonth() + 1,
          label: fecha.toLocaleString('es-CO', { month: 'long' })
        });
      }

      const data = meses.map((mes) => {
        const solicitudesMes = responseSolicitudes.find(
          (item) => item._id.year === mes.year && item._id.month === mes.month
        );

        const entregadasMes = responseEntregadas.find(
          (item) => item._id.year === mes.year && item._id.month === mes.month
        );

        const solicitadas = solicitudesMes ? solicitudesMes.solicitadas : 0;
        const confirmadas = entregadasMes ? entregadasMes.entregadas : 0;
        const pendientes = Math.max(solicitadas - confirmadas, 0);

        return {
          month: mes.month,
          year: mes.year,
          label: mes.label,
          solicitadas,
          confirmadas,
          pendientes
        };
      });

      const totales = data.reduce((acc, item) => {
        acc.solicitadas += item.solicitadas;
        acc.confirmadas += item.confirmadas;
        acc.pendientes += item.pendientes;
        return acc;
      }, { solicitadas: 0, confirmadas: 0, pendientes: 0 });

      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: {
          months: data,
          totales,
          rango: {
            desde: inicioRango,
            hasta: now
          }
        },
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
