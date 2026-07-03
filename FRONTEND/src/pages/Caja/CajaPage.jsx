import { useState } from 'react';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DollarSign, TrendingUp, TrendingDown, Wallet, Lock, Plus } from 'lucide-react';
import api from '../../lib/api';

const fmt = (n) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n ?? 0);

const fmtDt = (dt) => {
  if (!dt) return '—';
  try { return new Date(dt).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }); }
  catch { return String(dt).split('T')[1]?.slice(0, 5) || dt; }
};

function Flash({ msg }) {
  if (!msg.texto) return null;
  const ok = msg.tipo === 'ok';
  return (
    <div style={{
      padding: '10px 16px', marginBottom: 'var(--sp-md)',
      background: ok ? 'rgba(46,204,113,0.08)' : 'rgba(204,18,18,0.08)',
      border:     `1px solid ${ok ? 'rgba(46,204,113,0.4)' : 'rgba(204,18,18,0.4)'}`,
      color:      ok ? 'var(--green)' : 'var(--red)',
      fontSize: '0.875rem', letterSpacing: '1.5px',
      display: 'flex', alignItems: 'center', gap: 8,
    }}>
      <span className={`status-dot ${ok ? 'status-dot-green' : 'status-dot-red'}`} />
      {msg.texto.toUpperCase()}
    </div>
  );
}

const KPI_CFG = [
  { key: 'base',     label: 'BASE DE CAJA',  icon: Wallet,       color: 'var(--text-muted)', cardCls: '' },
  { key: 'ingresos', label: 'INGRESOS',       icon: TrendingUp,   color: 'var(--green)',      cardCls: 'card-kpi-green' },
  { key: 'egresos',  label: 'EGRESOS',        icon: TrendingDown, color: 'var(--red)',         cardCls: '' },
  { key: 'neto',     label: 'NETO EN CAJA',   icon: DollarSign,   color: 'var(--gold)',        cardCls: 'card-kpi-gold' },
];

