import { useState } from 'react';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Warehouse, AlertTriangle, ArrowUpCircle, ArrowDownCircle, Plus } from 'lucide-react';
import api from '../../lib/api';

const fmtStock = (n, u) => `${parseFloat(n || 0).toFixed(3).replace(/\.?0+$/, '')} ${u || ''}`;

function Flash({ msg }) {
  if (!msg.texto) return null;
  const ok = msg.tipo === 'ok';
  return (
    <div style={{
      padding: '10px 16px', marginBottom: 'var(--sp-md)',
      background: ok ? 'rgba(46,204,113,0.08)' : 'rgba(204,18,18,0.08)',
      border: `1px solid ${ok ? 'rgba(46,204,113,0.4)' : 'rgba(204,18,18,0.4)'}`,
      color:  ok ? 'var(--green)' : 'var(--red)',
      fontSize: '0.875rem', letterSpacing: '1.5px',
      display: 'flex', alignItems: 'center', gap: 8,
    }}>
      <span className={`status-dot ${ok ? 'status-dot-green' : 'status-dot-red'}`} />
      {msg.texto.toUpperCase()}
    </div>
  );
}

const ESTADO_CFG = {
  ok:      { color: 'var(--green)',  dotCls: 'status-dot-green', label: 'OK',       badgeCls: 'badge-green'  },
  bajo:    { color: 'var(--gold)',   dotCls: 'status-dot-gold',  label: 'BAJO',     badgeCls: 'badge-gold'   },
  critico: { color: 'var(--orange)', dotCls: '',                  label: 'CRÍTICO',  badgeCls: 'badge-orange' },
  agotado: { color: 'var(--red)',    dotCls: 'status-dot-red',   label: 'AGOTADO',  badgeCls: 'badge-red'    },
};

function StockBadge({ estado }) {
  const cfg = ESTADO_CFG[estado] || ESTADO_CFG.ok;
  return (
    <span className={`badge ${cfg.badgeCls}`} style={{ gap: 5 }}>
      {cfg.dotCls && <span className={`status-dot ${cfg.dotCls}`} style={{ width: 5, height: 5 }} />}
      {cfg.label}
    </span>
  );
}

function StockBar({ actual, minimo, critico }) {
  const min = parseFloat(minimo) || 0;
  const pct = min > 0 ? Math.min((parseFloat(actual) / (min * 2)) * 100, 100) : 100;
  const color = pct < 25 ? 'var(--red)' : pct < 50 ? 'var(--gold)' : 'var(--green)';
  return (
    <div style={{ width: 60, height: 3, background: 'var(--ash)', position: 'relative' }}>
      <div style={{ width: `${pct}%`, height: '100%', background: color, transition: 'width 0.3s' }} />
    </div>
  );
}

