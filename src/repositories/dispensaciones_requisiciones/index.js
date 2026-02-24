const constants = require("../../constants");
const Model = require("../../models/farmacia_dispensaciones_requisiciones");
const uuidv1 = require("../../../node_modules/uuid/v1");
const mongo = require("mongodb");
const consecutivosmodel = require("../../models/consecutivos");

const v1options = {
  node: [0x01, 0x23, 0x45, 0x67, 0x89, 0xab],
  clockseq: 0x1234,
  msecs: new Date().getTime(),
  nsecs: 5678,
};

uuidv1(v1options);

const repo = {
  listar: async (idEmpresa) => {
    try {
      //find query
      let query = { Empresa: new mongo.ObjectID(idEmpresa) };
      // let query = {
      //   "ArrayMedicamentos.Estado": "Dispensado",
      //   // "Borrador": false,
      // };

      //find object
      let response = await Model.find(query).sort({
        FechaRegistroDispensacion: -1,
      });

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
      let response = await Model.find(query).sort("Nombre");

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
      let ArrayMedicamentos = objData.ArrayMedicamentos;
      if (objData.ArrayMedicamentos) {
        for (let i = 0; i < ArrayMedicamentos.length; i++) {
          let RespuestaConsecutivo = await consecutivosmodel
            .find({ Prefijo: "REQ" })
            .sort("Prefijo");

          let Prefijo = RespuestaConsecutivo[0].Prefijo;
          let Mascara = RespuestaConsecutivo[0].Mascara;
          let Valor = RespuestaConsecutivo[0].Valor;
          let largo = RespuestaConsecutivo[0].Valor.length;

          let Diguito = "0000";
          if (Valor && Mascara && Valor < 9999) {
            Valor = Number(Valor) + 1;
            largo = "-" + largo;
            Diguito = Mascara.substr(Number(largo)) + Valor;
          } else {
            Diguito = Valor;
          }

          let Consecutivo = Prefijo + Diguito;
          let data = RespuestaConsecutivo;
          let objConsecutivo = {};
          objConsecutivo._id = data[0]._id;
          objConsecutivo.Valor = Valor;
          let objFiltro = { _id: objConsecutivo._id };
          ArrayMedicamentos[i].Consecutivo = Consecutivo;
          ArrayMedicamentos[i].Estado = "Dispensado";
          let DatosConsecutivosActualizar =
            await consecutivosmodel.findOneAndUpdate(objFiltro, objConsecutivo);
        }
      } else {
        console.log("no existia");
      }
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

  actualizar: async (objData) => {
    try {
      let status, failure_code, failure_message;
      let response = null;
      for (let i = 0; i < objData.length; i++) {
        let objFiltro = { _id: objData[i]._id };

        //find object
        response = await Model.findOneAndUpdate(objFiltro, objData[i]);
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
  listarporestado: async (objParameters) => {
    try {
      //find query
      let query = {
        Empresa: new mongo.ObjectID(objParameters.Empresa),
        Sede: objParameters.value,
        Estado: objParameters.key,
      };
      // query = {};

      //let query = { "Codigo": "001" };

      //find object
      let response = await Model.find(query).sort({
        FechaRegistroDispensacion: -1,
      });
      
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
  listarporsede: async (objParameters) => {
    try {
      //find query
      let query = {
        Destino: objParameters.value,
        Estado: objParameters.key,
      };
      // query = {};

      //let query = { "Codigo": "001" };

      //find object
      let response = await Model.find(query).sort("Estado");
      
      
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

      if (objData.Usuario != null && objData.Usuario != "") {
        objFiltroMatch.Usuario = objData.Usuario;
      }
      if (
        objData.IdentificacionPaciente != null &&
        objData.IdentificacionPaciente != ""
      ) {
        objFiltroMatch.IdentificacionPaciente = objData.IdentificacionPaciente;
      }
      if (
        objData.NombreUnidadFuncional != null &&
        objData.NombreUnidadFuncional != ""
      ) {
        objFiltroMatch.NombreUnidadFuncional = objData.NombreUnidadFuncional;
      }
      if (objData.NombrePabellon != null && objData.NombrePabellon != "") {
        objFiltroMatch.NombrePabellon = objData.NombrePabellon;
      }
      if (
        objData.FechaInicio != null &&
        objData.FechaInicio != "" &&
        objData.FechaFin != null &&
        objData.FechaFin != ""
      ) {
        objFiltroMatch.FechaRegistro = {
          $gte: new Date(objData.FechaInicio),
          $lte: new Date(objData.FechaFin),
        };
      }
      if (
        objData.Sede != null &&
        objData.Sede != "" &&
        objData.Sede != undefined
      ) {
        objFiltroMatch.CodigoCentroAtencion = objData.Sede;
      }
      if (
        objData.search != null &&
        objData.search != "" &&
        objData.search != undefined
      ) {
        query = {
          $or: [
            {
              IdentificacionPaciente: {
                $regex:
                  ".*" + objData.search.replace(new RegExp(" ", "g"), ".*"),
                $options: "i",
              },
            },
            {
              Usuario: {
                $regex:
                  ".*" + objData.search.replace(new RegExp(" ", "g"), ".*"),
                $options: "i",
              },
            },
            {
              Pabellon: {
                $regex:
                  ".*" + objData.search.replace(new RegExp(" ", "g"), ".*"),
                $options: "i",
              },
            },
            {
              NombreCentroAtencion: {
                $regex:
                  ".*" + objData.search.replace(new RegExp(" ", "g"), ".*"),
                $options: "i",
              },
            },
            {
              TipoDocumento: {
                $regex:
                  ".*" + objData.search.replace(new RegExp(" ", "g"), ".*"),
                $options: "i",
              },
            },
          ],
        };
      }
      //find object
      let response = await Model.aggregate([
        {
          $match: objFiltroMatch,
        },
        {
          $match: query,
        },
        { $sort: { FechaRegistro: -1 } },
      ]);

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

  eliminar: async (objdata) => {
    try {
      let status, failure_code, failure_message;
      let response = null;
      let objFiltro = { _id: objdata._id };
      let Estado = false;
      if (objdata.ArrayMedicamentos) {
        for (let i = 0; i < objdata.ArrayMedicamentos.length; i++) {
          if (objdata.ArrayMedicamentos[i].Pendiente != 0) {
            Estado = true;
          }
        }
      }
      if (Estado) {
        //find object
        let Array = [];
        for (let k = 0; k < objdata.ArrayMedicamentos.length; k++) {
          if (objdata.ArrayMedicamentos[k].Pendiente != 0) {
            // console.log('Pendiente --->', objdata.ArrayMedicamentos[k].Pendiente)
            objdata.ArrayMedicamentos[k].Cantidad =
              objdata.ArrayMedicamentos[k].Pendiente;
            Array.push(objdata.ArrayMedicamentos[k]);
          }
        }
        objdata.ArrayMedicamentos = Array;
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

  eliminar: async (objData) => {
    try {
      let status, failure_code, failure_message;

      let arrayEliminar = [];
      for (let n = 0; n < objData.ArrayMedicamentos.length; n++) {
        if (objData.ArrayMedicamentos[n].Estado === "Dispensado") {
          arrayEliminar.push(objData.ArrayMedicamentos[n]);
        }
      }

      let objFiltro = { _id: objData._id };
      let response = await Model.findOneAndUpdate(objFiltro, {
        ArrayMedicamentos: arrayEliminar,
      });


      //find object

      // for (let n = 0; n < objData.length; n++) {
      //   for (let k = 0; k < objData[n].ArrayMedicamentos.length; k++) {
      //     if (objData[n].ArrayMedicamentos[k].length != 0) {
      //       let objFiltro = { _id: objData[i]._id };
      //       let Filtrob = {$pull: { "ArrayMedicamentos": objData[n].ArrayMedicamentos[k]._id }};
      //       console.log("pull",Filtrob)

      //       let response = await Model.findOneAndUpdate(objFiltro, Filtrob);
      //     } else {
      //       console.log("No lleva nada no guarda");
      //     }
      //   }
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

  // eliminar: async (objData) => {
  //   try {
  //     let status, failure_code, failure_message;
  //     let arrayfiltro = []
  //     let arrayEliminar = []
  //     console.log('Data del eliminar ---->', objData);
  //     for (let i = 0; i < objData.length; i++) {
  //       let objFiltro = { _id: objData[i]._id };
  //       console.log('objfiltro',objFiltro)
  //       arrayfiltro.push(objFiltro)
  //       for (let n = 0; n < objData[i].ArrayMedicamentos.length; n++) {
  //         if(objData[i].ArrayMedicamentos[n].Estado === "Recibido"){

  //           arrayEliminar.push(objData[i].ArrayMedicamentos[n]._id)

  //         }

  //       }

  //     }

  //     let objfiltro2 = { _id: arrayEliminar}
  //     console.log("Filtro", arrayfiltro);
  //     console.log("ArrayEliminar", objfiltro2);
  //     let response = await Model.updateMany(objFiltro[0], {$pull : {ArrayMedicamentos : objfiltro2}}  );
  //     //find object

  //     // for (let n = 0; n < objData.length; n++) {
  //     //   for (let k = 0; k < objData[n].ArrayMedicamentos.length; k++) {
  //     //     if (objData[n].ArrayMedicamentos[k].length != 0) {
  //     //       let objFiltro = { _id: objData[i]._id };
  //     //       let Filtrob = {$pull: { "ArrayMedicamentos": objData[n].ArrayMedicamentos[k]._id }};
  //     //       console.log("pull",Filtrob)

  //     //       let response = await Model.findOneAndUpdate(objFiltro, Filtrob);
  //     //     } else {
  //     //       console.log("No lleva nada no guarda");
  //     //     }
  //     //   }
  //     // }

  //     //set values
  //     if (response != null && response.length > 0) {
  //       //Set status
  //       status = constants.SUCCEEDED_MESSAGE;
  //     } else {
  //       //Set status
  //       status = constants.SUCCEEDED_MESSAGE;
  //     }

  //     //return response
  //     return {
  //       status: status,
  //       datos: response,
  //       failure_code: failure_code,
  //       failure_message: failure_message,
  //     };
  //   } catch (e2) {
  //     return {
  //       status: constants.INTERNAL_ERROR_MESSAGE,
  //       failure_code: e2.code,
  //       failure_message: e2.message,
  //     };
  //   }
  // },
};
module.exports = repo;
