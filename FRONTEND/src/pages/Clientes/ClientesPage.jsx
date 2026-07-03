import { useState } from 'react';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, Search, Phone, MapPin, Plus, Pencil } from 'lucide-react';
import api from '../../lib/api';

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

export default function ClientesPage() {
  const qc = useQueryClient();
  const [busqueda, setBusqueda] = useState('');
  const [modal,    setModal]    = useState(null);
  useEscapeKey(() => setModal(null));
  const [form,     setForm]     = useState({ nombre: '', telefono: '', direccion: '' });
  const [editId,   setEditId]   = useState(null);
  const [msg,      setMsg]      = useState({ tipo: '', texto: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['clientes', busqueda],
    queryFn:  () => api.get(`/clientes${busqueda ? `?q=${encodeURIComponent(busqueda)}` : ''}`).then((r) => r.data),
  });

  const clientes = data?.clientes || [];

  const flash = (tipo, texto) => { setMsg({ tipo, texto }); setTimeout(() => setMsg({ tipo: '', texto: '' }), 3000); };

  const { mutate: crear,     isPending: creando      } = useMutation({
    mutationFn: (d) => api.post('/clientes', d).then((r) => r.data),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['clientes'] }); setModal(null); setForm({ nombre: '', telefono: '', direccion: '' }); flash('ok', 'Cliente creado'); },
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });
  const { mutate: actualizar, isPending: actualizando } = useMutation({
    mutationFn: ({ id, ...d }) => api.put(`/clientes/${id}`, d).then((r) => r.data),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['clientes'] }); setModal(null); setEditId(null); flash('ok', 'Cliente actualizado'); },
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });

  const abrirEditar = (c) => {
    setForm({ nombre: c.nombre, telefono: c.telefono || '', direccion: c.direccion || '' });
    setEditId(c.id);
    setModal('editar');
  };

  const guardar = () => {
    const payload = { nombre: form.nombre, telefono: form.telefono || undefined, direccion: form.direccion || undefined };
    if (modal === 'editar') actualizar({ id: editId, ...payload });
    else crear(payload);
  };

  const f = (key) => ({ className: 'input', value: form[key] ?? '', onChange: (e) => setForm((p) => ({ ...p, [key]: e.target.value })) });

  if (isLoading) return <div className="loading-overlay"><div className="spinner" /></div>;

  return (
    <div className="fade-up">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">Base de clientes</div>
          <h1 className="section-title">Clientes</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span className="badge badge-grey">
            <Users size={10} style={{ marginRight: 4 }} />
            {clientes.length}
          </span>
          <button className="btn btn-primary btn-sm" onClick={() => { setForm({ nombre: '', telefono: '', direccion: '' }); setModal('nuevo'); }} style={{ gap: 6 }}>
            <Plus size={13} /> NUEVO CLIENTE
          </button>
        </div>
      </div>

      <Flash msg={msg} />

      {/* Búsqueda */}
      <div style={{ position: 'relative', maxWidth: 380, marginBottom: 'var(--sp-md)' }}>
        <Search size={14} style={{
          position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
          color: 'var(--grey)', pointerEvents: 'none',
        }} />
        <input
          className="input"
          style={{ paddingLeft: 36 }}
          placeholder="BUSCAR POR NOMBRE O TELÉFONO..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Teléfono</th>
              <th>Dirección</th>
              <th>Primer pedido</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {clientes.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: 48 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                    <Users size={28} style={{ opacity: 0.2 }} />
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', letterSpacing: '2px' }}>
                      {busqueda ? 'SIN RESULTADOS' : 'SIN CLIENTES REGISTRADOS'}
                    </span>
                  </div>
                </td>
              </tr>
            ) : clientes.map((c) => (
              <tr key={c.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 30, height: 30, flexShrink: 0,
                      background: 'var(--ash)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.875rem', color: 'var(--text-muted)',
                    }}>
                      {c.nombre?.[0]?.toUpperCase() || '?'}
                    </div>
                    <span style={{ letterSpacing: '1px' }}>{c.nombre}</span>
                  </div>
                </td>
                <td>
                  {c.telefono
                    ? <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-muted)' }}>
                        <Phone size={11} />{c.telefono}
                      </div>
                    : <span style={{ opacity: 0.3 }}>—</span>
                  }
                </td>
                <td>
                  {c.direccion
                    ? <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        <MapPin size={11} />{c.direccion}
                      </div>
                    : <span style={{ opacity: 0.3 }}>—</span>
                  }
                </td>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                  {c.primer_pedido ? c.primer_pedido.split('T')[0] : '—'}
                </td>
                <td>
                  <button className="btn btn-ghost btn-sm" onClick={() => abrirEditar(c)} style={{ gap: 4 }}>
                    <Pencil size={13} /> EDITAR
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => { setModal(null); setEditId(null); }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="text-title">{modal === 'nuevo' ? 'Nuevo cliente' : 'Editar cliente'}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => { setModal(null); setEditId(null); }}>✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field"><label className="field-label">Nombre</label><input {...f('nombre')} placeholder="NOMBRE COMPLETO" /></div>
              <div className="field"><label className="field-label">Teléfono</label><input {...f('telefono')} placeholder="TELÉFONO" /></div>
              <div className="field"><label className="field-label">Dirección (opcional)</label><input {...f('direccion')} placeholder="DIRECCIÓN" /></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost btn-sm" onClick={() => { setModal(null); setEditId(null); }}>CANCELAR</button>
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
