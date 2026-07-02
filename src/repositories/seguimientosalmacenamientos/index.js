const constants = require('../../constants');
const objModel = require('../../models/seguimientosalmacenamientos');
const objAspectosModel = require('../../models/seguimiento_aspectos');
const objServiciosSeguimientoModel = require('../../models/servicios_seguimiento');
const objHistoricoModel = require('../../models/seguimientosalmacenamientos_historicos');
const axios = require('axios');
const path = require('path');
const fs = require('fs');

const DEFAULT_SERVICIOS_ORDER = [
  'URG-OBS-REA',
  'URG-OBS',
  'UCI',
  'CIRUG',
  'HEMODINAMIA',
  'HOSP 6',
  'HOSP 5',
  'HOSP 4',
  'HOSP 3',
  'LAB - G.RADIO',
];

function sortServicios(servicios) {
  const orderIndex = new Map(DEFAULT_SERVICIOS_ORDER.map((s, idx) => [s, idx]));
  return [...servicios].sort((a, b) => {
    const ia = orderIndex.has(a) ? orderIndex.get(a) : 999;
    const ib = orderIndex.has(b) ? orderIndex.get(b) : 999;
    if (ia !== ib) return ia - ib;
    return String(a).localeCompare(String(b), 'es');
  });
}

function parseCodigoParts(codigo) {
  if (!codigo) return [];
  return String(codigo)
    .split('.')
    .map((p) => {
      const n = Number(p);
      return Number.isFinite(n) ? n : p;
    });
}

function sortByCodigo(a, b) {
  const pa = parseCodigoParts(a.Codigo);
  const pb = parseCodigoParts(b.Codigo);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const va = pa[i];
    const vb = pb[i];
    if (va == null) return -1;
    if (vb == null) return 1;
    if (typeof va === 'number' && typeof vb === 'number') {
      if (va !== vb) return va - vb;
    } else {
      const cmp = String(va).localeCompare(String(vb), 'es');
      if (cmp !== 0) return cmp;
    }
  }
  return 0;
}

function normalizeEvidenciaUrls(evidenciaUrl, evidenciaUrls) {
  const fromArray = Array.isArray(evidenciaUrls)
    ? evidenciaUrls.map((u) => String(u || '').trim()).filter(Boolean)
    : [];
  const single = String(evidenciaUrl || '').trim();
  const all = single ? [single, ...fromArray] : [...fromArray];
  return Array.from(new Set(all));
}

function normalizeAspecto(aspecto) {
  const urls = normalizeEvidenciaUrls(aspecto.EvidenciaUrl, aspecto.EvidenciaUrls);
  if (urls.length === 0) {
    return {
      ...aspecto,
      EvidenciaUrl: '',
      EvidenciaUrls: [],
    };
  }
  
  return {
    ...aspecto,
    EvidenciaUrl: urls[0] || '',
    EvidenciaUrls: urls,
  };
}

