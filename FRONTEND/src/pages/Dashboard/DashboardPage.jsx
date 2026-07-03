import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { DollarSign, ShoppingCart, Receipt, TrendingUp, Circle } from 'lucide-react';
import api from '../../lib/api';

const fmt = (n) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n ?? 0);

function KpiCard({ label, value, type = 'number', sublabel, accent, icon: Icon }) {
  const isGold  = accent === 'gold';
  const isGreen = accent === 'green';
  const color   = isGold ? 'var(--gold)' : isGreen ? 'var(--green)' : 'var(--white)';
  const iconBg  = isGold
    ? 'rgba(232,160,32,0.12)'
    : isGreen
    ? 'rgba(46,204,113,0.12)'
    : 'rgba(204,18,18,0.12)';
  const cardCls = `card-kpi${isGold ? ' card-kpi-gold' : isGreen ? ' card-kpi-green' : ''}`;

  const display =
    type === 'currency' ? fmt(value) :
    type === 'percent'  ? `${parseFloat(value ?? 0).toFixed(1)}%` :
    Number(value ?? 0).toLocaleString('es-CO');

  return (
    <div className={cardCls}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
        <span style={{ fontSize: '1rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
          {label}
        </span>
        {Icon && (
          <div className="kpi-icon-box" style={{ background: iconBg }}>
            <Icon size={15} style={{ color }} strokeWidth={2} />
          </div>
        )}
      </div>
      <div className="kpi-value" style={{ color }}>{display}</div>
      {sublabel && (
        <div style={{ fontSize: '1rem', color: 'var(--text-muted)', letterSpacing: '1px', marginTop: 5 }}>
          {sublabel}
        </div>
      )}
    </div>
  );
}

function EstadoMesas({ mesas }) {
  if (!mesas) return null;
  const total = (mesas.libre || 0) + (mesas.ocupada || 0) + (mesas.reservada || 0);
  const rows = [
    { label: 'Libres',     val: mesas.libre    || 0, color: 'var(--green)', dotCls: 'status-dot-green' },
    { label: 'Ocupadas',   val: mesas.ocupada  || 0, color: 'var(--red)',   dotCls: 'status-dot-red'   },
    { label: 'Reservadas', val: mesas.reservada|| 0, color: 'var(--gold)',  dotCls: 'status-dot-gold'  },
  ];
  return (
    <div className="card card-flat" style={{ height: '100%' }}>
      <div className="section-eyebrow" style={{ marginBottom: 20 }}>Estado mesas</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {rows.map(({ label, val, color, dotCls }) => (
          <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className={`status-dot ${dotCls}`} />
              <span style={{ fontSize: '0.9375rem', letterSpacing: '2px', color: 'var(--text-muted)' }}>{label}</span>
            </div>
            <span style={{ color, fontSize: '1.375rem', letterSpacing: '2px', lineHeight: 1 }}>{val}</span>
          </div>
        ))}
        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.06)',
          paddingTop: 12,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <span className="text-label text-muted">TOTAL</span>
          <span style={{ fontSize: '1.125rem', letterSpacing: '2px' }}>{total}</span>
        </div>
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--charcoal)',
      border: '1px solid rgba(255,255,255,0.08)',
      padding: '8px 14px',
      fontSize: '0.75rem',
      letterSpacing: '1px',
    }}>
      <div style={{ color: 'var(--text-muted)', marginBottom: 2 }}>{label}:00 h</div>
      <div style={{ color: 'var(--gold)' }}>
        {new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(payload[0].value)}
      </div>
    </div>
  );
};

