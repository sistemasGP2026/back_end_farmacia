const mongoose = require("mongoose");
const schema = mongoose.Schema;

const medicamentosSchema = schema({
  Sede: String,
  IdEmpresa: String,
  Atc: String,
  CodMed:  {
    type: String,
    unique: true,
  },
  CodPos: String,
  Descripcion: String,
  Grupo: String,
  Forma: String,
  Concentracion: String,
  Productos: [
    {
      Codigo: String,
      Nombre: String,
      Descripcion: String,
      Id: String,
      Forma: String,
      Equivalencia: String,
    },
  ],
  IdSoftware: String,
  Software: String,
});

const medicamentos = mongoose.model(
  "farmacia_relmediproductos",
  medicamentosSchema
);
module.exports = medicamentos;
