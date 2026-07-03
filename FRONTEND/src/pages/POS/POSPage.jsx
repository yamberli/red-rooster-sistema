import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { UtensilsCrossed, ShoppingBag, Bike, Plus, Minus, Send, X, ArrowLeft, Flame } from 'lucide-react';
import api from '../../lib/api';

const fmt = (n) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);

const TIPO_CFG = {
  mesa:      { icon: UtensilsCrossed, label: 'MESA'      },
  llevar:    { icon: ShoppingBag,     label: 'LLEVAR'    },
  domicilio: { icon: Bike,            label: 'DOMICILIO' },
};

const HEADER_H  = 56;
const TIPO_H    = 48;
const MESA_H    = 64;
const CAT_H     = 44;

export default function POSPage() {
  const { id: mesaIdParam } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [tipo,      setTipo]      = useState(mesaIdParam ? 'mesa' : 'llevar');
  const [mesaId,    setMesaId]    = useState(mesaIdParam ? Number(mesaIdParam) : null);
  const [carrito,   setCarrito]   = useState([]);
  const [catActiva, setCatActiva] = useState(null);
  const [exito,     setExito]     = useState(null);
  const [msgError,  setMsgError]  = useState('');

  const { data: productosData } = useQuery({
    queryKey: ['productos-pos'],
    queryFn:  () => api.get('/productos').then((r) => r.data),
  });
  const { data: mesasData } = useQuery({
    queryKey: ['mesas-pos'],
    queryFn:  () => api.get('/mesas').then((r) => r.data),
    enabled:  tipo === 'mesa',
  });

  const productos  = productosData?.productos || [];
  const mesas      = mesasData?.mesas || [];
  const categorias = [...new Map(productos.map((p) => [p.categoria_id, { id: p.categoria_id, nombre: p.categoria_nombre }])).values()];
  const filtrados  = catActiva ? productos.filter((p) => p.categoria_id === catActiva) : productos;

  const agregar = (p) =>
    setCarrito((prev) => {
      const ex = prev.find((i) => i.id === p.id);
      if (ex) return prev.map((i) => i.id === p.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { id: p.id, nombre: p.nombre, precio: p.precio, qty: 1 }];
    });

  const quitar = (id) =>
    setCarrito((prev) => {
      const ex = prev.find((i) => i.id === id);
      if (!ex) return prev;
      if (ex.qty <= 1) return prev.filter((i) => i.id !== id);
      return prev.map((i) => i.id === id ? { ...i, qty: i.qty - 1 } : i);
    });

  const cantEn = (id) => carrito.find((i) => i.id === id)?.qty || 0;
  const total  = carrito.reduce((acc, i) => acc + i.precio * i.qty, 0);
  const reset  = () => { setCarrito([]); if (!mesaIdParam) setMesaId(null); };

  const { mutate: enviar, isPending } = useMutation({
    mutationFn: (payload) => api.post('/pedidos', payload).then((r) => r.data),
    onSuccess: (data) => {
      setExito(data);
      reset();
      qc.invalidateQueries({ queryKey: ['mesas-pos'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      setTimeout(() => { setExito(null); if (mesaIdParam) navigate('/mesas'); }, 2500);
    },
    onError: (err) => {
      setMsgError(err.response?.data?.error || 'Error al enviar el pedido');
      setTimeout(() => setMsgError(''), 4000);
    },
  });

  const handleEnviar = () => {
    if (carrito.length === 0)       return setMsgError('Agrega al menos un producto');
    if (tipo === 'mesa' && !mesaId) return setMsgError('Selecciona una mesa');
    enviar({
      tipo,
      mesaId: tipo === 'mesa' ? mesaId : undefined,
      items:  carrito.map((i) => ({ productoId: i.id, qty: i.qty })),
    });
  };

  const mesaActual = mesas.find((m) => m.id === mesaId);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--black)', overflow: 'hidden' }}>

      {/* ══ HEADER ══ */}
      <div style={{
        height: HEADER_H, flexShrink: 0,
        display: 'flex', alignItems: 'center',
        padding: '0 16px',
        background: 'linear-gradient(90deg, #190808 0%, var(--charcoal) 100%)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        boxShadow: '0 2px 16px rgba(0,0,0,0.5)',
        gap: 12,
      }}>
        {/* Back */}
        <button
          onClick={() => navigate(mesaIdParam ? '/mesas' : '/')}
          style={{
            width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
            color: 'var(--white)', cursor: 'pointer', flexShrink: 0,
            transition: 'background 0.15s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
        >
          <ArrowLeft size={16} />
        </button>

        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <div style={{
            width: 30, height: 30,
            background: 'var(--red)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 12px rgba(204,18,18,0.5)',
          }}>
            <Flame size={14} color="white" strokeWidth={2.5} />
          </div>
          <span style={{ fontSize: '0.875rem', letterSpacing: '3px', color: 'var(--white)', textTransform: 'uppercase' }}>
            Red Rooster
          </span>
        </div>

        <div style={{ flex: 1 }} />

        {/* Info de contexto */}
        {mesaActual && tipo === 'mesa' && (
          <div style={{
            padding: '6px 14px',
            background: 'rgba(232,160,32,0.1)',
            border: '1px solid rgba(232,160,32,0.3)',
            color: 'var(--gold)',
            fontSize: '0.8125rem',
            letterSpacing: '3px',
            fontFamily: 'var(--font-ui)',
          }}>
            MESA {mesaActual.numero}
          </div>
        )}

        {tipo !== 'mesa' && (
          <div style={{
            padding: '6px 14px',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: 'var(--text-muted)',
            fontSize: '0.75rem', letterSpacing: '2px',
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            {(() => { const Icon = TIPO_CFG[tipo]?.icon; return Icon ? <Icon size={12} /> : null; })()}
            {TIPO_CFG[tipo]?.label}
          </div>
        )}

        {/* Total + carrito */}
        {carrito.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.6875rem', letterSpacing: '2px' }}>
              {carrito.reduce((a, i) => a + i.qty, 0)} items
            </span>
            <span style={{ color: 'var(--gold)', fontSize: '1.125rem', letterSpacing: '1px', fontFamily: 'var(--font-ui)' }}>
              {fmt(total)}
            </span>
          </div>
        )}
      </div>

      {/* ══ TIPO DE PEDIDO (si no viene de mesa) ══ */}
      {!mesaIdParam && (
        <div style={{
          height: TIPO_H, flexShrink: 0,
          display: 'flex',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          background: 'var(--charcoal)',
        }}>
          {Object.entries(TIPO_CFG).map(([t, cfg]) => {
            const Icon   = cfg.icon;
            const active = tipo === t;
            return (
              <button
                key={t}
                onClick={() => { setTipo(t); setMesaId(null); }}
                style={{
                  flex: 1,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
                  background:    active ? 'rgba(204,18,18,0.12)' : 'transparent',
                  border:        'none',
                  borderBottom:  active ? '3px solid var(--red)' : '3px solid transparent',
                  color:         active ? 'var(--white)'         : 'var(--grey)',
                  fontFamily:    'var(--font-ui)',
                  fontSize:      '0.75rem',
                  letterSpacing: '2px',
                  cursor:        'pointer',
                  transition:    'all 0.15s',
                }}
              >
                <Icon size={14} strokeWidth={2} />
                {cfg.label}
              </button>
            );
          })}
        </div>
      )}

      {/* ══ SELECTOR DE MESA ══ */}
      {tipo === 'mesa' && !mesaIdParam && (
        <div style={{
          minHeight: MESA_H, flexShrink: 0,
          padding: '10px 16px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          background: 'rgba(0,0,0,0.25)',
          display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap',
        }}>
          <span style={{ fontSize: '0.875rem', letterSpacing: '2px', color: 'var(--text-muted)', marginRight: 4 }}>MESA</span>
          {mesas.map((m) => {
            const selected = mesaId === m.id;
            const ocupada  = m.estado === 'ocupada' && !selected;
            return (
              <button
                key={m.id}
                onClick={() => !ocupada && setMesaId(m.id)}
                style={{
                  width: 46, height: 46,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background:    selected ? 'var(--red)'                   : ocupada ? 'rgba(204,18,18,0.06)' : 'var(--smoke)',
                  border:        selected ? '2px solid var(--red)'         : ocupada ? '1px solid rgba(204,18,18,0.25)' : '1px solid var(--ash)',
                  color:         selected ? 'var(--white)'                 : ocupada ? 'rgba(204,18,18,0.5)'  : 'var(--text-muted)',
                  fontFamily:    'var(--font-ui)', fontSize: '0.9375rem', letterSpacing: '1px',
                  cursor:        ocupada ? 'not-allowed' : 'pointer',
                  transition:    'all 0.15s',
                  boxShadow:     selected ? '0 0 12px rgba(204,18,18,0.4)' : 'none',
                }}
              >
                {m.numero}
              </button>
            );
          })}
        </div>
      )}

      {/* ══ CUERPO PRINCIPAL ══ */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* ── PRODUCTOS ── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* Tabs categoría */}
          <div style={{
            height: CAT_H, flexShrink: 0,
            display: 'flex',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            overflowX: 'auto',
            background: 'var(--charcoal)',
          }}>
            {[{ id: null, nombre: 'TODOS' }, ...categorias].map((c) => {
              const active = catActiva === c.id;
              return (
                <button
                  key={c.id ?? 'all'}
                  onClick={() => setCatActiva(c.id)}
                  style={{
                    padding: '0 20px',
                    background: 'none', border: 'none',
                    borderBottom: active ? '3px solid var(--red)' : '3px solid transparent',
                    color:        active ? 'var(--white)'         : 'var(--grey)',
                    fontFamily:   'var(--font-ui)',
                    fontSize:     '0.6875rem',
                    letterSpacing: '2px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s',
                    height: '100%',
                  }}
                >
                  {c.nombre?.toUpperCase()}
                </button>
              );
            })}
          </div>

          {/* Lista de productos */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {filtrados.map((p, i) => {
              const qty    = cantEn(p.id);
              const active = qty > 0;
              return (
                <div
                  key={p.id}
                  style={{
                    display: 'flex', alignItems: 'center',
                    padding: '14px 16px',
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                    background:   active ? 'rgba(204,18,18,0.06)' : (i % 2 === 0 ? 'rgba(0,0,0,0.15)' : 'transparent'),
                    transition:   'background 0.1s',
                    cursor: 'pointer',
                    userSelect: 'none',
                  }}
                  onClick={() => agregar(p)}
                >
                  {/* Indicator activo */}
                  <div style={{
                    width: 3, alignSelf: 'stretch', flexShrink: 0,
                    background: active ? 'var(--red)' : 'transparent',
                    marginRight: 14,
                    transition: 'background 0.15s',
                  }} />

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: '0.9375rem',
                      letterSpacing: '1.5px',
                      color: active ? 'var(--white)' : 'var(--white)',
                      lineHeight: 1.3,
                    }}>
                      {p.nombre.toUpperCase()}
                      {p.es_promo === 1 && (
                        <span className="badge badge-red" style={{ marginLeft: 8, verticalAlign: 'middle' }}>PROMO</span>
                      )}
                    </div>
                    {p.descripcion && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--grey)', marginTop: 3, letterSpacing: '0.5px' }}>
                        {p.descripcion}
                      </div>
                    )}
                    <div style={{
                      color: active ? 'var(--gold)' : 'var(--gold)',
                      fontSize: '1rem',
                      letterSpacing: '1px',
                      fontFamily: 'var(--font-ui)',
                      marginTop: 4,
                    }}>
                      {fmt(p.precio)}
                    </div>
                  </div>

                  {/* Controles */}
                  {active ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => quitar(p.id)}
                        style={{
                          width: 36, height: 36,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          background: 'var(--ash)', border: 'none',
                          color: 'var(--white)', cursor: 'pointer',
                          transition: 'background 0.1s',
                        }}
                        onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.95)'}
                        onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
                      >
                        <Minus size={14} />
                      </button>
                      <span style={{
                        width: 28, textAlign: 'center',
                        fontSize: '1.125rem',
                        letterSpacing: '1px',
                        color: 'var(--white)',
                        fontFamily: 'var(--font-ui)',
                      }}>
                        {qty}
                      </span>
                      <button
                        onClick={() => agregar(p)}
                        style={{
                          width: 36, height: 36,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          background: 'var(--red)', border: 'none',
                          color: 'var(--white)', cursor: 'pointer',
                          boxShadow: '0 2px 10px rgba(204,18,18,0.4)',
                          transition: 'all 0.1s',
                        }}
                        onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.95)'}
                        onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => { e.stopPropagation(); agregar(p); }}
                      style={{
                        width: 44, height: 44,
                        borderRadius: '50%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: 'var(--red)', border: 'none',
                        color: 'var(--white)', cursor: 'pointer',
                        boxShadow: '0 4px 14px rgba(204,18,18,0.35)',
                        flexShrink: 0,
                        transition: 'transform 0.1s, box-shadow 0.1s',
                      }}
                      onMouseDown={(e) => { e.currentTarget.style.transform = 'scale(0.92)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(204,18,18,0.3)'; }}
                      onMouseUp={(e)   => { e.currentTarget.style.transform = 'scale(1)';    e.currentTarget.style.boxShadow = '0 4px 14px rgba(204,18,18,0.35)'; }}
                    >
                      <Plus size={18} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* ── PANEL DE ORDEN ── */}
        <div style={{
          width: 320, flexShrink: 0,
          display: 'flex', flexDirection: 'column',
          background: 'var(--smoke)',
          borderLeft: '1px solid rgba(255,255,255,0.07)',
          boxShadow: '-4px 0 24px rgba(0,0,0,0.4)',
        }}>
          {/* Header panel */}
          <div style={{
            padding: '14px 16px',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            background: 'rgba(0,0,0,0.3)',
          }}>
            <div style={{ fontSize: '0.875rem', letterSpacing: '2px', color: 'var(--text-muted)', marginBottom: 4 }}>
              ORDEN ACTUAL
            </div>
            {mesaActual && tipo === 'mesa'
              ? <div style={{ color: 'var(--gold)', fontSize: '1rem', letterSpacing: '3px', fontFamily: 'var(--font-ui)' }}>MESA {mesaActual.numero}</div>
              : <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', letterSpacing: '2px' }}>{TIPO_CFG[tipo]?.label}</div>
            }
          </div>

          {/* Items del carrito */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '4px 0' }}>
            {carrito.length === 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, height: '100%', color: 'var(--text-muted)' }}>
                <ShoppingBag size={32} style={{ opacity: 0.15 }} />
                <span style={{ fontSize: '0.875rem', letterSpacing: '2px' }}>TOCA UN PRODUCTO</span>
              </div>
            ) : carrito.map((item) => (
              <div key={item.id} style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '11px 14px',
                borderBottom: '1px solid rgba(255,255,255,0.04)',
              }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.8125rem', letterSpacing: '1px', lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.nombre.toUpperCase()}
                  </div>
                  <div style={{ color: 'var(--gold)', fontSize: '0.8125rem', letterSpacing: '1px', marginTop: 2 }}>
                    {fmt(item.precio * item.qty)}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                  <button
                    onClick={() => quitar(item.id)}
                    style={{
                      width: 30, height: 30,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'var(--ash)', border: 'none', color: 'var(--white)',
                      cursor: 'pointer', transition: 'all 0.1s',
                    }}
                    onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.9)'}
                    onMouseUp={(e)   => e.currentTarget.style.transform = 'scale(1)'}
                  >
                    <Minus size={12} />
                  </button>
                  <span style={{ width: 24, textAlign: 'center', fontSize: '1rem', letterSpacing: '1px' }}>
                    {item.qty}
                  </span>
                  <button
                    onClick={() => agregar({ id: item.id, nombre: item.nombre, precio: item.precio })}
                    style={{
                      width: 30, height: 30,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'var(--red)', border: 'none', color: 'var(--white)',
                      cursor: 'pointer', boxShadow: '0 2px 8px rgba(204,18,18,0.3)',
                      transition: 'all 0.1s',
                    }}
                    onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.9)'}
                    onMouseUp={(e)   => e.currentTarget.style.transform = 'scale(1)'}
                  >
                    <Plus size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Footer — total + botón */}
          <div style={{
            padding: '14px 16px',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            background: 'rgba(0,0,0,0.35)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
              <span style={{ fontSize: '0.875rem', letterSpacing: '2px', color: 'var(--text-muted)' }}>TOTAL</span>
              <span style={{ fontSize: '2.25rem', color: 'var(--gold)', letterSpacing: '1px', fontFamily: 'var(--font-ui)', lineHeight: 1 }}>
                {fmt(total)}
              </span>
            </div>

            {msgError && (
              <div style={{
                background: 'rgba(204,18,18,0.08)', border: '1px solid rgba(204,18,18,0.4)',
                padding: '8px 12px', fontSize: '0.875rem', color: 'var(--red)',
                letterSpacing: '1px', marginBottom: 10,
              }}>
                {msgError.toUpperCase()}
              </div>
            )}

            {exito && (
              <div style={{
                background: 'rgba(46,204,113,0.08)', border: '1px solid rgba(46,204,113,0.4)',
                padding: '10px 12px', fontSize: '0.6875rem', color: 'var(--green)',
                letterSpacing: '2px', marginBottom: 10,
                display: 'flex', alignItems: 'center', gap: 8,
              }}>
                <span className="status-dot status-dot-green" />
                PEDIDO ENVIADO A COCINA
              </div>
            )}

            <button
              className="btn btn-primary btn-block"
              onClick={handleEnviar}
              disabled={isPending || carrito.length === 0}
              style={{ gap: 8, fontSize: '0.8125rem', padding: '14px' }}
              onMouseDown={(e) => !e.currentTarget.disabled && (e.currentTarget.style.transform = 'scale(0.98)')}
              onMouseUp={(e)   => (e.currentTarget.style.transform = 'scale(1)')}
            >
              <Send size={16} />
              {isPending ? 'ENVIANDO...' : 'ENVIAR A COCINA'}
            </button>

            {carrito.length > 0 && (
              <button
                className="btn btn-ghost btn-sm btn-block"
                onClick={reset}
                style={{ marginTop: 8, gap: 6 }}
              >
                <X size={13} /> LIMPIAR
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
