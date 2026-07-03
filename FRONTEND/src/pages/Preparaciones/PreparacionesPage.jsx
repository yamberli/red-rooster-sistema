import { useState, useEffect } from 'react';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FlaskConical, Plus, X, Pencil, Trash2 } from 'lucide-react';
import api from '../../lib/api';

const fmt    = (n) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n ?? 0);
const fmtNum = (n, u = '') => `${parseFloat(n || 0).toFixed(3).replace(/\.?0+$/, '')}${u ? ' ' + u : ''}`;

function Flash({ msg }) {
  if (!msg.texto) return null;
  const ok = msg.tipo === 'ok';
  return (
    <div style={{
      padding: '10px 16px', marginBottom: 'var(--sp-md)',
      background: ok ? 'rgba(46,204,113,0.08)' : 'rgba(204,18,18,0.08)',
      border: `1px solid ${ok ? 'rgba(46,204,113,0.4)' : 'rgba(204,18,18,0.4)'}`,
      color: ok ? 'var(--green)' : 'var(--red)',
      fontSize: '0.875rem', letterSpacing: '1.5px',
      display: 'flex', alignItems: 'center', gap: 8,
    }}>
      <span className={`status-dot ${ok ? 'status-dot-green' : 'status-dot-red'}`} />
      {msg.texto.toUpperCase()}
    </div>
  );
}

