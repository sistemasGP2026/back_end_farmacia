var config = {
  env: 'production',
  db: {
    
    mongo: {
      MONGO_HOST:  'farmacia-shard-00-00.xnlwsi.mongodb.net:27017,farmacia-shard-00-01.xnlwsi.mongodb.net:27017,farmacia-shard-00-02.xnlwsi.mongodb.net:27017'
      ,MONGO_PORT: '27017'
      ,MONGO_SSL: 1
      ,MONGO_DATABASE: 'Desarrollo'
      ,MONGO_USER: 'Farmacia'
      ,MONGO_PASSWORD: 'Gd3SS4KVh9uuBdPd'
      ,MONGO_AUTH_SOURCE: 'admin'
      ,MONGO_REPLICASET:'atlas-118era-shard-0'
    }
    
  }, server: {
    host: '0.0.0.0',
    port: 3019,
    enableDebugMode: true,
  },
  scheduler: {
    archivePrescriptions: {
      enabled: false,
      intervalMinutes: 30,
      hoursThreshold: 48,
      batchSize: 500,
      maxBatchesPerRun: 10,
      runOnStart: true,
    }
  },
  newrelic: {
    app_name: 'Mongo-Api-RIAS',
    license_key: '048f32b982b19d50b7d442b06a487923ffcb7692'
  }
};

module.exports = Object.freeze(config);
