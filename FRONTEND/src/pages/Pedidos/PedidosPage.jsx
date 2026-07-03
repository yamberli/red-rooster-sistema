import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CreditCard, Banknote, Smartphone, Building2 } from 'lucide-react';
import api from '../../lib/api';
import { useIsAdmin } from '../../store/auth.store';

const fmt = (n) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n ?? 0);

const ESTADO_BADGE = {
  abierto:   <span className="badge badge-grey" style={{ gap: 5 }}><span className="status-dot" style={{ background: '#666', width: 5, height: 5 }} />ABIERTO</span>,
  en_cocina: <span className="badge badge-gold" style={{ gap: 5 }}><span className="status-dot status-dot-gold" style={{ width: 5, height: 5 }} />EN COCINA</span>,
  servido:   <span className="badge badge-outline-gold" style={{ gap: 5 }}><span className="status-dot" style={{ background: 'var(--orange)', width: 5, height: 5 }} />SERVIDO</span>,
  pagado:    <span className="badge badge-green" style={{ gap: 5 }}><span className="status-dot" style={{ background: 'var(--green)', width: 5, height: 5 }} />PAGADO</span>,
  anulado:   <span className="badge badge-red" style={{ gap: 5 }}>ANULADO</span>,
};

const FILTROS = [
  { value: '',          label: 'TODOS',     dot: null },
  { value: 'abierto',   label: 'ABIERTO',   dot: '#666' },
  { value: 'en_cocina', label: 'EN COCINA', dot: 'var(--gold)' },
  { value: 'servido',   label: 'SERVIDO',   dot: 'var(--orange)' },
  { value: 'pagado',    label: 'PAGADO',    dot: 'var(--green)' },
  { value: 'anulado',   label: 'ANULADO',   dot: 'var(--red)' },
];

const SIGUIENTE = { abierto: 'en_cocina', en_cocina: 'servido', servido: 'pagado' };

const METODOS = [
  { value: 'efectivo',      label: 'EFECTIVO',    icon: Banknote  },
  { value: 'tarjeta',       label: 'TARJETA',     icon: CreditCard },
  { value: 'transferencia', label: 'NEQUI',       icon: Smartphone },
  { value: 'plataforma',    label: 'BANCOLOMBIA', icon: Building2  },
];