export default function InventarioPage() {
  const qc = useQueryClient();
  const [soloAlertas, setSoloAlertas] = useState(false);
  const [modal, setModal] = useState(null);
  useEscapeKey(() => setModal(null));
  const [form,  setForm]  = useState({});
  const [msg,   setMsg]   = useState({ tipo: '', texto: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['inventario', soloAlertas],
    queryFn:  () => api.get(`/inventario?alertas=${soloAlertas ? 1 : 0}`).then((r) => r.data),
  });
  const { data: provData } = useQuery({
    queryKey: ['proveedores-list'],
    queryFn:  () => api.get('/proveedores').then((r) => r.data),
  });

  const items       = data?.items || [];
  const proveedores = provData?.proveedores || [];
  const alertas     = items.filter((i) => ['bajo', 'critico', 'agotado'].includes(i.estado_stock)).length;

  const flash = (tipo, texto) => { setMsg({ tipo, texto }); setTimeout(() => setMsg({ tipo: '', texto: '' }), 3500); };

  const { mutate: crearInsumo,  isPending: creando     } = useMutation({
    mutationFn: (d) => api.post('/inventario/insumos', d).then((r) => r.data),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['inventario'] }); setModal(null); setForm({}); flash('ok', 'Insumo creado'); },
    onError:    (e) => flash('error', e.response?.data?.error || 'Error al crear'),
  });
  const { mutate: registrarMov, isPending: registrando } = useMutation({
    mutationFn: (d) => api.post('/inventario/movimientos', d).then((r) => r.data),
    onSuccess:  (r) => { qc.invalidateQueries({ queryKey: ['inventario'] }); setModal(null); setForm({}); flash('ok', `Stock actualizado → ${parseFloat(r.stockNuevo).toFixed(2)}`); },
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });

  const f = (key) => ({ className: 'input', value: form[key] ?? '', onChange: (e) => setForm((p) => ({ ...p, [key]: e.target.value })) });

  if (isLoading) return <div className="loading-overlay"><div className="spinner" /></div>;

  return (
    <div className="fade-up">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">Control de stock</div>
          <h1 className="section-title">Inventario</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {alertas > 0 && (
            <span className="badge badge-red" style={{ gap: 5 }}>
              <AlertTriangle size={11} />
              {alertas} ALERTAS
            </span>
          )}
          <button
            className={`btn btn-sm ${soloAlertas ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setSoloAlertas((v) => !v)}
            style={{ gap: 5 }}
          >
            <AlertTriangle size={12} />
            {soloAlertas ? 'VER TODOS' : 'ALERTAS'}
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => { setForm({}); setModal('movimiento'); }} style={{ gap: 5 }}>
            <ArrowUpCircle size={12} /> MOVIMIENTO
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => { setForm({}); setModal('nuevo'); }} style={{ gap: 5 }}>
            <Plus size={12} /> INSUMO
          </button>
        </div>
      </div>

      <Flash msg={msg} />

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Insumo</th>
              <th>Stock actual</th>
              <th>Nivel</th>
              <th>Mínimo</th>
              <th>Costo/ud</th>
              <th>Proveedor</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)', letterSpacing: '2px', fontSize: '0.75rem' }}>
                  {soloAlertas ? 'SIN ALERTAS ACTIVAS ✓' : 'SIN INSUMOS REGISTRADOS'}
                </td>
              </tr>
            ) : items.map((item) => {
              const cfg = ESTADO_CFG[item.estado_stock] || ESTADO_CFG.ok;
              return (
                <tr key={item.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Warehouse size={13} style={{ color: cfg.color, opacity: 0.6, flexShrink: 0 }} />
                      <span style={{ letterSpacing: '1px' }}>{item.nombre}</span>
                    </div>
                  </td>
                  <td style={{ color: cfg.color, letterSpacing: '1px', fontFamily: 'var(--font-ui)' }}>
                    {fmtStock(item.stock_actual, item.unidad)}
                  </td>
                  <td>
                    <StockBar actual={item.stock_actual} minimo={item.stock_minimo} critico={item.stock_critico} />
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{fmtStock(item.stock_minimo, item.unidad)}</td>
                  <td style={{ color: 'var(--gold)' }}>
                    ${Number(item.costo_unidad || 0).toLocaleString('es-CO')}
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{item.proveedor_nombre || '—'}</td>
                  <td><StockBadge estado={item.estado_stock} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MODAL NUEVO INSUMO */}
      {modal === 'nuevo' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="text-title">Nuevo insumo</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input {...f('nombre')} placeholder="NOMBRE DEL INSUMO" />
              <select {...f('unidad')} className="input">
                <option value="">UNIDAD DE MEDIDA...</option>
                {['kg', 'g', 'l', 'ml', 'und', 'paq'].map((u) => (
                  <option key={u} value={u}>{u.toUpperCase()}</option>
                ))}
              </select>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input {...f('stockMinimo')}  placeholder="STOCK MÍNIMO"   type="number" step="0.001" />
                <input {...f('stockCritico')} placeholder="STOCK CRÍTICO"  type="number" step="0.001" />
              </div>
              <input {...f('costoUnidad')} placeholder="COSTO POR UNIDAD ($)" type="number" />
              <select {...f('proveedorId')} className="input">
                <option value="">PROVEEDOR (opcional)...</option>
                {proveedores.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}>CANCELAR</button>
              <button className="btn btn-primary btn-sm" disabled={creando} onClick={() => crearInsumo({
                nombre:       form.nombre,
                unidad:       form.unidad,
                stockMinimo:  form.stockMinimo  ? Number(form.stockMinimo)  : undefined,
                stockCritico: form.stockCritico ? Number(form.stockCritico) : undefined,
                costoUnidad:  form.costoUnidad  ? Number(form.costoUnidad)  : undefined,
                proveedorId:  form.proveedorId  ? Number(form.proveedorId)  : undefined,
              })}>
                {creando ? 'GUARDANDO...' : 'GUARDAR'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL MOVIMIENTO */}
      {modal === 'movimiento' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ArrowDownCircle size={15} style={{ color: 'var(--red)' }} />
                <span className="text-title">Registrar movimiento</span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <select {...f('insumoId')} className="input">
                <option value="">SELECCIONAR INSUMO...</option>
                {items.map((i) => (
                  <option key={i.id} value={i.id}>{i.nombre} ({fmtStock(i.stock_actual, i.unidad)})</option>
                ))}
              </select>
              <select {...f('tipo')} className="input">
                <option value="">TIPO DE MOVIMIENTO...</option>
                <option value="compra">COMPRA (sumar stock)</option>
                <option value="merma">MERMA (restar stock)</option>
                <option value="ajuste">AJUSTE (fijar valor)</option>
                <option value="produccion">PRODUCCIÓN (restar)</option>
              </select>
              <input {...f('cantidad')} placeholder="CANTIDAD" type="number" step="0.001" min="0.001" />
              <input {...f('notas')} placeholder="NOTAS (opcional)" />
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}>CANCELAR</button>
              <button className="btn btn-primary btn-sm" disabled={registrando} onClick={() => registrarMov({
                insumoId: Number(form.insumoId),
                tipo:     form.tipo,
                cantidad: Number(form.cantidad),
                motivo:   form.notas || undefined,
              })}>
                {registrando ? 'REGISTRANDO...' : 'REGISTRAR'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