const repo = {
  listar: async (CodigoSede) => {
    try {
      const responseRaw = await objModel.find({ CodigoSede }).sort('-Fecha');
      const response = responseRaw.map((r) => {
        const doc = r.toObject ? r.toObject() : r;
        const aspectos = Array.isArray(doc.Aspectos) ? doc.Aspectos.map(normalizeAspecto) : [];
        return {
          ...doc,
          Aspectos: aspectos,
        };
      });
      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: response,
      };
    } catch (e) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e.code,
        failure_message: e.message,
      };
    }
  },

  buscar: async ({ findObject }) => {
    try {
      const query = {};
      query[findObject.key] = findObject.value;

      const responseRaw = await objModel.find(query).sort('-Fecha');
      const response = responseRaw.map((r) => {
        const doc = r.toObject ? r.toObject() : r;
        const aspectos = Array.isArray(doc.Aspectos) ? doc.Aspectos.map(normalizeAspecto) : [];
        return {
          ...doc,
          Aspectos: aspectos,
        };
      });
      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: response,
      };
    } catch (e) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e.code,
        failure_message: e.message,
      };
    }
  },

  insertar: async (objData) => {
    try {
      const servicioCodigo = objData.Servicio || '';
      const servicioNombre = objData.ServicioNombre || '';
      const servicioId = objData.ServicioId || null;
      const fechaActualUTC = new Date();
      // Calcula la fecha y hora actual en UTC-5
      const fechaActual = new Date(fechaActualUTC.setHours(fechaActualUTC.getHours() - 5));
      const aspectosNormalizados = Array.isArray(objData.Aspectos)
        ? objData.Aspectos.map(normalizeAspecto)
        : [];

      const payload = {
        ...objData,
        // Normalizar/forzar presencia de los nuevos campos
        Servicio: servicioCodigo,
        ServicioNombre: servicioNombre,
        ServicioId: servicioId,
        Aspectos: aspectosNormalizados,
        CreatedAt: fechaActual,
        UpdatedAt: fechaActual,
      };

      const response = await objModel.insertMany([payload]);

      const created = Array.isArray(response) && response.length > 0 ? response[0] : null;
      const seguimientoId = created._id;
      if (seguimientoId && Array.isArray(payload.Aspectos) && payload.Aspectos.length > 0) {
        const fechaRealizacion = payload.Fecha ? new Date(payload.Fecha) : null;
        const aspectosDocs = payload.Aspectos.map(a => ({
          SeguimientoId: seguimientoId,
          Servicio: payload.Servicio,
          FechaRealizacion: fechaRealizacion,
          Hora: payload.Hora,
          Grupo: a.Seccion || 'OTROS',
          Codigo: a.Codigo,
          Pregunta: a.Pregunta,
          Resultado: a.Resultado,
          Observaciones: a.Observaciones,
          EvidenciaUrl: a.EvidenciaUrl,
          EvidenciaUrls: a.EvidenciaUrls,
          CodigoSede: payload.CodigoSede,
          CreatedAt: fechaActual,
          UpdatedAt: fechaActual,
        }));

        try {
          await objAspectosModel.insertMany(aspectosDocs);
        } catch (eAspectos) {
          await objModel.findByIdAndRemove(seguimientoId);
          throw eAspectos;
        }
      }

      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: response,
      };
    } catch (e) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e.code,
        failure_message: e.message,
      };
    }
  },

  actualizar: async (objData) => {
    try {
      const objFiltro = { _id: objData._id };
      const aspectosNormalizados = Array.isArray(objData.Aspectos)
        ? objData.Aspectos.map(normalizeAspecto)
        : [];
      const payload = {
        ...objData,
        Servicio: objData.Servicio || '',
        ServicioNombre: objData.ServicioNombre || '',
        ServicioId: objData.ServicioId || null,
        Aspectos: aspectosNormalizados,
        UpdatedAt: new Date(),
      };
      const fechaActualUTC = new Date();
      // Calcula la fecha y hora actual en UTC-5
      const fechaActual = new Date(fechaActualUTC.setHours(fechaActualUTC.getHours() - 5));
      const response = await objModel.findOneAndUpdate(objFiltro, payload, { new: true });

      const seguimientoId = objData._id;
      if (seguimientoId) {
        await objAspectosModel.deleteMany({ SeguimientoId: seguimientoId });

        if (Array.isArray(payload.Aspectos) && payload.Aspectos.length > 0) {
          const fechaRealizacion = payload.Fecha ? new Date(payload.Fecha) : null;
          const aspectosDocs = payload.Aspectos.map(a => ({
            SeguimientoId: seguimientoId,
            Servicio: payload.Servicio,
            FechaRealizacion: fechaRealizacion,
            Hora: payload.Hora,
            Grupo: a.Seccion || 'OTROS',
            Codigo: a.Codigo,
            Pregunta: a.Pregunta,
            Resultado: a.Resultado,
            Observaciones: a.Observaciones,
            EvidenciaUrl: a.EvidenciaUrl,
            EvidenciaUrls: a.EvidenciaUrls,
            CodigoSede: payload.CodigoSede,
            CreatedAt: fechaActual,
            UpdatedAt: fechaActual,
          }));

          await objAspectosModel.insertMany(aspectosDocs);
        }
      }

      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: response,
      };
    } catch (e) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e.code,
        failure_message: e.message,
      };
    }
  },

  eliminar: async (objData) => {
    try {
      const objFiltro = { _id: objData._id };
      const response = await objModel.findOneAndRemove(objFiltro);

      if (objData._id) {
        await objAspectosModel.deleteMany({ SeguimientoId: objData._id });
      }
      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: response,
      };
    } catch (e) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e.code,
        failure_message: e.message,
      };
    }
  },

  uploadEvidencia: async (body) => {
    try {
      const nombreArchivoRaw = (body && body.NombreArchivo != null) ? String(body.NombreArchivo).trim() : '';
      const base64Raw = (body && body.ArchivoBase64String != null) ? String(body.ArchivoBase64String).trim() : '';

      if (!nombreArchivoRaw) {
        return {
          status: constants.INTERNAL_ERROR_MESSAGE,
          failure_code: 'VALIDATION_ERROR',
          failure_message: 'NombreArchivo es obligatorio',
        };
      }

      if (!base64Raw) {
        return {
          status: constants.INTERNAL_ERROR_MESSAGE,
          failure_code: 'VALIDATION_ERROR',
          failure_message: 'ArchivoBase64String es obligatorio',
        };
      }

      const safeFileName = path.basename(nombreArchivoRaw.replace(/\\/g, '/'));
      if (!safeFileName) {
        return {
          status: constants.INTERNAL_ERROR_MESSAGE,
          failure_code: 'VALIDATION_ERROR',
          failure_message: 'NombreArchivo inválido',
        };
      }

      const mimeMatch = base64Raw.match(/^data:(.*?);base64,/i);
      const contentType = mimeMatch && mimeMatch[1] ? mimeMatch[1] : 'application/octet-stream';
      const commaIdx = base64Raw.indexOf('base64,');
      const base64Data = commaIdx >= 0 ? base64Raw.slice(commaIdx + 'base64,'.length) : base64Raw;
      const fileBuffer = Buffer.from(base64Data, 'base64');

      if (!fileBuffer || fileBuffer.length === 0) {
        return {
          status: constants.INTERNAL_ERROR_MESSAGE,
          failure_code: 'VALIDATION_ERROR',
          failure_message: 'ArchivoBase64String no es un Base64 válido',
        };
      }

      const ext = path.extname(safeFileName);
      const nameNoExt = ext ? safeFileName.slice(0, -ext.length) : safeFileName;
      const finalFileName = `${nameNoExt}_${Date.now()}${ext}`;

      // Guardar SIEMPRE en carpeta local: BACKEND/uploads/evidencias
      // El backend expone /uploads como estático (ver app.js)
      const evidenciasDir = path.resolve(__dirname, '../../../..', 'uploads', 'evidencias');
      await fs.promises.mkdir(evidenciasDir, { recursive: true });

      let finalLocalFileName = safeFileName;
      let destPath = path.join(evidenciasDir, finalLocalFileName);
      try {
        await fs.promises.access(destPath);
        finalLocalFileName = `${nameNoExt}_${Date.now()}${ext}`;
        destPath = path.join(evidenciasDir, finalLocalFileName);
      } catch (_) {
        // no existe, ok
      }

      await fs.promises.writeFile(destPath, fileBuffer);

      const localUrl = `/uploads/evidencias/${encodeURIComponent(finalLocalFileName)}`;
      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: { UrlEvidencia: localUrl },
      };

    } catch (e2) {
      console.error('Error en uploadEvidencia:', e2);
        return {
            status: constants.INTERNAL_ERROR_MESSAGE,
            failure_code: e2.code,
            failure_message: e2.message
        };
    }
  },

  informeAdherencia: async ({ Mes, Ano, CodigoSede, Rondas }) => {
    try {
      const mes = Number(Mes);
      const ano = Number(Ano);
      // Nota: Rondas ya no se usa como parámetro fijo.
      // Cada registro en seguimientosalmacenamientos equivale a 1 ronda.
      const rondasInput = Number.isFinite(Number(Rondas)) && Number(Rondas) > 0 ? Number(Rondas) : null;

      if (!mes || mes < 1 || mes > 12 || !ano) {
        return {
          status: constants.INTERNAL_ERROR_MESSAGE,
          failure_message: 'Mes y Año son obligatorios (Mes 1-12)'
        };
      }

      const start = new Date(ano, mes - 1, 1, 0, 0, 0, 0);
      const end = new Date(ano, mes, 1, 0, 0, 0, 0);

      // Rondas por servicio: cuenta de seguimientosalmacenamientos en el periodo
      const rondasPorServicio = {};
      let rondasTotal = 0;
      try {
        const rondasRows = await objModel.aggregate([
          {
            $match: {
              Fecha: { $gte: start, $lt: end },
              CodigoSede: CodigoSede,
            },
          },
          {
            $group: {
              _id: '$Servicio',
              Rondas: { $sum: 1 },
            },
          },
        ]);

        for (const r of rondasRows) {
          const servicioKey = (r._id || '').trim();
          if (!servicioKey) continue;
          const n = Number(r.Rondas || 0);
          rondasPorServicio[servicioKey] = n;
          rondasTotal += n;
        }
      } catch (eRondas) {
        // Si falla el cálculo, se deja en 0 y el reporte mostrará vacío
        rondasTotal = 0;
      }

      // Referencia de servicios (catálogo): asegura columnas por servicio creado
      let serviciosCatalogoRaw = [];
      try {
        serviciosCatalogoRaw = await objServiciosSeguimientoModel
          .find({ Activo: { $ne: false }, CodigoSede: CodigoSede })
          .select('_id Codigo Nombre Porcentaje Activo')
          .lean();
      } catch (eSvc) {
        serviciosCatalogoRaw = [];
      }

      const rows = await objAspectosModel.aggregate([
        {
          $match: {
            FechaRealizacion: { $gte: start, $lt: end },
            CodigoSede: CodigoSede,
          },
        },
        {
          $group: {
            _id: {
              Servicio: '$Servicio',
              Grupo: '$Grupo',
              Codigo: '$Codigo',
              Pregunta: '$Pregunta',
            },
            Total: { $sum: 1 },
            Cumple: {
              $sum: {
                $cond: [{ $eq: ['$Resultado', 'CUMPLE'] }, 1, 0],
              },
            },
            NA: {
              $sum: {
                $cond: [{ $eq: ['$Resultado', 'NA'] }, 1, 0],
              },
            },
          },
        },
      ]);

      const serviciosSet = new Set();
      const gruposMap = new Map();

      // Agregar servicios del catálogo primero (para que siempre existan columnas)
      const serviciosCatalogoMap = new Map(); // key -> info
      for (const s of serviciosCatalogoRaw) {
        const key = (s.Codigo || s.Nombre || '').trim();
        if (!key) continue;
        serviciosSet.add(key);
        if (rondasPorServicio[key] == null) rondasPorServicio[key] = 0;
        serviciosCatalogoMap.set(key, {
          _id: s._id,
          Codigo: s.Codigo || '',
          Nombre: s.Nombre || '',
          Porcentaje: Number.isFinite(Number(s.Porcentaje)) ? Number(s.Porcentaje) : 0,
          Key: key,
          Header: key,
          FinalLabel: key === 'URG-OBS-REA' ? 'URG-OBS' : key,
        });
      }

      // Agregar servicios que tengan rondas aunque no estén en el catálogo
      for (const key of Object.keys(rondasPorServicio)) {
        if (!key) continue;
        serviciosSet.add(key);
      }

      for (const r of rows) {
        const servicio = r._id.Servicio || '';
        const grupo = (r._id.Grupo || 'OTROS').trim() || 'OTROS';
        const codigo = r._id.Codigo || '';
        const pregunta = r._id.Pregunta || '';
        if (!servicio || !grupo || !codigo) continue;

        serviciosSet.add(servicio);
        if (!gruposMap.has(grupo)) {
          gruposMap.set(grupo, new Map());
        }
        const itemsMap = gruposMap.get(grupo);
        if (!itemsMap.has(codigo)) {
          itemsMap.set(codigo, {
            Codigo: codigo,
            Pregunta: pregunta,
            PorServicio: {},
          });
        }
        const item = itemsMap.get(codigo);
        item.Pregunta = item.Pregunta || pregunta;
        item.PorServicio[servicio] = {
          Total: r.Total || 0,
          Cumple: r.Cumple || 0,
          NA: r.NA || 0,
        };
      }

      const servicios = sortServicios(serviciosSet);

      // Catálogo ordenado según el orden final de "servicios" (incluye servicios históricos no presentes en catálogo)
      const serviciosCatalogo = servicios.map((key) => {
        if (serviciosCatalogoMap.has(key)) return serviciosCatalogoMap.get(key);
        return {
          _id: null,
          Codigo: key,
          Nombre: '',
          Porcentaje: 0,
          Key: key,
          Header: key,
          FinalLabel: key === 'URG-OBS-REA' ? 'URG-OBS' : key,
        };
      });

      const porcentajePorServicio = {};
      for (const s of serviciosCatalogo) {
        const key = s.Key || s.Codigo || '';
        if (!key) continue;
        const p = Number(s.Porcentaje);
        porcentajePorServicio[key] = Number.isFinite(p) ? p : 0;
      }

      const grupos = [];
      const exactTotalsPorGrupoServicio = new Map(); // grupo -> servicio -> exact

      for (const [grupoNombre, itemsMap] of gruposMap.entries()) {
        const items = Array.from(itemsMap.values()).sort(sortByCodigo);

        const totalesPorServicio = {};
        const exactByServicio = {};
        const roundedByServicio = {};
        const aplicablesByServicio = {};

        for (const servicio of servicios) {
          const rondasServicio = Number(rondasPorServicio[servicio] || 0);
          const porcentajeServicio = Number(porcentajePorServicio[servicio] || 0);
          let aplicables = 0;
          let sumCumple = 0;

          for (const item of items) {
            const s = item.PorServicio[servicio];
            if (!s || !s.Total) continue;
            const isNA = s.NA === s.Total;
            if (isNA) continue;
            aplicables += 1;
            sumCumple += s.Cumple;
          }

          aplicablesByServicio[servicio] = aplicables;
          if (aplicables > 0 && rondasServicio > 0) {
            const exact = (sumCumple / (rondasServicio * aplicables)) * 100;
            const scoreExact = porcentajeServicio > 0 ? (porcentajeServicio * exact) / 100 : exact;
            exactByServicio[servicio] = exact;
            roundedByServicio[servicio] = Math.round(exact);
            totalesPorServicio[servicio] = {
              Exact: exact,
              // Cumplimiento (0-100)
              CumplimientoExact: exact,
              CumplimientoPorcentaje: Math.round(exact),
              // Score ponderado (0-porcentajeServicio). Si exact=100 => score=porcentajeServicio
              ScoreExact: scoreExact,
              ScorePorcentaje: Math.round(scoreExact),
              Aplicables: aplicables,
              Cumple: sumCumple,
              Rondas: rondasServicio,
              PorcentajeServicio: porcentajeServicio,
            };
          } else {
            exactByServicio[servicio] = null;
            roundedByServicio[servicio] = null;
            totalesPorServicio[servicio] = {
              Exact: null,
              CumplimientoExact: null,
              CumplimientoPorcentaje: null,
              ScoreExact: null,
              ScorePorcentaje: null,
              Aplicables: 0,
              Cumple: 0,
              Rondas: rondasServicio,
              PorcentajeServicio: porcentajeServicio,
            };
          }
        }

        exactTotalsPorGrupoServicio.set(grupoNombre, exactByServicio);

        // Enriquecer items con cálculo por servicio
        const itemsCalc = items.map((item) => {
          const row = {
            Codigo: item.Codigo,
            Pregunta: item.Pregunta,
            PorServicio: {},
          };

          for (const servicio of servicios) {
            const rondasServicio = Number(rondasPorServicio[servicio] || 0);
            const s = item.PorServicio[servicio];
            if (!s || !s.Total) {
              row.PorServicio[servicio] = { Valor: '', Porcentaje: '' };
              continue;
            }

            const isNA = s.NA === s.Total;
            if (isNA) {
              row.PorServicio[servicio] = { Valor: 'NA', Porcentaje: 'NA' };
              continue;
            }

            const aplicables = aplicablesByServicio[servicio] || 0;
            const pct = aplicables > 0 && rondasServicio > 0
              ? Math.round((s.Cumple / rondasServicio) * (100 / aplicables))
              : 0;

            row.PorServicio[servicio] = {
              Valor: s.Cumple,
              Porcentaje: pct,
            };
          }

          return row;
        });

        grupos.push({
          Grupo: grupoNombre,
          Items: itemsCalc,
          TotalesPorServicio: totalesPorServicio,
        });
      }

      // Final por servicio: promedio de totales exactos por grupo (excluye grupos sin aplicables)
      const finalPorServicio = {};
      const finalCumplimientoPorServicio = {};
      for (const servicio of servicios) {
        let sum = 0;
        let count = 0;
        for (const g of grupos) {
          const exact = g.TotalesPorServicio[servicio].Exact;
          const aplicables = g.TotalesPorServicio[servicio].Aplicables || 0;
          if (aplicables > 0 && typeof exact === 'number' && !Number.isNaN(exact)) {
            sum += exact;
            count += 1;
          }
        }
        const finalCumplimiento = count > 0 ? (sum / count) : null;
        finalCumplimientoPorServicio[servicio] = finalCumplimiento != null
          ? Number(finalCumplimiento.toFixed(2))
          : null;

        const porcentajeServicio = Number(porcentajePorServicio[servicio] || 0);
        const finalScore = (finalCumplimiento != null && porcentajeServicio > 0)
          ? (porcentajeServicio * finalCumplimiento) / 100
          : finalCumplimiento;
        finalPorServicio[servicio] = finalScore != null ? Number(finalScore.toFixed(2)) : null;
      }

      // Orden sugerido de grupos (como el formato)
      const grupoOrder = [
        'ALMACENAMIENTO',
        'ADMINISTRACIÓN DE MEDICAMENTOS',
        'ADMINISTRACION DE MEDICAMENTOS',
        'OTROS',
      ];
      const grupoIndex = new Map(grupoOrder.map((g, idx) => [g, idx]));
      grupos.sort((a, b) => {
        const ia = grupoIndex.has(a.Grupo) ? grupoIndex.get(a.Grupo) : 999;
        const ib = grupoIndex.has(b.Grupo) ? grupoIndex.get(b.Grupo) : 999;
        if (ia !== ib) return ia - ib;
        return String(a.Grupo).localeCompare(String(b.Grupo), 'es');
      });

      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: {
          Mes: mes,
          Ano: ano,
          // Total de rondas en el mes (cada seguimientoalmacenamientos = 1 ronda)
          Rondas: rondasTotal,
          // Rondas por servicio (clave = Servicio/código)
          RondasPorServicio: rondasPorServicio,
          // Solo para diagnóstico/compatibilidad (ya no se usa en fórmula)
          RondasInput: rondasInput,
          Servicios: servicios,
          ServiciosCatalogo: serviciosCatalogo,
          Grupos: grupos,
          FinalPorServicio: finalPorServicio,
          FinalCumplimientoPorServicio: finalCumplimientoPorServicio,
        },
      };
    } catch (e) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e.code,
        failure_message: e.message,
      };
    }
  },

  listarHistorial: async (objData) => {
    try {
      const query = {};
      if (objData && objData.SeguimientoId) {
        query.SeguimientoId = objData.SeguimientoId;
      }
      if (objData && objData.CodigoSede) {
        query.CodigoSede = objData.CodigoSede;
      }

      const response = await objHistoricoModel.find(query).sort({ FechaCambio: -1 });
      return {
        status: constants.SUCCEEDED_MESSAGE,
        datos: response,
      };
    } catch (e) {
      return {
        status: constants.INTERNAL_ERROR_MESSAGE,
        failure_code: e.code,
        failure_message: e.message,
      };
    }
  },
};

module.exports = repo;
