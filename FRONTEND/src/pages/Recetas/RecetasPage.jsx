import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Plus, X, Save, ChefHat } from 'lucide-react';
import api from '../../lib/api';

function Flash({ msg }) {
  if (!msg.texto) return null;
  const ok = msg.tipo === 'ok';
  return (
    <div style={{
      padding: '10px 16px', marginBottom: 'var(--sp-md)',
      background: ok ? 'rgba(46,204,113,0.08)' : 'rgba(204,18,18,0.08)',
      border: `1px solid ${ok ? 'rgba(46,204,113,0.4)' : 'rgba(204,18,18,0.4)'}`,
      color: ok ? 'var(--green)' : 'var(--red)',
      fontSize: '0.6875rem', letterSpacing: '1.5px',
      display: 'flex', alignItems: 'center', gap: 8,
    }}>
      <span className={`status-dot ${ok ? 'status-dot-green' : 'status-dot-red'}`} />
      {msg.texto.toUpperCase()}
    </div>
  );
}

export default function RecetasPage() {
  const qc = useQueryClient();
  const [productoId, setProductoId] = useState('');
  const [lineas,     setLineas]     = useState([{ insumoId: '', cantidad: '' }]);
  const [msg,        setMsg]        = useState({ tipo: '', texto: '' });

  const { data: prodData } = useQuery({
    queryKey: ['productos-receta'],
    queryFn:  () => api.get('/productos?incluir_inactivos=1').then((r) => r.data),
  });
  const { data: insuData } = useQuery({
    queryKey: ['insumos-receta'],
    queryFn:  () => api.get('/inventario').then((r) => r.data),
  });
  const { data: recetaData, isLoading: loadingReceta } = useQuery({
    queryKey: ['receta', productoId],
    queryFn:  () => api.get(`/recetas/producto/${productoId}`).then((r) => r.data),
    enabled:  !!productoId,
  });

  useEffect(() => {
    if (!recetaData) return;
    if (recetaData.lineas?.length) {
      setLineas(recetaData.lineas.map((r) => ({ insumoId: String(r.insumo_id), cantidad: String(r.cantidad) })));
    } else {
      setLineas([{ insumoId: '', cantidad: '' }]);
    }
  }, [recetaData]);

  const productos = prodData?.productos || [];
  const insumos   = insuData?.items    || [];

  const flash = (tipo, texto) => { setMsg({ tipo, texto }); setTimeout(() => setMsg({ tipo: '', texto: '' }), 3000); };

  const { mutate: guardar, isPending } = useMutation({
    mutationFn: (payload) => api.post(`/recetas/producto/${productoId}`, payload).then((r) => r.data),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['receta', productoId] }); flash('ok', 'Receta guardada'); },
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });

  const addLinea    = () => setLineas((p) => [...p, { insumoId: '', cantidad: '' }]);
  const removeLinea = (i) => setLineas((p) => p.filter((_, idx) => idx !== i));
  const updateLinea = (i, key, val) => setLineas((p) => p.map((l, idx) => idx === i ? { ...l, [key]: val } : l));

  const handleGuardar = () => {
    if (!productoId) return flash('error', 'Selecciona un producto');
    const ingredientes = lineas.filter((l) => l.insumoId && l.cantidad).map((l) => ({ insumoId: Number(l.insumoId), cantidad: Number(l.cantidad) }));
    if (!ingredientes.length) return flash('error', 'Agrega al menos un ingrediente');
    guardar({ lineas: ingredientes });
  };

  const productoActual = productos.find((p) => String(p.id) === productoId);

  return (
    <div className="fade-up">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">Control de costos</div>
          <h1 className="section-title">Recetas</h1>
        </div>
        {productoId && (
          <span className="badge badge-grey" style={{ gap: 5 }}>
            <BookOpen size={10} />
            {productoActual?.nombre?.toUpperCase()}
          </span>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 'var(--sp-lg)' }}>

        {/* LISTA PRODUCTOS */}
        <div>
          <div className="section-eyebrow" style={{ marginBottom: 10 }}>PRODUCTO</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, maxHeight: '72vh', overflowY: 'auto' }}>
            {productos.map((p) => {
              const selected = productoId === String(p.id);
              return (
                <button
                  key={p.id}
                  onClick={() => { setProductoId(String(p.id)); setLineas([{ insumoId: '', cantidad: '' }]); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '9px 12px',
                    background: selected ? 'var(--red)' : 'var(--smoke)',
                    border: selected ? '1px solid var(--red)' : '1px solid rgba(255,255,255,0.05)',
                    color: selected ? 'var(--white)' : 'var(--grey)',
                    fontFamily: 'var(--font-ui)', fontSize: '0.6875rem', letterSpacing: '1.5px',
                    textAlign: 'left', cursor: 'pointer',
                    boxShadow: selected ? '0 4px 12px rgba(204,18,18,0.2)' : 'none',
                    transition: 'all 0.15s',
                  }}
                >
                  {selected && <BookOpen size={11} />}
                  {p.nombre.toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>

        {/* EDITOR */}
        <div>
          {!productoId ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, paddingTop: 80, color: 'var(--text-muted)' }}>
              <ChefHat size={36} style={{ opacity: 0.15 }} />
              <span style={{ fontSize: '0.75rem', letterSpacing: '3px' }}>SELECCIONA UN PRODUCTO</span>
            </div>
          ) : (
            <>
              <Flash msg={msg} />

              {loadingReceta ? (
                <div className="loading-overlay" style={{ position: 'relative', height: 120 }}><div className="spinner" /></div>
              ) : (
                <div className="card">
                  <div className="section-eyebrow" style={{ marginBottom: 14 }}>
                    INGREDIENTES — {productoActual?.nombre?.toUpperCase()}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {lineas.map((linea, i) => (
                      <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: 8, alignItems: 'center' }}>
                        <select
                          className="input"
                          value={linea.insumoId}
                          onChange={(e) => updateLinea(i, 'insumoId', e.target.value)}
                        >
                          <option value="">INSUMO...</option>
                          {insumos.map((ins) => (
                            <option key={ins.id} value={ins.id}>{ins.nombre} ({ins.unidad})</option>
                          ))}
                        </select>
                        <input
                          className="input"
                          type="number"
                          step="0.001"
                          min="0.001"
                          placeholder="CANT."
                          value={linea.cantidad}
                          onChange={(e) => updateLinea(i, 'cantidad', e.target.value)}
                        />
                        <button
                          className="btn btn-danger btn-sm"
                          style={{ padding: '10px 12px' }}
                          onClick={() => removeLinea(i)}
                          disabled={lineas.length === 1}
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                    <button className="btn btn-ghost btn-sm" onClick={addLinea} style={{ gap: 5 }}>
                      <Plus size={12} /> LÍNEA
                    </button>
                    <button className="btn btn-primary btn-sm" onClick={handleGuardar} disabled={isPending} style={{ gap: 5 }}>
                      <Save size={12} />
                      {isPending ? 'GUARDANDO...' : 'GUARDAR RECETA'}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
