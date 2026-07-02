const constants = require('../../constants');
const repo = require('../../repositories/seguimientosalmacenamientos');

module.exports = async (req, res) => {
  try {
    const Mes = Number(req.body.Mes);
    const Ano = Number(req.body.Ano);
    const CodigoSede = req.body.CodigoSede;
    const Rondas = req.body.Rondas != null ? Number(req.body.Rondas) : 2;

    const response = await repo.informeAdherencia({ Mes, Ano, CodigoSede, Rondas });

    if (response.status !== constants.SUCCEEDED_MESSAGE) {
      res.status(500).json({ error: response.failure_message || 'Error' });
      return;
    }

    res.status(200).json(response);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
