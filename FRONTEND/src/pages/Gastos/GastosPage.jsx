import { useState } from 'react';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { TrendingDown, Tag, Plus, Trash2 } from 'lucide-react';
import api from '../../lib/api';

const fmt = (n) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n ?? 0);

const CATEGORIAS = ['arriendo', 'servicios', 'nomina', 'insumos', 'mantenimiento', 'marketing', 'transporte', 'impuestos', 'otros'];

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

export default function GastosPage() {
  const qc = useQueryClient();
  const [modal,  setModal]  = useState(null);
  useEscapeKey(() => setModal(null));
  const [form,   setForm]   = useState({ concepto: '', monto: '', categoria: '', fecha: new Date().toISOString().split('T')[0] });
  const [msg,    setMsg]    = useState({ tipo: '', texto: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['gastos'],
    queryFn:  () => api.get('/gastos').then((r) => r.data),
  });
  const { data: totData } = useQuery({
    queryKey: ['gastos-totales'],
    queryFn:  () => api.get('/gastos/categorias').then((r) => r.data),
  });

  const gastos  = data?.gastos    || [];
  const totales = totData?.totales || [];
  const flash   = (tipo, texto) => { setMsg({ tipo, texto }); setTimeout(() => setMsg({ tipo: '', texto: '' }), 3000); };

  const { mutate: crear, isPending: creando } = useMutation({
    mutationFn: (d) => api.post('/gastos', d).then((r) => r.data),
    onSuccess:  () => {
      qc.invalidateQueries({ queryKey: ['gastos'] });
      qc.invalidateQueries({ queryKey: ['gastos-totales'] });
      setModal(null);
      setForm({ concepto: '', monto: '', categoria: '', fecha: new Date().toISOString().split('T')[0] });
      flash('ok', 'Gasto registrado');
    },
    onError: (e) => flash('error', e.response?.data?.error || 'Error'),
  });

  const { mutate: eliminar } = useMutation({
    mutationFn: (id) => api.delete(`/gastos/${id}`).then((r) => r.data),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['gastos'] }); qc.invalidateQueries({ queryKey: ['gastos-totales'] }); flash('ok', 'Gasto eliminado'); },
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });

  const f = (key) => ({ className: 'input', value: form[key] ?? '', onChange: (e) => setForm((p) => ({ ...p, [key]: e.target.value })) });
  const totalGastos = gastos.reduce((a, g) => a + Number(g.monto), 0);

  if (isLoading) return <div className="loading-overlay"><div className="spinner" /></div>;

  return (
    <div className="fade-up">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">Control de egresos</div>
          <h1 className="section-title">Gastos</h1>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {/* Total período destacado */}
          <div style={{
            background: 'rgba(204,18,18,0.08)',
            border: '1px solid rgba(204,18,18,0.2)',
            padding: '8px 16px',
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <TrendingDown size={14} style={{ color: 'var(--red)' }} />
            <div>
              <div style={{ fontSize: '0.875rem', letterSpacing: '2px', color: 'var(--text-muted)' }}>TOTAL PERÍODO</div>
              <div style={{ color: 'var(--red)', fontSize: '1rem', letterSpacing: '1px', lineHeight: 1.1 }}>{fmt(totalGastos)}</div>
            </div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => { setForm({ concepto: '', monto: '', categoria: '', fecha: new Date().toISOString().split('T')[0] }); setModal('nuevo'); }} style={{ gap: 6 }}>
            <Plus size={13} /> REGISTRAR
          </button>
        </div>
      </div>

      <Flash msg={msg} />

      {/* KPIs por categoría */}
      {totales.length > 0 && (
        <div className="grid-4" style={{ marginBottom: 'var(--sp-lg)' }}>
          {totales.slice(0, 4).map((t) => (
            <div key={t.categoria} className="card-kpi">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                <span style={{ fontSize: '0.875rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                  {t.categoria}
                </span>
                <div className="kpi-icon-box" style={{ background: 'rgba(204,18,18,0.1)' }}>
                  <Tag size={13} style={{ color: 'var(--red)' }} strokeWidth={2} />
                </div>
              </div>
              <div className="kpi-value" style={{ color: 'var(--red)' }}>{fmt(t.total)}</div>
            </div>
          ))}
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Concepto</th>
              <th>Categoría</th>
              <th>Monto</th>
              <th>Fecha</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {gastos.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)', letterSpacing: '2px', fontSize: '0.75rem' }}>SIN GASTOS REGISTRADOS</td></tr>
            ) : gastos.map((g) => (
              <tr key={g.id}>
                <td style={{ letterSpacing: '1px' }}>{g.concepto}</td>
                <td><span className="badge badge-grey">{g.categoria?.toUpperCase()}</span></td>
                <td style={{ color: 'var(--red)', letterSpacing: '1px' }}>{fmt(g.monto)}</td>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{g.fecha}</td>
                <td>
                  <button
                    className="btn btn-danger btn-sm"
                    style={{ gap: 4 }}
                    onClick={() => { if (window.confirm('¿Eliminar este gasto?')) eliminar(g.id); }}
                  >
                    <Trash2 size={11} /> ELIMINAR
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal === 'nuevo' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <TrendingDown size={15} style={{ color: 'var(--red)' }} />
                <span className="text-title">Registrar gasto</span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field"><label className="field-label">Concepto</label><input {...f('concepto')} placeholder="CONCEPTO DEL GASTO" /></div>
              <div className="field">
                <label className="field-label">Categoría</label>
                <select {...f('categoria')} className="input">
                  <option value="">SELECCIONAR...</option>
                  {CATEGORIAS.map((c) => <option key={c} value={c}>{c.toUpperCase()}</option>)}
                </select>
              </div>
              <div className="field"><label className="field-label">Monto ($)</label><input {...f('monto')} placeholder="0" type="number" min="1" /></div>
              <div className="field"><label className="field-label">Fecha</label><input {...f('fecha')} type="date" /></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}>CANCELAR</button>
              <button className="btn btn-primary btn-sm" disabled={creando} onClick={() => crear({ concepto: form.concepto, monto: Number(form.monto), categoria: form.categoria, fecha: form.fecha })}>
                {creando ? 'GUARDANDO...' : 'GUARDAR'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
