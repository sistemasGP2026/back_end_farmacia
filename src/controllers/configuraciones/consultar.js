const repository = require('../../repositories/configuraciones');
async function handler(req, res, next) {
    try {

        let findObject = {
            start: req.body.start
            , length: req.body.length
            , search: req.body.search
            , order: req.body.order
            , columns: req.body.columns
            , IdEmpresa: req.body.IdEmpresa
        };

        let response = await repository.consultar({ findObject });

        //set status code
        let statusCode = 200;

        //Response Object
        let oResponse = {
            data: response.data,
            recordsTotal: response.recordsTotal,
            recordsFiltered: response.recordsFiltered,
            Error: false,
            Mensaje: "OK"
        };

        res.status(statusCode).send(oResponse);

    } catch (error) {
        next(error);
    }
}

module.exports = handler;
