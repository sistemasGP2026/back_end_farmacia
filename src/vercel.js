// Entrada para Vercel (prueba). En los servidores propios se sigue usando src/index.js.
// Variable de entorno: MONGO_URL = mongodb+srv://usuario:clave@servidor/FarmaciaPrueba
//
// La API todavia no pide autenticacion y en Vercel queda en internet: por eso aqui solo se
// admite una base cuyo nombre termine en "Prueba" (datos ficticios), nunca la de pacientes.
const mongo = require('./helpers/mongo');
const app = require('./app');

const nombreBase = () => {
    const m = /^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]+)/.exec(process.env.MONGO_URL || '');
    return m ? m[1] : '';
};

let conexion = null;
const conectar = () => {
    if (mongo.isConnected()) return Promise.resolve(true);
    if (!conexion) {
        conexion = mongo.connect().then((ok) => {
            if (!ok) conexion = null; // reintentar en la siguiente peticion
            return ok;
        });
    }
    return conexion;
};

const error = (res, message) => {
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.end(JSON.stringify({ errors: [{ message }] }));
};

module.exports = async (req, res) => {
    if (!/Prueba$/.test(nombreBase())) {
        return error(res, 'MONGO_URL debe apuntar a una base de prueba (nombre terminado en "Prueba").');
    }
    if (!(await conectar())) return error(res, 'No hay conexion con la base de datos.');
    return app(req, res);
};