export default function PedidosPage() {
  const qc      = useQueryClient();
  const isAdmin = useIsAdmin();

  const [estadoFiltro,   setEstadoFiltro]   = useState('');
  const [pedidoDetalle,  setPedidoDetalle]  = useState(null);
  const [metodoPago,     setMetodoPago]     = useState('efectivo');
  const [msg,            setMsg]            = useState('');

  const { data, isLoading } = useQuery({
    queryKey:        ['pedidos', estadoFiltro],
    queryFn:         () => api.get(`/pedidos${estadoFiltro ? `?estado=${estadoFiltro}` : ''}`).then((r) => r.data),
    refetchInterval: 15_000,
  });

  const pedidos = data?.pedidos || [];

  const { mutate: avanzar, isPending } = useMutation({
    mutationFn: ({ id, estado, metodoPago }) =>
      api.patch(`/pedidos/${id}/estado`, { estado, metodoPago }).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['pedidos'] });
      qc.invalidateQueries({ queryKey: ['mesas'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      setPedidoDetalle(null);
    },
    onError: (e) => setMsg(e.response?.data?.error || 'Error al actualizar'),
  });

  if (isLoading) return <div className="loading-overlay"><div className="spinner" /></div>;

  return (
    <div className="fade-up">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">Gestión de pedidos</div>
          <h1 className="section-title">Pedidos</h1>
        </div>
        <span className="badge badge-grey">{pedidos.length} registros</span>
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 'var(--sp-md)', flexWrap: 'wrap' }}>
        {FILTROS.map((f) => {
          const active = estadoFiltro === f.value;
          return (
            <button
              key={f.value}
              onClick={() => setEstadoFiltro(f.value)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '7px 14px',
                background: active ? 'var(--red)' : 'var(--smoke)',
                border: active ? '1px solid var(--red)' : '1px solid rgba(255,255,255,0.06)',
                color: active ? 'var(--white)' : 'var(--grey)',
                fontFamily: 'var(--font-ui)',
                fontSize: '0.875rem',
                letterSpacing: '2px',
                textTransform: 'uppercase',
                cursor: 'pointer',
                transition: 'all 0.15s',
                boxShadow: active ? '0 4px 12px rgba(204,18,18,0.25)' : 'none',
              }}
            >
              {f.dot && (
                <span style={{
                  width: 6, height: 6, flexShrink: 0,
                  background: active ? 'rgba(255,255,255,0.7)' : f.dot,
                  borderRadius: '50%',
                }} />
              )}
              {f.label}
            </button>
          );
        })}
      </div>

      {msg && (
        <div style={{
          background: 'rgba(204,18,18,0.08)', border: '1px solid rgba(204,18,18,0.4)',
          padding: '10px 16px', color: 'var(--red)',
          fontSize: '0.75rem', letterSpacing: '1px',
          marginBottom: 'var(--sp-md)',
        }}>
          {msg.toUpperCase()}
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Tipo</th>
              <th>Mesa</th>
              <th>Total</th>
              <th>Estado</th>
              <th>Hora</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {pedidos.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)', letterSpacing: '2px', fontSize: '0.75rem' }}>
                  SIN PEDIDOS
                </td>
              </tr>
            ) : pedidos.map((p) => {
              const sig = SIGUIENTE[p.estado];
              return (
                <tr key={p.id}>
                  <td style={{ color: 'var(--gold)', letterSpacing: '2px', fontSize: '0.9375rem' }}>#{p.id}</td>
                  <td><span className="badge badge-grey">{p.tipo?.toUpperCase()}</span></td>
                  <td style={{ letterSpacing: '1px' }}>
                    {p.mesa_numero
                      ? <span style={{ color: 'var(--gold)' }}>M{p.mesa_numero}</span>
                      : <span style={{ opacity: 0.3 }}>—</span>
                    }
                  </td>
                  <td style={{ color: 'var(--gold)', letterSpacing: '1px' }}>{fmt(p.total)}</td>
                  <td>{ESTADO_BADGE[p.estado]}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.75rem', letterSpacing: '1px' }}>
                    {new Date(p.fecha).toLocaleString('es-CO', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {sig && (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            if (sig === 'pagado') { setPedidoDetalle(p); return; }
                            avanzar({ id: p.id, estado: sig });
                          }}
                          disabled={isPending}
                        >
                          {sig === 'en_cocina' ? 'A COCINA' : sig === 'servido' ? 'SERVIDO' : '$ COBRAR'}
                        </button>
                      )}
                      {p.estado === 'abierto' && (
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => avanzar({ id: p.id, estado: 'anulado' })}
                          disabled={isPending}
                        >
                          ANULAR
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ── MODAL COBRAR ── */}
      {pedidoDetalle && (
        <div className="modal-overlay" onClick={() => setPedidoDetalle(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="text-title">Cobrar pedido #{pedidoDetalle.id}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setPedidoDetalle(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

              {/* Total */}
              <div style={{
                background: 'rgba(232,160,32,0.06)',
                border: '1px solid rgba(232,160,32,0.2)',
                padding: '16px 20px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <span style={{ fontSize: '0.875rem', letterSpacing: '2px', color: 'var(--text-muted)' }}>TOTAL A COBRAR</span>
                <span style={{ fontSize: '2.25rem', color: 'var(--gold)', letterSpacing: '1px', fontFamily: 'var(--font-ui)' }}>
                  {fmt(pedidoDetalle.total)}
                </span>
              </div>

              {/* Método de pago — grid 2×2 */}
              <div>
                <div className="field-label" style={{ marginBottom: 10 }}>Método de pago</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {METODOS.map((m) => {
                    const Icon   = m.icon;
                    const active = metodoPago === m.value;
                    return (
                      <button
                        key={m.value}
                        onClick={() => setMetodoPago(m.value)}
                        style={{
                          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                          padding: '14px 10px',
                          background:  active ? 'rgba(232,160,32,0.12)' : 'rgba(255,255,255,0.03)',
                          border:      active ? '1px solid rgba(232,160,32,0.5)' : '1px solid rgba(255,255,255,0.06)',
                          color:       active ? 'var(--gold)' : 'var(--grey)',
                          fontFamily:  'var(--font-ui)',
                          fontSize:    '0.875rem',
                          letterSpacing: '2px',
                          textTransform: 'uppercase',
                          cursor: 'pointer',
                          transition: 'all 0.15s',
                        }}
                      >
                        <Icon size={20} strokeWidth={1.5} />
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {msg && (
                <div style={{ color: 'var(--red)', fontSize: '0.75rem', letterSpacing: '1px' }}>
                  {msg.toUpperCase()}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost btn-sm" onClick={() => setPedidoDetalle(null)}>CANCELAR</button>
              <button
                className="btn btn-gold btn-sm"
                disabled={isPending}
                onClick={() => avanzar({ id: pedidoDetalle.id, estado: 'pagado', metodoPago })}
              >
                {isPending ? 'PROCESANDO...' : '✓ CONFIRMAR PAGO'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
