const mongoose = require('mongoose');
const schema = mongoose.Schema;

const solicitudemosSchema = schema({
    IdPaciente : String,
    TipoID : String,
    IdentificacionPaciente : String,
    Nom1Paciente : String,
    Nom2Paciente : String,
    APe1Paciente : String,
    Ape2Paciente : String,
    Sexo : String,
    Sangre : String,
    NombreCompleto: String,
    FechaSolicitud: Date,
    FechaNacimiento: Date,
    Caso: String,
    CodigoCentroAtencion: String,
    NombreCentroAtencion: String,
    CodigoUnidadFuncional: String,
    NombreUnidadFuncional: String,
    CodigoCama: String,
    NombreCama: String,
    Origen: String,
    CodigoModulo: String,
    NombreModulo: String,
    CodigoPlan: Number,
    NombrePlan: String,
    CodigoAdministradora: String,
    NombreAdministradora: String,
    IdentificacionUsuario: String,
    Usuario: String,
    NombreUsuario: String,
    CodigoEspecialidad: String,
    DescripEspecialidad: String,   
    EstadoProcesado : String, 
    FechaProcesado: String,
    ArraySolicitudes: [
        {
            IdServicio: String,
            Cups: String,
            Nombre: String,
            Descripcion: String
        }
    ]
});

const solicitudesmos = mongoose.model('cirugiasolicitudes', solicitudemosSchema);
module.exports = solicitudesmos;