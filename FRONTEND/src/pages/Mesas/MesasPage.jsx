import { useState } from 'react';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Users, MapPin, Unlock, BookmarkPlus, ChevronRight, PlayCircle } from 'lucide-react';
import api from '../../lib/api';
import { useIsAdmin } from '../../store/auth.store';

const ESTADO = {
  libre:     { border: 'var(--green)',  text: 'LIBRE',     badge: 'badge-green', dot: 'status-dot-green', cardCls: 'mesa-libre',     rgb: '46,204,113'  },
  ocupada:   { border: 'var(--red)',    text: 'OCUPADA',   badge: 'badge-red',   dot: 'status-dot-red',   cardCls: 'mesa-ocupada',   rgb: '204,18,18'   },
  reservada: { border: 'var(--gold)',   text: 'RESERVADA', badge: 'badge-gold',  dot: 'status-dot-gold',  cardCls: 'mesa-reservada', rgb: '232,160,32'  },
};

export default function MesasPage() {
  const qc       = useQueryClient();
  const navigate = useNavigate();
  const isAdmin  = useIsAdmin();
  const [modal, setModal] = useState(null);
  useEscapeKey(() => setModal(null));
  const [form,  setForm]  = useState({ numero: '', capacidad: '', zona: '' });
  const [msg,   setMsg]   = useState('');

  const { data, isLoading } = useQuery({
    queryKey:        ['mesas'],
    queryFn:         () => api.get('/mesas').then((r) => r.data),
    refetchInterval: 20_000,
  });

  const mesas = data?.mesas || [];

  const { mutate: crearMesa, isPending } = useMutation({
    mutationFn: (d) => api.post('/mesas', d).then((r) => r.data),
    onSuccess:  () => {
      qc.invalidateQueries({ queryKey: ['mesas'] });
      setModal(null);
      setForm({ numero: '', capacidad: '', zona: '' });
    },
    onError: (e) => setMsg(e.response?.data?.error || 'Error'),
  });

  const { mutate: cambiarEstado } = useMutation({
    mutationFn: ({ id, estado }) => api.patch(`/mesas/${id}/estado`, { estado }).then((r) => r.data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['mesas'] }),
  });

  if (isLoading) return <div className="loading-overlay"><div className="spinner" /></div>;

  const libres     = mesas.filter((m) => m.estado === 'libre').length;
  const ocupadas   = mesas.filter((m) => m.estado === 'ocupada').length;
  const reservadas = mesas.filter((m) => m.estado === 'reservada').length;

  return (
    <div className="fade-up">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">Vista del salón</div>
          <h1 className="section-title">Mesas</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="badge badge-green" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span className="status-dot status-dot-green" style={{ width: 5, height: 5 }} />
            {libres} libres
          </span>
          <span className="badge badge-red">{ocupadas} ocupadas</span>
          {reservadas > 0 && <span className="badge badge-gold">{reservadas} reservadas</span>}
          {isAdmin && (
            <button className="btn btn-ghost btn-sm" onClick={() => setModal('nueva')}>
              + NUEVA MESA
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 'var(--sp-md)' }}>
        {mesas.map((m) => {
          const st = ESTADO[m.estado] || ESTADO.libre;
          const canNavigate = m.estado === 'libre' || m.estado === 'ocupada';

          return (
            <div
              key={m.id}
              className={`mesa-card ${st.cardCls}`}
              style={{
                background: `rgba(${st.rgb}, 0.04)`,
                border: `1px solid rgba(${st.rgb}, 0.25)`,
                borderTop: `3px solid ${st.border}`,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {/* Status dot */}
              <div style={{ position: 'absolute', top: 12, right: 12 }}>
                <span className={`status-dot ${st.dot}`} />
              </div>

              {/* Número grande */}
              <div style={{
                fontSize: '3.25rem', letterSpacing: '4px',
                color: st.border, lineHeight: 1, marginBottom: 0,
                textShadow: `0 0 24px rgba(${st.rgb}, 0.3)`,
              }}>
                {m.numero}
              </div>
              <div style={{
                fontSize: '0.75rem', letterSpacing: '3px',
                color: st.border, opacity: 0.6, marginBottom: 10,
              }}>
                MESA
              </div>

              {/* Badge estado */}
              <div style={{ marginBottom: 10 }}>
                <span className={`badge ${st.badge}`} style={{ padding: '3px 10px' }}>
                  {st.text}
                </span>
              </div>

              {/* Info zona / capacidad */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
                {m.zona && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)' }}>
                    <MapPin size={10} />
                    <span style={{ fontSize: '0.875rem', letterSpacing: '1.5px' }}>{m.zona.toUpperCase()}</span>
                  </div>
                )}
                {m.capacidad && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-muted)' }}>
                    <Users size={10} />
                    <span style={{ fontSize: '0.875rem', letterSpacing: '1px' }}>{m.capacidad} pers.</span>
                  </div>
                )}
              </div>

              {/* Botón principal de acción */}
              {canNavigate && (
                <button
                  className={m.estado === 'libre' ? 'btn btn-primary btn-sm btn-block' : 'btn btn-ghost btn-sm btn-block'}
                  style={{
                    marginTop: 14,
                    letterSpacing: '2px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    ...(m.estado === 'ocupada' && { color: 'var(--red)', borderColor: 'rgba(204,18,18,0.45)' }),
                  }}
                  onClick={() => navigate(`/mesas/${m.id}/pos`)}
                >
                  {m.estado === 'libre'
                    ? <><PlayCircle size={13} strokeWidth={2.5} /> ABRIR PEDIDO</>
                    : <><ChevronRight size={13} strokeWidth={2.5} /> CONTINUAR</>
                  }
                </button>
              )}

              {/* Acciones admin */}
              {isAdmin && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: canNavigate ? 6 : 14 }}>
                  {m.estado !== 'libre' && (
                    <button
                      className="btn btn-ghost btn-sm btn-block"
                      style={{ padding: '6px 10px', gap: 4 }}
                      onClick={(e) => { e.stopPropagation(); cambiarEstado({ id: m.id, estado: 'libre' }); }}
                    >
                      <Unlock size={10} /> LIBERAR
                    </button>
                  )}
                  {m.estado === 'libre' && (
                    <button
                      className="btn btn-ghost btn-sm btn-block"
                      style={{ padding: '6px 10px', gap: 4, color: 'var(--gold)', borderColor: 'rgba(232,160,32,0.35)' }}
                      onClick={(e) => { e.stopPropagation(); cambiarEstado({ id: m.id, estado: 'reservada' }); }}
                    >
                      <BookmarkPlus size={10} /> RESERVAR
                    </button>
                  )}
                  {m.estado === 'reservada' && (
                    <button
                      className="btn btn-ghost btn-sm btn-block"
                      style={{ padding: '6px 10px', gap: 4, color: 'var(--red)', borderColor: 'rgba(204,18,18,0.35)' }}
                      onClick={(e) => { e.stopPropagation(); cambiarEstado({ id: m.id, estado: 'ocupada' }); }}
                    >
                      <PlayCircle size={10} /> OCUPAR
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {modal === 'nueva' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="text-title">Nueva mesa</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {msg && (
                <div style={{
                  background: 'rgba(204,18,18,0.08)',
                  border: '1px solid var(--red)',
                  padding: '8px 12px',
                  color: 'var(--red)',
                  fontSize: '0.75rem',
                  letterSpacing: '1px',
                }}>
                  {msg.toUpperCase()}
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div className="field">
                  <label className="field-label">Número</label>
                  <input className="input" type="number" min="1" value={form.numero}
                    onChange={(e) => setForm((p) => ({ ...p, numero: e.target.value }))} />
                </div>
                <div className="field">
                  <label className="field-label">Capacidad</label>
                  <input className="input" type="number" min="1" value={form.capacidad}
                    onChange={(e) => setForm((p) => ({ ...p, capacidad: e.target.value }))} />
                </div>
              </div>
              <div className="field">
                <label className="field-label">Zona (opcional)</label>
                <input className="input" placeholder="EJ: INTERIOR, TERRAZA" value={form.zona}
                  onChange={(e) => setForm((p) => ({ ...p, zona: e.target.value }))} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}>CANCELAR</button>
              <button
                className="btn btn-primary btn-sm"
                disabled={isPending}
                onClick={() => crearMesa({
                  numero:    Number(form.numero),
                  capacidad: Number(form.capacidad) || undefined,
                  zona:      form.zona || undefined,
                })}
              >
                {isPending ? 'GUARDANDO...' : 'CREAR MESA'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