export default function CajaPage() {
  const qc = useQueryClient();
  const [baseCaja, setBaseCaja] = useState('');
  const [modal,    setModal]    = useState(false);
  useEscapeKey(() => setModal(false));
  const [txForm,   setTxForm]   = useState({});
  const [msg,      setMsg]      = useState({ tipo: '', texto: '' });

  const { data, isLoading } = useQuery({
    queryKey:        ['turno-activo'],
    queryFn:         () => api.get('/caja/turno').then((r) => r.data),
    refetchInterval: 15_000,
  });

  const { data: histData } = useQuery({
    queryKey: ['historial-caja'],
    queryFn:  () => api.get('/caja/historial?limit=7').then((r) => r.data),
  });

  const flash = (tipo, texto) => { setMsg({ tipo, texto }); setTimeout(() => setMsg({ tipo: '', texto: '' }), 3500); };

  const { mutate: abrir, isPending: abriendo } = useMutation({
    mutationFn: () => api.post('/caja/turno/abrir', { baseCaja: Number(baseCaja) }).then((r) => r.data),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['turno-activo'] }); setBaseCaja(''); },
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });

  const { mutate: cerrar, isPending: cerrando } = useMutation({
    mutationFn: () => api.post('/caja/turno/cerrar').then((r) => r.data),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['turno-activo'] }); qc.invalidateQueries({ queryKey: ['historial-caja'] }); },
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });

  const { mutate: registrarTx, isPending: registrando } = useMutation({
    mutationFn: (d) => api.post('/caja/transacciones', d).then((r) => r.data),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['turno-activo'] }); setModal(false); setTxForm({}); flash('ok', 'Movimiento registrado'); },
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });

  if (isLoading) return <div className="loading-overlay"><div className="spinner" /></div>;

  const { tiene_turno_activo, turno } = data || {};
  const historial = histData?.turnos || [];

  const neto = turno
    ? parseFloat(turno.base_caja) + parseFloat(turno.total_ingresos) - parseFloat(turno.total_egresos)
    : 0;

  const kpiValues = {
    base:     turno?.base_caja,
    ingresos: turno?.total_ingresos,
    egresos:  turno?.total_egresos,
    neto,
  };

  return (
    <div className="fade-up">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">Control financiero</div>
          <h1 className="section-title">Caja</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {tiene_turno_activo && <span className="status-dot status-dot-green" />}
          <span className={`badge ${tiene_turno_activo ? 'badge-green' : 'badge-grey'}`}>
            {tiene_turno_activo ? 'TURNO ABIERTO' : 'SIN TURNO'}
          </span>
        </div>
      </div>

      <Flash msg={msg} />

      {/* SIN TURNO — abrir */}
      {!tiene_turno_activo && (
        <div style={{ maxWidth: 400 }}>
          <div className="card-kpi card-kpi-gold" style={{ marginBottom: 'var(--sp-md)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
              <span style={{ fontSize: '0.875rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                Abrir turno de hoy
              </span>
              <div className="kpi-icon-box" style={{ background: 'rgba(232,160,32,0.12)' }}>
                <Wallet size={15} style={{ color: 'var(--gold)' }} />
              </div>
            </div>
            <div className="field" style={{ marginBottom: 16 }}>
              <label className="field-label">Base de caja inicial ($)</label>
              <input
                className="input"
                type="number"
                placeholder="EJ: 50000"
                value={baseCaja}
                onChange={(e) => setBaseCaja(e.target.value)}
              />
            </div>
            <button
              className="btn btn-primary btn-block"
              onClick={() => abrir()}
              disabled={abriendo}
              style={{ gap: 8 }}
            >
              <DollarSign size={15} />
              {abriendo ? 'ABRIENDO...' : 'ABRIR TURNO'}
            </button>
          </div>
        </div>
      )}

      {/* TURNO ACTIVO */}
      {tiene_turno_activo && turno && (
        <>
          <div className="grid-4" style={{ marginBottom: 'var(--sp-lg)' }}>
            {KPI_CFG.map(({ key, label, icon: Icon, color, cardCls }) => (
              <div key={key} className={`card-kpi ${cardCls}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                  <span style={{ fontSize: '0.875rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                    {label}
                  </span>
                  <div className="kpi-icon-box" style={{ background: `rgba(${key === 'neto' ? '232,160,32' : key === 'ingresos' ? '46,204,113' : '255,255,255'},0.08)` }}>
                    <Icon size={15} style={{ color }} strokeWidth={2} />
                  </div>
                </div>
                <div className="kpi-value" style={{ color }}>{fmt(kpiValues[key])}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 'var(--sp-md)', flexWrap: 'wrap' }}>
            <div style={{ fontSize: '0.875rem', letterSpacing: '2px', color: 'var(--text-muted)' }}>
              APERTURA {fmtDt(turno.apertura)} · {turno.total_transacciones} TRANSACCIONES
            </div>
            <div style={{ flex: 1 }} />
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setModal(true)}
              style={{ gap: 6 }}
            >
              <Plus size={13} /> MOVIMIENTO
            </button>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => { if (window.confirm('¿Cerrar turno? Esta acción no se puede deshacer.')) cerrar(); }}
              disabled={cerrando}
              style={{ gap: 6 }}
            >
              <Lock size={13} />
              {cerrando ? 'CERRANDO...' : 'CERRAR TURNO'}
            </button>
          </div>
        </>
      )}

      {/* HISTORIAL */}
      {historial.length > 0 && (
        <>
          <div style={{ marginBottom: 12 }}>
            <div className="section-eyebrow">Historial de turnos</div>
          </div>
          <div className="card" style={{ padding: 0 }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Apertura</th>
                  <th>Cierre</th>
                  <th>Ingresos</th>
                  <th>Egresos</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {historial.map((t) => (
                  <tr key={t.id}>
                    <td style={{ letterSpacing: '1px' }}>{t.fecha}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{fmtDt(t.apertura)}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{fmtDt(t.cierre)}</td>
                    <td style={{ color: 'var(--green)' }}>{fmt(t.total_ingresos)}</td>
                    <td style={{ color: 'var(--red)' }}>{fmt(t.total_egresos)}</td>
                    <td>
                      <span className={`badge ${t.estado === 'abierto' ? 'badge-green' : 'badge-grey'}`}>
                        {t.estado.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* MODAL MOVIMIENTO */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="text-title">Registrar movimiento</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(false)}>✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <select className="input" value={txForm.tipo || ''} onChange={(e) => setTxForm((p) => ({ ...p, tipo: e.target.value }))}>
                <option value="">TIPO DE MOVIMIENTO...</option>
                <option value="ingreso">INGRESO</option>
                <option value="egreso">EGRESO</option>
              </select>
              <input className="input" placeholder="CONCEPTO" value={txForm.concepto || ''} onChange={(e) => setTxForm((p) => ({ ...p, concepto: e.target.value }))} />
              <input className="input" placeholder="MONTO ($)" type="number" value={txForm.monto || ''} onChange={(e) => setTxForm((p) => ({ ...p, monto: e.target.value }))} />
              <select className="input" value={txForm.metodoPago || 'efectivo'} onChange={(e) => setTxForm((p) => ({ ...p, metodoPago: e.target.value }))}>
                <option value="efectivo">EFECTIVO</option>
                <option value="tarjeta">TARJETA</option>
                <option value="transferencia">NEQUI</option>
                <option value="plataforma">BANCOLOMBIA</option>
              </select>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(false)}>CANCELAR</button>
              <button className="btn btn-primary btn-sm" disabled={registrando} onClick={() => registrarTx({ ...txForm, monto: Number(txForm.monto) })}>
                {registrando ? 'REGISTRANDO...' : 'REGISTRAR'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
