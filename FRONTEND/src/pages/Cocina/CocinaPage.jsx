import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ChefHat, Clock, CheckCircle, ArrowLeft, Flame } from 'lucide-react';
import api from '../../lib/api';

const NEXT = { abierto: 'en_cocina', en_cocina: 'servido' };

const ESTADO_CFG = {
  abierto:   { borderColor: 'var(--gold)',   label: 'NUEVO',     btnLabel: 'INICIAR',  btnBg: 'var(--gold)',  btnColor: 'var(--black)' },
  en_cocina: { borderColor: 'var(--orange)', label: 'EN COCINA', btnLabel: 'LISTO ✓',  btnBg: 'var(--green)', btnColor: 'var(--black)' },
  servido:   { borderColor: 'var(--green)',  label: 'LISTO',     btnLabel: null,        btnBg: null,           btnColor: null           },
};

function timerColor(min) {
  if (min > 20) return 'var(--red)';
  if (min > 10) return 'var(--gold)';
  return 'var(--text-muted)';
}

export default function CocinaPage() {
  const qc       = useQueryClient();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey:        ['pedidos-cocina'],
    queryFn:         () => api.get('/pedidos/cocina').then((r) => r.data),
    refetchInterval: 8_000,
  });

  const { mutate: avanzar } = useMutation({
    mutationFn: ({ id, estado }) => api.patch(`/pedidos/${id}/estado`, { estado }).then((r) => r.data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['pedidos-cocina'] }),
  });

  const pedidos = data?.pedidos || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--black)', overflow: 'hidden' }}>

      {/* ══ HEADER ══ */}
      <div style={{
        height: 64,                   /* era 56 — más espacio para legibilidad */
        flexShrink: 0,
        display: 'flex', alignItems: 'center',
        padding: '0 20px', gap: 14,
        background: 'linear-gradient(90deg, #190808 0%, var(--charcoal) 100%)',
        borderBottom: '2px solid rgba(204,18,18,0.3)',
        boxShadow: '0 2px 20px rgba(0,0,0,0.6)',
      }}>
        <button
          onClick={() => navigate('/')}
          style={{
            width: 42, height: 42,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
            color: 'var(--white)', cursor: 'pointer', flexShrink: 0, transition: 'background 0.15s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
        >
          <ArrowLeft size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div style={{
            width: 38, height: 38,
            background: 'var(--red)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 16px rgba(204,18,18,0.55)',
          }}>
            <Flame size={18} color="white" strokeWidth={2.5} />
          </div>
          <div>
            <span style={{ fontSize: '1.125rem', letterSpacing: '3px', color: 'var(--white)' }}>COCINA</span>
            <span style={{ fontSize: '0.75rem', letterSpacing: '2px', color: 'var(--text-muted)', display: 'block' }}>VISTA EN TIEMPO REAL</span>
          </div>
        </div>

        <div style={{ flex: 1 }} />

        {/* Indicadores */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {pedidos.length > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'var(--red)', fontSize: '0.9375rem', letterSpacing: '2px', fontFamily: 'var(--font-ui)' }}>
              <span className="status-dot status-dot-red" />
              {pedidos.length} ACTIVOS
            </span>
          )}
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '2px' }}>AUTO-REFRESH 8s</span>
        </div>
      </div>

      {/* ══ CONTENIDO ══ */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
        {isLoading ? (
          <div className="loading-overlay" style={{ position: 'relative', height: 200 }}><div className="spinner" /></div>
        ) : pedidos.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, height: '60vh', color: 'var(--text-muted)' }}>
            <ChefHat size={72} style={{ opacity: 0.12 }} />
            <div style={{ fontSize: '1.375rem', letterSpacing: '3px' }}>SIN PEDIDOS PENDIENTES</div>
            <div style={{ fontSize: '0.875rem', letterSpacing: '2px', opacity: 0.6 }}>Los nuevos pedidos aparecen aquí automáticamente</div>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',  /* era 280px */
            gap: 18,
          }}>
            {pedidos.map((p) => {
              const cfg     = ESTADO_CFG[p.estado] || ESTADO_CFG.abierto;
              const sig     = NEXT[p.estado];
              const color   = timerColor(p.minutos_transcurridos);
              const urgente = p.minutos_transcurridos > 20;
              const items   = (() => {
                try { return typeof p.items === 'string' ? JSON.parse(p.items) : (p.items || []); }
                catch { return []; }
              })();

              return (
                <div
                  key={p.id}
                  style={{
                    background: 'var(--smoke)',
                    border: urgente ? '1px solid rgba(204,18,18,0.4)' : '1px solid rgba(255,255,255,0.06)',
                    borderTop: `4px solid ${cfg.borderColor}`,  /* era 3px */
                    display: 'flex', flexDirection: 'column',
                    overflow: 'hidden',
                    boxShadow: urgente ? '0 0 32px rgba(204,18,18,0.25)' : 'none',
                    transition: 'box-shadow 0.3s',
                  }}
                >
                  {/* Card header: orden + timer */}
                  <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '18px 20px 14px',
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                    background: 'rgba(0,0,0,0.2)',
                  }}>
                    {/* Número de orden — grande para identificar rápido */}
                    <div style={{
                      fontSize: '2.5rem',           /* era 1.5rem */
                      letterSpacing: '2px',
                      color: cfg.borderColor,
                      lineHeight: 1,
                      fontFamily: 'var(--font-ui)',
                    }}>
                      #{p.id}
                    </div>

                    {/* Timer — el dato más crítico en cocina */}
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, justifyContent: 'flex-end' }}>
                        <Clock size={16} style={{ color, opacity: 0.7, alignSelf: 'center' }} />
                        <span style={{
                          fontSize: '3rem',          /* era 1.75rem */
                          color,
                          fontFamily: 'var(--font-ui)',
                          lineHeight: 1,
                          textShadow: urgente ? '0 0 20px rgba(204,18,18,0.7)' : 'none',
                        }}>
                          {p.minutos_transcurridos}
                        </span>
                        <span style={{ fontSize: '0.875rem', color, opacity: 0.8, letterSpacing: '1px' }}>MIN</span>  {/* era 0.6rem */}
                      </div>
                      {urgente && (
                        <div style={{
                          fontSize: '0.8125rem',     /* era 0.5rem */
                          color: 'var(--red)',
                          letterSpacing: '2px',
                          marginTop: 3,
                          fontWeight: 'bold',
                        }}>
                          ⚠ DEMORADO
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Tipo + estado */}
                  <div style={{ display: 'flex', gap: 8, padding: '12px 20px' }}>  {/* era 6px / 10px 16px */}
                    {p.tipo === 'mesa'
                      ? <span className="badge badge-outline-gold">MESA {p.mesa_numero}</span>
                      : <span className="badge badge-gold">{p.tipo?.toUpperCase()}</span>
                    }
                    <span className="badge badge-grey" style={{ color: cfg.borderColor }}>
                      {cfg.label}
                    </span>
                  </div>

                  {/* Items — zona más leída en cocina */}
                  <div style={{
                    margin: '0 14px 14px',
                    background: 'rgba(0,0,0,0.25)',
                    border: '1px solid rgba(255,255,255,0.05)',
                    padding: '14px 16px',             /* era 10px 12px */
                    display: 'flex', flexDirection: 'column', gap: 14,  /* era 10 */
                  }}>
                    {items.map((item, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                        {/* Cantidad — negrita visual en color del estado */}
                        <span style={{
                          color: cfg.borderColor,
                          fontFamily: 'var(--font-ui)',
                          fontSize: '1.75rem',        /* era 1.125rem */
                          letterSpacing: '1px',
                          lineHeight: 1,
                          flexShrink: 0,
                          minWidth: 48,               /* era 32 */
                        }}>
                          {item.qty}×
                        </span>
                        {/* Nombre del ítem — legible a 1-2 metros */}
                        <span style={{
                          fontSize: '1.25rem',        /* era 0.9375rem */
                          letterSpacing: '1.5px',
                          color: 'var(--white)',
                          lineHeight: 1.3,
                        }}>
                          {item.nombre?.toUpperCase()}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Botón de acción — grande para facilitar toque con guantes */}
                  {sig && (
                    <button
                      onClick={() => avanzar({ id: p.id, estado: sig })}
                      style={{
                        margin: '0 14px 14px',
                        padding: '18px',              /* era 14px */
                        background: cfg.btnBg,
                        border: 'none',
                        color: cfg.btnColor,
                        fontFamily: 'var(--font-ui)',
                        fontSize: '1.125rem',         /* era 0.9375rem */
                        letterSpacing: '3px',
                        cursor: 'pointer',
                        transition: 'opacity 0.15s, transform 0.1s',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                        minHeight: 56,                /* WCAG 2.5.5: target size */
                      }}
                      onMouseDown={(e) => { e.currentTarget.style.transform = 'scale(0.97)'; e.currentTarget.style.opacity = '0.9'; }}
                      onMouseUp={(e)   => { e.currentTarget.style.transform = ''; e.currentTarget.style.opacity = ''; }}
                    >
                      {sig === 'servido' && <CheckCircle size={20} strokeWidth={2.5} />}
                      {cfg.btnLabel}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
