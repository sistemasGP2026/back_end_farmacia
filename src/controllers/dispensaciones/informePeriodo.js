const inputValidation = require('../../middlewares/inputValidation');
const schema = require('./find.schema');
const rolesRepository = require('../../repositories/dispensaciones');
const constants = require('../../constants');

const validate = inputValidation.validate(schema);

async function handler(req, res, next) {
  try {

    
    //find
    let response = await rolesRepository.informePeriodo(req.body);
    
    //set status code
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
    //Response Object
    let oResponse = {
      datos: response.datos,
      Error: false,
      Count: response.datos ? response.datos.length : 0,
      Message: response.failure_message,
      Code: response.failure_code
    }
    //Return
    res.status(statusCode).json(oResponse);

  } catch (e) {
    //set status code
    const statusCode = 500;
    //Response Object
    const oResponse = {
      Error: true,
      Count: 0,
      Message: 'Ha ocurrido un error'
    }
    //Return
    res.status(statusCode).json(oResponse);
  }
}

module.exports = handler;
