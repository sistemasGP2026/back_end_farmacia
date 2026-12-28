const path = require('path');
const config = require('./../config');
const NODE_ENV = config.env;
const PORT = config.server.port;


//NewRelic
if (NODE_ENV === 'production' || NODE_ENV === 'test' || NODE_ENV === 'dev') {
    require('newrelic');
}

const mongo = require('./helpers/mongo');
const { startArchivePrescriptionsScheduler } = require('./jobs/archivePrescriptionsScheduler');
mongo.connect().then((res) => {
    if (res) {
        startArchivePrescriptionsScheduler();
        //Express Server
        const app = require('./app');
        app.listen(PORT, () => {
            console.log(`Listening on port ${PORT} running ${NODE_ENV} environment`);

            if (mongo.isConnected()) {
                console.log(`Mongo isConnected:${mongo.isConnected()} on ${NODE_ENV} environment`);
            }
        });
    }
}).catch(err => {
    console.error('Backend startup failed:', err.message);
    process.exitCode = 1;
});