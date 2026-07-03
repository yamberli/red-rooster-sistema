import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer, ReferenceLine } from 'recharts';
import { TrendingUp, AlertTriangle, Tag } from 'lucide-react';
import api from '../../lib/api';

const fmt    = (n) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n ?? 0);
const fmtPct = (n) => `${Number(n ?? 0).toFixed(1)}%`;

function fcColor(fc) {
  if (!fc && fc !== 0) return 'var(--text-muted)';
  if (fc <= 25) return 'var(--green)';
  if (fc <= 35) return 'var(--gold)';
  return 'var(--red)';
}

function margenColor(m) {
  if (!m && m !== 0) return 'var(--text-muted)';
  if (m >= 60) return 'var(--green)';
  if (m >= 40) return 'var(--gold)';
  return 'var(--red)';
}

export default function MargenesPage() {
  const [catFiltro,  setCatFiltro]  = useState('');
  const [soloRiesgo, setSoloRiesgo] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['margenes'],
    queryFn:  () => api.get('/productos/margenes').then((r) => r.data),
  });

  const margenes = data?.margenes || [];

  const categorias = useMemo(() => [...new Set(margenes.map((m) => m.categoria).filter(Boolean))], [margenes]);

  const filtrados = useMemo(() => {
    let list = catFiltro  ? margenes.filter((m) => m.categoria === catFiltro) : margenes;
    if (soloRiesgo) list = list.filter((m) => (m.food_cost_porcentaje ?? 0) > 35 || (m.margen_porcentaje ?? 100) < 40);
    return [...list].sort((a, b) => (b.margen_porcentaje ?? 0) - (a.margen_porcentaje ?? 0));
  }, [margenes, catFiltro, soloRiesgo]);

  const resumen = useMemo(() => {
    const conCosto = margenes.filter((m) => m.costo_total > 0);
    const conFC    = margenes.filter((m) => m.food_cost_porcentaje != null);
    return {
      margen_promedio: conCosto.length ? conCosto.reduce((a, m) => a + Number(m.margen_porcentaje ?? 0), 0) / conCosto.length : null,
      fc_promedio:     conFC.length    ? conFC.reduce((a, m) => a + Number(m.food_cost_porcentaje ?? 0), 0) / conFC.length : null,
      con_costo:       conCosto.length,
      riesgo:          margenes.filter((m) => Number(m.food_cost_porcentaje ?? 0) > 35).length,
    };
  }, [margenes]);

  const chartData = useMemo(() =>
    filtrados.slice(0, 12).map((m) => ({
      ...m,
      margen_porcentaje:    parseFloat(m.margen_porcentaje  ?? 0),
      food_cost_porcentaje: parseFloat(m.food_cost_porcentaje ?? 0),
      _label: m.nombre.length > 14 ? m.nombre.slice(0, 13) + '…' : m.nombre,
    })),
  [filtrados]);

  if (isLoading) return <div className="loading-overlay"><div className="spinner" /></div>;

  return (
    <div className="fade-up">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">Análisis financiero</div>
          <h1 className="section-title">Márgenes</h1>
        </div>
        <button
          className={`btn btn-sm ${soloRiesgo ? 'btn-danger' : 'btn-ghost'}`}
          onClick={() => setSoloRiesgo((v) => !v)}
          style={{ gap: 5 }}
        >
          <AlertTriangle size={12} />
          {soloRiesgo ? 'VER TODOS' : 'EN RIESGO'}
        </button>
      </div>

      {/* KPIs */}
      <div className="grid-4" style={{ marginBottom: 'var(--sp-lg)' }}>
        <div className="card-kpi">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
            <span style={{ fontSize: '0.875rem', letterSpacing: '2px', color: 'var(--text-muted)' }}>MARGEN PROM.</span>
            <div className="kpi-icon-box" style={{ background: 'rgba(46,204,113,0.1)' }}>
              <TrendingUp size={13} style={{ color: 'var(--green)' }} strokeWidth={2} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: margenColor(resumen.margen_promedio) }}>{fmtPct(resumen.margen_promedio)}</div>
        </div>

        <div className="card-kpi">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
            <span style={{ fontSize: '0.875rem', letterSpacing: '2px', color: 'var(--text-muted)' }}>FOOD COST PROM.</span>
            <div className="kpi-icon-box" style={{ background: `${fcColor(resumen.fc_promedio)}22` }}>
              <Tag size={13} style={{ color: fcColor(resumen.fc_promedio) }} strokeWidth={2} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: fcColor(resumen.fc_promedio) }}>{fmtPct(resumen.fc_promedio)}</div>
        </div>

        <div className="card-kpi">
          <div style={{ marginBottom: 14 }}>
            <span style={{ fontSize: '0.875rem', letterSpacing: '2px', color: 'var(--text-muted)' }}>CON COSTO</span>
          </div>
          <div className="kpi-value">{resumen.con_costo}<span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}> / {margenes.length}</span></div>
        </div>

        <div className="card-kpi" style={resumen.riesgo > 0 ? { borderTopColor: 'var(--red)' } : {}}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
            <span style={{ fontSize: '0.875rem', letterSpacing: '2px', color: 'var(--text-muted)' }}>EN RIESGO FC&gt;35%</span>
            {resumen.riesgo > 0 && (
              <div className="kpi-icon-box" style={{ background: 'rgba(204,18,18,0.1)' }}>
                <AlertTriangle size={13} style={{ color: 'var(--red)' }} strokeWidth={2} />
              </div>
            )}
          </div>
          <div className="kpi-value" style={{ color: resumen.riesgo > 0 ? 'var(--red)' : 'var(--green)' }}>{resumen.riesgo}</div>
        </div>
      </div>

      {/* CHART */}
      {chartData.length > 0 && (
        <div className="card" style={{ marginBottom: 'var(--sp-lg)' }}>
          <div className="section-eyebrow" style={{ marginBottom: 'var(--sp-md)' }}>Margen por producto</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ bottom: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="_label" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} angle={-35} textAnchor="end" interval={0} height={60} />
              <YAxis tickFormatter={(v) => `${v}%`} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} domain={[0, 100]} />
              <ReferenceLine y={40} stroke="var(--gold)" strokeDasharray="4 4" />
              <Tooltip
                contentStyle={{ background: 'var(--smoke)', border: '1px solid var(--ash)', color: 'var(--white)', borderRadius: 0 }}
                formatter={(v) => [fmtPct(v), 'Margen']}
              />
              <Bar dataKey="margen_porcentaje" radius={[0, 0, 0, 0]}>
                {chartData.map((m, i) => <Cell key={i} fill={margenColor(m.margen_porcentaje)} fillOpacity={0.85} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* FILTROS */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 'var(--sp-md)', flexWrap: 'wrap' }}>
        {[{ id: '', label: 'TODOS' }, ...categorias.map((c) => ({ id: c, label: c.toUpperCase() }))].map((c) => (
          <button
            key={c.id}
            className={`btn btn-sm ${catFiltro === c.id ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setCatFiltro(c.id)}
            style={{ gap: 5 }}
          >
            {c.id && <Tag size={10} />}
            {c.label}
          </button>
        ))}
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Costo total</th>
              <th>Utilidad</th>
              <th>Margen %</th>
              <th>Food Cost %</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', letterSpacing: '2px', fontSize: '0.75rem' }}>SIN PRODUCTOS</td></tr>
            ) : filtrados.map((m) => (
              <tr key={m.id}>
                <td style={{ letterSpacing: '1px' }}>
                  {m.nombre}
                  {m.es_promo ? <span className="badge badge-red" style={{ marginLeft: 8 }}>PROMO</span> : null}
                </td>
                <td><span className="badge badge-grey">{m.categoria?.toUpperCase()}</span></td>
                <td style={{ color: 'var(--gold)' }}>{fmt(m.precio)}</td>
                <td style={{ color: 'var(--text-muted)' }}>{m.costo_total ? fmt(m.costo_total) : <span style={{ opacity: 0.3 }}>—</span>}</td>
                <td style={{ color: (m.margen_absoluto ?? 0) >= 0 ? 'var(--green)' : 'var(--red)' }}>
                  {m.costo_total ? fmt(m.margen_absoluto) : <span style={{ opacity: 0.3 }}>—</span>}
                </td>
                <td>
                  <span style={{ color: margenColor(m.margen_porcentaje), letterSpacing: '1px', fontFamily: 'var(--font-ui)' }}>
                    {m.margen_porcentaje != null ? fmtPct(m.margen_porcentaje) : '—'}
                  </span>
                </td>
                <td>
                  <span style={{ color: fcColor(m.food_cost_porcentaje), letterSpacing: '1px', fontFamily: 'var(--font-ui)' }}>
                    {m.food_cost_porcentaje != null ? fmtPct(m.food_cost_porcentaje) : '—'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: 'var(--sp-md)', display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: '0.875rem', letterSpacing: '2px', color: 'var(--text-muted)' }}>FOOD COST</span>
        <span style={{ fontSize: '0.875rem', color: 'var(--green)', display: 'flex', alignItems: 'center', gap: 5 }}><span className="status-dot status-dot-green" style={{ width: 6, height: 6 }} /> ÓPTIMO (&lt;25%)</span>
        <span style={{ fontSize: '0.875rem', color: 'var(--gold)',  display: 'flex', alignItems: 'center', gap: 5 }}><span className="status-dot status-dot-gold"  style={{ width: 6, height: 6 }} /> ACEPTABLE (25–35%)</span>
        <span style={{ fontSize: '0.875rem', color: 'var(--red)',   display: 'flex', alignItems: 'center', gap: 5 }}><span className="status-dot status-dot-red"   style={{ width: 6, height: 6 }} /> RIESGO (&gt;35%)</span>
      </div>
    </div>
  );
}
