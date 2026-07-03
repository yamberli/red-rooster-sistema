import { useState } from 'react';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Package, Plus, Pencil, Tag } from 'lucide-react';
import api from '../../lib/api';

const fmt = (n) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n ?? 0);

const EMPTY = { nombre: '', descripcion: '', precio: '', costo: '', categoria_id: '', esPromo: false };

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

export default function ProductosPage() {
  const qc = useQueryClient();
  const [catFiltro, setCatFiltro] = useState('');
  const [modal,     setModal]     = useState(null);
  useEscapeKey(() => setModal(null));
  const [form,      setForm]      = useState(EMPTY);
  const [editId,    setEditId]    = useState(null);
  const [msg,       setMsg]       = useState({ tipo: '', texto: '' });

  const { data: catData } = useQuery({
    queryKey: ['categorias'],
    queryFn:  () => api.get('/productos/categorias').then((r) => r.data),
  });
  const { data: prodData, isLoading } = useQuery({
    queryKey: ['productos-admin'],
    queryFn:  () => api.get('/productos?incluir_inactivos=1').then((r) => r.data),
  });

  const productos  = prodData?.productos || [];
  const categorias = catData?.categorias || [];
  const filtrados  = catFiltro ? productos.filter((p) => String(p.categoria_id) === catFiltro) : productos;

  const showMsg = (tipo, texto) => { setMsg({ tipo, texto }); setTimeout(() => setMsg({ tipo: '', texto: '' }), 3500); };

  const { mutate: crear,      isPending: creando      } = useMutation({
    mutationFn: (d) => api.post('/productos', d).then((r) => r.data),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['productos-admin'] }); setModal(null); setForm(EMPTY); showMsg('ok', 'Producto creado'); },
    onError:    (e) => showMsg('error', e.response?.data?.error || 'Error'),
  });
  const { mutate: actualizar, isPending: actualizando } = useMutation({
    mutationFn: ({ id, ...d }) => api.put(`/productos/${id}`, d).then((r) => r.data),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['productos-admin'] }); setModal(null); setForm(EMPTY); setEditId(null); showMsg('ok', 'Producto actualizado'); },
    onError:    (e) => showMsg('error', e.response?.data?.error || 'Error'),
  });
  const { mutate: toggle } = useMutation({
    mutationFn: (id) => api.patch(`/productos/${id}/toggle`).then((r) => r.data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['productos-admin'] }),
    onError:    (e) => showMsg('error', e.response?.data?.error || 'Error'),
  });

  const abrirEditar = (p) => {
    setForm({ nombre: p.nombre, descripcion: p.descripcion || '', precio: p.precio, costo: p.costo || '', categoria_id: p.categoria_id, esPromo: !!p.es_promo });
    setEditId(p.id);
    setModal('editar');
  };

  const guardar = () => {
    const payload = {
      nombre:      form.nombre,
      descripcion: form.descripcion || undefined,
      precio:      Number(form.precio),
      costo:       form.costo ? Number(form.costo) : undefined,
      categoriaId: Number(form.categoria_id),
      esPromo:     !!form.esPromo,
    };
    if (modal === 'editar') actualizar({ id: editId, ...payload });
    else crear(payload);
  };

  const f = (key) => ({ className: 'input', value: form[key] ?? '', onChange: (e) => setForm((p) => ({ ...p, [key]: e.target.value })) });

  if (isLoading) return <div className="loading-overlay"><div className="spinner" /></div>;

  const activos   = productos.filter((p) => p.activo).length;
  const inactivos = productos.length - activos;

  return (
    <div className="fade-up">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">Gestión del menú</div>
          <h1 className="section-title">Productos</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span className="badge badge-green">{activos} activos</span>
          {inactivos > 0 && <span className="badge badge-grey">{inactivos} inactivos</span>}
          <button className="btn btn-primary btn-sm" onClick={() => { setForm(EMPTY); setModal('nuevo'); }} style={{ gap: 6 }}>
            <Plus size={13} /> NUEVO
          </button>
        </div>
      </div>

      <Flash msg={msg} />

      {/* Filtros de categoría */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 'var(--sp-md)', flexWrap: 'wrap' }}>
        {[{ id: '', nombre: `TODOS (${productos.length})` }, ...categorias.map((c) => ({ ...c, nombre: `${c.nombre.toUpperCase()} (${productos.filter((p) => p.categoria_id === c.id).length})` }))].map((c) => {
          const active = catFiltro === String(c.id ?? '');
          return (
            <button
              key={c.id ?? 'all'}
              onClick={() => setCatFiltro(String(c.id ?? ''))}
              style={{
                display: 'flex', alignItems: 'center', gap: 5,
                padding: '7px 14px',
                background: active ? 'var(--red)' : 'var(--smoke)',
                border:     active ? '1px solid var(--red)' : '1px solid rgba(255,255,255,0.06)',
                color:      active ? 'var(--white)' : 'var(--grey)',
                fontFamily: 'var(--font-ui)', fontSize: '0.8125rem', letterSpacing: '2px', textTransform: 'uppercase',
                cursor: 'pointer', transition: 'all 0.15s',
                boxShadow: active ? '0 4px 12px rgba(204,18,18,0.25)' : 'none',
              }}
            >
              <Tag size={10} />
              {c.nombre}
            </button>
          );
        })}
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Costo</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)', letterSpacing: '2px', fontSize: '0.75rem' }}>SIN PRODUCTOS</td></tr>
            ) : filtrados.map((p) => (
              <tr key={p.id} style={{ opacity: p.activo ? 1 : 0.4 }}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{
                      width: 6, flexShrink: 0, alignSelf: 'stretch',
                      background: p.activo ? 'var(--red)' : 'var(--ash)',
                    }} />
                    <div>
                      <div style={{ letterSpacing: '1px', fontSize: '1rem' }}>{p.nombre}</div>
                      {p.descripcion && <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: 2 }}>{p.descripcion}</div>}
                      {p.es_promo === 1 && <span className="badge badge-red" style={{ marginTop: 4 }}>PROMO</span>}
                    </div>
                  </div>
                </td>
                <td><span className="badge badge-grey">{p.categoria_nombre?.toUpperCase()}</span></td>
                <td style={{ color: 'var(--gold)', letterSpacing: '1px' }}>{fmt(p.precio)}</td>
                <td style={{ color: 'var(--text-muted)' }}>{p.costo ? fmt(p.costo) : <span style={{ opacity: 0.3 }}>—</span>}</td>
                <td>
                  <span className={`badge ${p.activo ? 'badge-green' : 'badge-grey'}`} style={{ gap: 5 }}>
                    <span className={`status-dot ${p.activo ? 'status-dot-green' : ''}`} style={{ width: 6, height: 6, background: p.activo ? undefined : '#555' }} />
                    {p.activo ? 'ACTIVO' : 'INACTIVO'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => abrirEditar(p)} style={{ gap: 4 }}>
                      <Pencil size={13} /> EDITAR
                    </button>
                    <button
                      className={`btn btn-sm ${p.activo ? 'btn-danger' : 'btn-success'}`}
                      onClick={() => toggle(p.id)}
                    >
                      {p.activo ? 'DESACTIVAR' : 'ACTIVAR'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => { setModal(null); setForm(EMPTY); setEditId(null); }}>
          <div className="modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Package size={16} style={{ color: 'var(--red)' }} />
                <span className="text-title">{modal === 'nuevo' ? 'Nuevo producto' : 'Editar producto'}</span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => { setModal(null); setForm(EMPTY); setEditId(null); }}>✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field">
                <label className="field-label">Nombre</label>
                <input {...f('nombre')} placeholder="NOMBRE DEL PRODUCTO" />
              </div>
              <div className="field">
                <label className="field-label">Descripción (opcional)</label>
                <input {...f('descripcion')} placeholder="Descripción breve" />
              </div>
              <div className="field">
                <label className="field-label">Categoría</label>
                <select className="input" value={form.categoria_id} onChange={(e) => setForm((p) => ({ ...p, categoria_id: e.target.value }))}>
                  <option value="">SELECCIONAR...</option>
                  {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre.toUpperCase()}</option>)}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div className="field">
                  <label className="field-label">Precio ($)</label>
                  <input {...f('precio')} placeholder="0" type="number" min="1" />
                </div>
                <div className="field">
                  <label className="field-label">Costo ($)</label>
                  <input {...f('costo')} placeholder="0" type="number" min="0" />
                </div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '8px 0' }}>
                <input type="checkbox" checked={!!form.esPromo} onChange={(e) => setForm((p) => ({ ...p, esPromo: e.target.checked }))} style={{ width: 16, height: 16, accentColor: 'var(--red)' }} />
                <span style={{ fontSize: '0.75rem', letterSpacing: '1.5px', color: 'var(--text-muted)' }}>ES PROMOCIÓN</span>
              </label>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost btn-sm" onClick={() => { setModal(null); setForm(EMPTY); setEditId(null); }}>CANCELAR</button>
              <button className="btn btn-primary btn-sm" disabled={creando || actualizando} onClick={guardar}>
                {(creando || actualizando) ? 'GUARDANDO...' : 'GUARDAR'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
