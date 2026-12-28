const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const routes = require('./routes')();
const app = express();

app.use(function (req, res, next) {
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Access-Control-Allow-Origin, authorization");
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, HEAD, PUT, PATCH, POST, DELETE, OPTIONS");
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

if (process.env.VERCEL) {
  const mongo = require('./helpers/mongo');
  let connectionPromise;

  app.use((req, res, next) => {
    if (mongo.isConnected()) {
      return next();
    }

    if (!connectionPromise) {
      connectionPromise = mongo.connect().finally(() => {
        connectionPromise = null;
      });
    }

    connectionPromise.then(() => next(), error => {
      console.error('MongoDB connection failed:', error.message);
      res.status(503).json({ errors: [{ message: 'Database unavailable' }] });
    });
  });
}

// Aumentar límites para payloads grandes (evidencias en Base64)
// Nota: si hay proxy (Nginx/Cloudflare/etc.) también debe ajustarse ahí.
const BODY_LIMIT = process.env.BODY_LIMIT || '50mb';
app.use(bodyParser.json({ limit: BODY_LIMIT }));
app.use(bodyParser.urlencoded({ extended: true, limit: BODY_LIMIT }));

// Static files (evidencias)
// Se sirve desde la carpeta raíz del proyecto: FARMACIAV2.0/uploads
app.use('/uploads', express.static(path.join(__dirname, '..', '..', 'uploads')));


// Load api routes
app.use('/', routes);

//Handling errors
app.use(async (error, req, res, next) => {
  console.error(`${req.method} ${req.url} ${error.message} ${error.stack}`);

  try {
    await console.error(`Error:\n*${req.method} ${req.url} \n*Stack Traze: * ${error.message} ${error.stack}`);
  } catch (error) {
    console.error(error);
  }
  try {
    return res.status(500).send({ errors: [{ message: error.message }] });
  } catch (error) {
    return next(error);
  }

});

module.exports = app;
