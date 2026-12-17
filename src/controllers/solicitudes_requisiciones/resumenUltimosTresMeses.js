const repository = require('../../repositories/solicitudes_requisiciones');
const constants = require('../../constants');

async function handler(req, res, next) {
  try {
    const response = await repository.obtenerResumenUltimosTresMeses();

    let statusCode;
    switch (response.status) {
      case constants.NOT_FOUND_ERROR_MESSAGE:
        statusCode = 404;
        break;
      case constants.INTERNAL_ERROR_MESSAGE:
        statusCode = 500;
        break;
      default:
        statusCode = 200;
    }

    const oResponse = {
      datos: response.datos,
      Error: false,
      Mensaje: 'OK'
    };

    if (statusCode !== 200) {
      oResponse.status = response.status;
      oResponse.code = response.failure_code;
      oResponse.Error = true;
      oResponse.Mensaje = response.failure_message;
    }

    res.status(statusCode).send(oResponse);
  } catch (error) {
    next(error);
  }
}

module.exports = handler;