function VentasChart({ data }) {
  if (!data?.length) return (
    <div className="card card-flat" style={{ height: '100%' }}>
      <div className="section-eyebrow" style={{ marginBottom: 8 }}>Ventas por hora</div>
      <div className="empty-state" style={{ padding: 40 }}>
        <span className="text-label text-muted">Sin ventas hoy</span>
      </div>
    </div>
  );
  return (
    <div className="card card-flat" style={{ height: '100%' }}>
      <div className="section-eyebrow" style={{ marginBottom: 20 }}>Ventas por hora</div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data.map((d) => ({ ...d, ventas: parseFloat(d.ventas) }))} barCategoryGap="35%">
          <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.04)" />
          <XAxis
            dataKey="hora"
            tick={{ fill: '#666', fontSize: 10, fontFamily: 'BigNoodle, sans-serif', letterSpacing: 1 }}
            tickFormatter={(h) => `${h}h`}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#666', fontSize: 10, fontFamily: 'BigNoodle, sans-serif' }}
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            axisLine={false}
            tickLine={false}
            width={42}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="ventas" fill="var(--red)" maxBarSize={32} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function TopProductos({ data }) {
  if (!data?.length) return null;
  return (
    <div className="card card-flat">
      <div className="section-eyebrow" style={{ marginBottom: 16 }}>Top productos</div>
      <table className="table">
        <thead>
          <tr>
            <th>#</th>
            <th>Producto</th>
            <th>Uds</th>
            <th>Ventas</th>
          </tr>
        </thead>
        <tbody>
          {data.map((p, i) => (
            <tr key={i}>
              <td style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{i + 1}</td>
              <td style={{ letterSpacing: '1px' }}>{p.nombre}</td>
              <td style={{ color: 'var(--gold)', letterSpacing: '1px' }}>{p.unidades_vendidas}</td>
              <td style={{ color: 'var(--green)', letterSpacing: '1px' }}>{fmt(parseFloat(p.ingreso_total))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function PedidosCocina({ pedidos }) {
  if (!pedidos?.length) return (
    <div className="card card-flat">
      <div className="section-eyebrow" style={{ marginBottom: 8 }}>En cocina ahora</div>
      <div className="empty-state" style={{ padding: 40 }}>
        <span className="text-label text-muted">Sin pedidos activos</span>
      </div>
    </div>
  );
  return (
    <div className="card card-flat">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div className="section-eyebrow" style={{ margin: 0 }}>En cocina ahora</div>
        <span className="badge badge-red">{pedidos.length}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0, maxHeight: 240, overflowY: 'auto' }}>
        {pedidos.map((p) => {
          const caliente = p.minutos_transcurridos > 15;
          return (
            <div key={p.id} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '9px 0',
              borderBottom: '1px solid rgba(255,255,255,0.04)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', letterSpacing: '1px', minWidth: 28 }}>
                  #{p.id}
                </span>
                {p.tipo === 'mesa'
                  ? <span className="badge badge-outline-gold">MESA {p.mesa_numero}</span>
                  : <span className="badge badge-gold">{p.tipo?.toUpperCase()}</span>
                }
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {caliente && <span className="status-dot status-dot-red" />}
                <span style={{
                  color: caliente ? 'var(--red)' : 'var(--text-muted)',
                  fontSize: '0.75rem', letterSpacing: '1px',
                  fontFamily: 'var(--font-ui)',
                }}>
                  {p.minutos_transcurridos} min
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey:        ['dashboard'],
    queryFn:         () => api.get('/dashboard').then((r) => r.data),
    refetchInterval: 30_000,
  });

  if (isLoading) return <div className="loading-overlay"><div className="spinner" /></div>;

  if (error) return (
    <div className="empty-state">
      <span className="empty-state-icon">⚠</span>
      <span className="text-label text-muted">Error cargando dashboard</span>
    </div>
  );

  const { kpis, margen, turno, mesas, pedidos_en_cocina, top_productos, ventas_por_hora } = data;

  return (
    <div className="fade-up">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">Panel general</div>
          <h1 className="section-title">Dashboard</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {turno?.estado === 'abierto' && <span className="status-dot status-dot-green" />}
          <span className={`badge ${turno?.estado === 'abierto' ? 'badge-green' : 'badge-grey'}`}>
            {turno ? turno.estado.toUpperCase() : 'SIN TURNO'}
          </span>
        </div>
      </div>

      {/* Live status ticker */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 0,
        marginBottom: 'var(--sp-lg)',
        background: 'var(--smoke)',
        border: '1px solid rgba(255,255,255,0.06)',
        borderLeft: '3px solid var(--red)',
        padding: '10px 18px',
        overflowX: 'auto',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexShrink: 0 }}>
          <span className={`status-dot ${turno?.estado === 'abierto' ? 'status-dot-green' : 'status-dot-grey'}`} />
          <span style={{ fontSize: '1rem', letterSpacing: '2px', color: turno?.estado === 'abierto' ? 'var(--green)' : 'var(--text-muted)' }}>
            TURNO {turno ? turno.estado.toUpperCase() : 'CERRADO'}
          </span>
        </div>
        <span style={{ margin: '0 16px', color: 'rgba(255,255,255,0.1)', userSelect: 'none' }}>|</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexShrink: 0 }}>
          {(pedidos_en_cocina?.length > 0) && <span className="status-dot status-dot-red" />}
          <span style={{ fontSize: '1rem', letterSpacing: '2px', color: pedidos_en_cocina?.length > 0 ? 'var(--red)' : 'var(--text-muted)' }}>
            {pedidos_en_cocina?.length || 0} EN COCINA
          </span>
        </div>
        <span style={{ margin: '0 16px', color: 'rgba(255,255,255,0.1)', userSelect: 'none' }}>|</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexShrink: 0 }}>
          <span style={{ fontSize: '1rem', letterSpacing: '2px', color: 'var(--text-muted)' }}>
            {mesas?.ocupada || 0} MESAS OCUPADAS
          </span>
        </div>
        <span style={{ margin: '0 16px', color: 'rgba(255,255,255,0.1)', userSelect: 'none' }}>|</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexShrink: 0 }}>
          <span style={{ fontSize: '1rem', letterSpacing: '2px', color: 'var(--text-muted)' }}>
            {kpis?.total_pedidos || 0} PEDIDOS HOY
          </span>
        </div>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: '0.875rem', letterSpacing: '2px', color: 'rgba(255,255,255,0.3)', flexShrink: 0 }}>
          AUTO-REFRESH 30s
        </span>
      </div>

      <div className="grid-4" style={{ marginBottom: 'var(--sp-lg)' }}>
        <KpiCard label="Ventas del día"  value={kpis?.ventas_brutas}      type="currency" accent="gold"  icon={DollarSign} />
        <KpiCard label="Pedidos hoy"     value={kpis?.total_pedidos}       icon={ShoppingCart} sublabel={`${kpis?.pedidos_anulados ?? 0} anulados`} />
        <KpiCard label="Ticket promedio" value={kpis?.ticket_promedio}     type="currency" icon={Receipt} />
        <KpiCard label="Margen bruto"    value={margen?.margen_porcentaje} type="percent"  accent="green" icon={TrendingUp} sublabel={fmt(margen?.utilidad_bruta) + ' utilidad'} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--sp-md)', marginBottom: 'var(--sp-md)' }}>
        <VentasChart data={ventas_por_hora} />
        <EstadoMesas mesas={mesas} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-md)' }}>
        <TopProductos data={top_productos} />
        <PedidosCocina pedidos={pedidos_en_cocina} />
      </div>
    </div>
  );
}