export default function PreparacionesPage() {
  const qc = useQueryClient();
  const [prepId,   setPrepId]   = useState(null);
  const [formPrep, setFormPrep] = useState({ nombre: '', insumoProduceId: '', costoLote: '', rindeUnidades: '' });
  const [lineas,   setLineas]   = useState([{ insumoId: '', cantidad: '' }]);
  const [modal,    setModal]    = useState(null);
  useEscapeKey(() => setModal(null));
  const [msg,      setMsg]      = useState({ tipo: '', texto: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['preparaciones'],
    queryFn:  () => api.get('/preparaciones').then((r) => r.data),
  });
  const { data: detalle, isLoading: loadingDetalle } = useQuery({
    queryKey: ['preparacion', prepId],
    queryFn:  () => api.get(`/preparaciones/${prepId}`).then((r) => r.data),
    enabled:  !!prepId,
  });
  const { data: insuData } = useQuery({
    queryKey: ['insumos-prep'],
    queryFn:  () => api.get('/inventario').then((r) => r.data),
  });

  const preparaciones = data?.preparaciones || [];
  const todosInsumos  = insuData?.items     || [];

  useEffect(() => {
    if (!detalle) return;
    const p = detalle.preparacion;
    setFormPrep({ nombre: p.nombre, insumoProduceId: String(p.insumo_produce_id), costoLote: String(parseFloat(p.costo_lote || 0)), rindeUnidades: String(parseFloat(p.rinde_unidades || 0)) });
    setLineas(p.insumos?.length ? p.insumos.map((i) => ({ insumoId: String(i.insumo_id), cantidad: String(parseFloat(i.cantidad)) })) : [{ insumoId: '', cantidad: '' }]);
  }, [detalle]);

  const flash = (tipo, texto) => { setMsg({ tipo, texto }); setTimeout(() => setMsg({ tipo: '', texto: '' }), 3000); };

  const { mutate: crear,      isPending: creando      } = useMutation({
    mutationFn: (d) => api.post('/preparaciones', d).then((r) => r.data),
    onSuccess:  (r) => { qc.invalidateQueries({ queryKey: ['preparaciones'] }); setModal(null); setPrepId(r.id); flash('ok', 'Preparación creada'); },
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });
  const { mutate: actualizar, isPending: actualizando } = useMutation({
    mutationFn: ({ id, ...d }) => api.put(`/preparaciones/${id}`, d).then((r) => r.data),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['preparaciones'] }); qc.invalidateQueries({ queryKey: ['preparacion', prepId] }); setModal(null); flash('ok', 'Actualizado'); },
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });
  const { mutate: eliminar } = useMutation({
    mutationFn: (id) => api.delete(`/preparaciones/${id}`).then((r) => r.data),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['preparaciones'] }); setPrepId(null); flash('ok', 'Eliminada'); },
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });
  const { mutate: quitarInsumo } = useMutation({
    mutationFn: ({ pId, iId }) => api.delete(`/preparaciones/${pId}/insumos/${iId}`).then((r) => r.data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['preparacion', prepId] }),
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });

  const handleGuardarPrep = () => {
    if (!formPrep.nombre || !formPrep.rindeUnidades) return flash('error', 'Nombre y rendimiento son requeridos');
    if (modal === 'nuevo') {
      if (!formPrep.insumoProduceId) return flash('error', 'Selecciona el insumo que produce');
      crear({ nombre: formPrep.nombre, insumoProduceId: Number(formPrep.insumoProduceId), costoLote: Number(formPrep.costoLote) || 0, rindeUnidades: Number(formPrep.rindeUnidades) });
    } else {
      actualizar({ id: prepId, nombre: formPrep.nombre, costoLote: Number(formPrep.costoLote) || 0, rindeUnidades: Number(formPrep.rindeUnidades) });
    }
  };

  const handleGuardarLineas = async () => {
    const validas = lineas.filter((l) => l.insumoId && l.cantidad);
    if (!validas.length) return flash('error', 'Agrega al menos un ingrediente');
    try {
      for (const l of validas) {
        await api.post(`/preparaciones/${prepId}/insumos`, { insumoId: Number(l.insumoId), cantidad: Number(l.cantidad) });
      }
      qc.invalidateQueries({ queryKey: ['preparacion', prepId] });
      flash('ok', 'Ingredientes guardados');
    } catch (e) {
      flash('error', e.response?.data?.error || 'Error al guardar');
    }
  };

  if (isLoading) return <div className="loading-overlay"><div className="spinner" /></div>;

  const prep = detalle?.preparacion;

  return (
    <div className="fade-up">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">Costos de producción</div>
          <h1 className="section-title">Preparaciones</h1>
        </div>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => { setFormPrep({ nombre: '', insumoProduceId: '', costoLote: '', rindeUnidades: '' }); setModal('nuevo'); }}
          style={{ gap: 6 }}
        >
          <Plus size={13} /> NUEVA
        </button>
      </div>

      <Flash msg={msg} />

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 'var(--sp-lg)' }}>

        {/* LISTA */}
        <div>
          <div className="section-eyebrow" style={{ marginBottom: 10 }}>PREPARACIONES</div>
          {preparaciones.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', letterSpacing: '2px', padding: '20px 0' }}>SIN PREPARACIONES</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: '72vh', overflowY: 'auto' }}>
              {preparaciones.map((p) => {
                const selected = prepId === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setPrepId(p.id)}
                    style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
                      padding: '10px 12px', gap: 3,
                      background: selected ? 'var(--red)' : 'var(--smoke)',
                      border: selected ? '1px solid var(--red)' : '1px solid rgba(255,255,255,0.05)',
                      color: selected ? 'var(--white)' : 'var(--grey)',
                      fontFamily: 'var(--font-ui)', fontSize: '0.6875rem', letterSpacing: '1.5px',
                      textAlign: 'left', cursor: 'pointer',
                      boxShadow: selected ? '0 4px 12px rgba(204,18,18,0.2)' : 'none',
                      transition: 'all 0.15s',
                    }}
                  >
                    <span>{p.nombre.toUpperCase()}</span>
                    <span style={{ fontSize: '0.6rem', opacity: 0.6, letterSpacing: '1px' }}>
                      → {fmtNum(p.rinde_unidades, p.unidad)} {p.insumo_produce_nombre}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* DETALLE */}
        <div>
          {!prepId ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, paddingTop: 80, color: 'var(--text-muted)' }}>
              <FlaskConical size={36} style={{ opacity: 0.15 }} />
              <span style={{ fontSize: '0.75rem', letterSpacing: '3px' }}>SELECCIONA UNA PREPARACIÓN</span>
            </div>
          ) : loadingDetalle ? (
            <div className="loading-overlay" style={{ position: 'relative', height: 120 }}><div className="spinner" /></div>
          ) : prep ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--sp-md)' }}>
                <div>
                  <div className="section-eyebrow">PREPARACIÓN</div>
                  <div style={{ fontSize: '1.1rem', letterSpacing: '2px', marginTop: 4 }}>{prep.nombre.toUpperCase()}</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => { setFormPrep({ nombre: prep.nombre, insumoProduceId: String(prep.insumo_produce_id), costoLote: String(parseFloat(prep.costo_lote || 0)), rindeUnidades: String(parseFloat(prep.rinde_unidades || 0)) }); setModal('editar'); }}
                    style={{ gap: 4, fontSize: '0.625rem' }}
                  >
                    <Pencil size={11} /> EDITAR
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => { if (window.confirm('¿Eliminar esta preparación?')) eliminar(prepId); }}
                    style={{ gap: 4, fontSize: '0.625rem' }}
                  >
                    <Trash2 size={11} /> ELIMINAR
                  </button>
                </div>
              </div>

              {/* KPIs */}
              <div className="grid-4" style={{ marginBottom: 'var(--sp-md)' }}>
                {[
                  { label: 'PRODUCE',        val: prep.insumo_produce_nombre,                                                                                 color: 'var(--gold)'  },
                  { label: 'RENDIMIENTO',    val: fmtNum(prep.rinde_unidades, prep.unidad),                                                                    color: 'var(--green)' },
                  { label: 'COSTO LOTE',     val: fmt(prep.costo_lote),                                                                                       color: 'var(--white)' },
                  { label: 'COSTO / UNIDAD', val: parseFloat(prep.rinde_unidades) > 0 ? fmt(parseFloat(prep.costo_lote || 0) / parseFloat(prep.rinde_unidades)) : '—', color: 'var(--gold)' },
                ].map(({ label, val, color }) => (
                  <div key={label} className="card-kpi">
                    <div style={{ fontSize: '0.875rem', letterSpacing: '2px', color: 'var(--text-muted)', marginBottom: 12 }}>{label}</div>
                    <div style={{ color, letterSpacing: '1px', fontSize: '1rem' }}>{val}</div>
                  </div>
                ))}
              </div>

              {/* Ingredientes actuales */}
              <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: 'var(--sp-md)' }}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--ash)' }}>
                  <span className="section-eyebrow">INGREDIENTES</span>
                </div>
                {prep.insumos?.length ? (
                  <table className="table">
                    <thead>
                      <tr><th>Insumo</th><th>Cantidad</th><th>Costo</th><th></th></tr>
                    </thead>
                    <tbody>
                      {prep.insumos.map((ins) => (
                        <tr key={ins.insumo_id}>
                          <td style={{ letterSpacing: '1px' }}>{ins.insumo_nombre}</td>
                          <td style={{ color: 'var(--gold)' }}>{fmtNum(ins.cantidad, ins.unidad)}</td>
                          <td style={{ color: 'var(--text-muted)' }}>
                            {ins.costo_unidad ? fmt(parseFloat(ins.cantidad) * parseFloat(ins.costo_unidad)) : '—'}
                          </td>
                          <td>
                            <button className="btn btn-danger btn-sm" style={{ padding: '8px 10px' }} onClick={() => quitarInsumo({ pId: prepId, iId: ins.insumo_id })}>
                              <X size={11} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div style={{ padding: '20px 16px', color: 'var(--text-muted)', fontSize: '0.75rem', letterSpacing: '2px' }}>
                    SIN INGREDIENTES — AGREGA ABAJO
                  </div>
                )}
              </div>

              {/* Agregar ingredientes */}
              <div className="card">
                <div className="section-eyebrow" style={{ marginBottom: 12 }}>AGREGAR / ACTUALIZAR INGREDIENTES</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {lineas.map((linea, i) => (
                    <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: 8, alignItems: 'center' }}>
                      <select className="input" value={linea.insumoId} onChange={(e) => setLineas((prev) => prev.map((l, idx) => idx === i ? { ...l, insumoId: e.target.value } : l))}>
                        <option value="">INSUMO...</option>
                        {todosInsumos.map((ins) => <option key={ins.id} value={ins.id}>{ins.nombre} ({ins.unidad})</option>)}
                      </select>
                      <input className="input" type="number" step="0.001" min="0.001" placeholder="CANT." value={linea.cantidad} onChange={(e) => setLineas((prev) => prev.map((l, idx) => idx === i ? { ...l, cantidad: e.target.value } : l))} />
                      <button className="btn btn-danger btn-sm" style={{ padding: '10px 12px' }} onClick={() => setLineas((prev) => prev.filter((_, idx) => idx !== i))} disabled={lineas.length === 1}>
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => setLineas((p) => [...p, { insumoId: '', cantidad: '' }])} style={{ gap: 5 }}>
                    <Plus size={12} /> LÍNEA
                  </button>
                  <button className="btn btn-primary btn-sm" onClick={handleGuardarLineas} style={{ gap: 5 }}>
                    GUARDAR INGREDIENTES
                  </button>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* MODAL */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FlaskConical size={15} style={{ color: 'var(--red)' }} />
                <span className="text-title">{modal === 'nuevo' ? 'Nueva preparación' : 'Editar preparación'}</span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field">
                <label className="field-label">Nombre</label>
                <input className="input" placeholder="NOMBRE DE LA PREPARACIÓN" value={formPrep.nombre} onChange={(e) => setFormPrep((p) => ({ ...p, nombre: e.target.value }))} />
              </div>
              {modal === 'nuevo' && (
                <div className="field">
                  <label className="field-label">Insumo que produce</label>
                  <select className="input" value={formPrep.insumoProduceId} onChange={(e) => setFormPrep((p) => ({ ...p, insumoProduceId: e.target.value }))}>
                    <option value="">SELECCIONAR...</option>
                    {todosInsumos.map((ins) => <option key={ins.id} value={ins.id}>{ins.nombre} ({ins.unidad})</option>)}
                  </select>
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div className="field">
                  <label className="field-label">Costo del lote ($)</label>
                  <input className="input" type="number" placeholder="0" min="0" value={formPrep.costoLote} onChange={(e) => setFormPrep((p) => ({ ...p, costoLote: e.target.value }))} />
                </div>
                <div className="field">
                  <label className="field-label">Rinde (unidades)</label>
                  <input className="input" type="number" placeholder="0" min="0.001" step="0.001" value={formPrep.rindeUnidades} onChange={(e) => setFormPrep((p) => ({ ...p, rindeUnidades: e.target.value }))} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}>CANCELAR</button>
              <button className="btn btn-primary btn-sm" disabled={creando || actualizando} onClick={handleGuardarPrep}>
                {(creando || actualizando) ? 'GUARDANDO...' : 'GUARDAR'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
