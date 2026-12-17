const constants = require('../../constants');
const repo = require('../../repositories/serviciosseguimiento');

module.exports = async (req, res) => {
  const response = await repo.actualizar(req.body || {});

  if (response.status !== constants.SUCCEEDED_MESSAGE) {
    res.status(500).json({ error: response.failure_message || 'Error' });
    return;
  }

  res.status(200).json(response);
};
