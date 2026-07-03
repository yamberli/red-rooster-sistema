import { useState } from 'react';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Truck, Phone, Pencil, Plus } from 'lucide-react';
import api from '../../lib/api';

const EMPTY = { nombre: '', telefono: '', notas: '' };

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

export default function ProveedoresPage() {
  const qc = useQueryClient();
  const [modal,  setModal]  = useState(null);
  useEscapeKey(() => setModal(null));
  const [form,   setForm]   = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [msg,    setMsg]    = useState({ tipo: '', texto: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['proveedores'],
    queryFn:  () => api.get('/proveedores').then((r) => r.data),
  });

  const proveedores = data?.proveedores || [];
  const flash = (tipo, texto) => { setMsg({ tipo, texto }); setTimeout(() => setMsg({ tipo: '', texto: '' }), 3000); };

  const { mutate: crear,      isPending: creando      } = useMutation({
    mutationFn: (d) => api.post('/proveedores', d).then((r) => r.data),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['proveedores'] }); setModal(null); setForm(EMPTY); flash('ok', 'Proveedor creado'); },
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });
  const { mutate: actualizar, isPending: actualizando } = useMutation({
    mutationFn: ({ id, ...d }) => api.put(`/proveedores/${id}`, d).then((r) => r.data),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['proveedores'] }); setModal(null); setEditId(null); flash('ok', 'Proveedor actualizado'); },
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });
  const { mutate: toggle } = useMutation({
    mutationFn: (id) => api.patch(`/proveedores/${id}/toggle`).then((r) => r.data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['proveedores'] }),
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });

  const abrirEditar = (p) => {
    setForm({ nombre: p.nombre, telefono: p.telefono || '', notas: p.notas || '' });
    setEditId(p.id);
    setModal('editar');
  };

  const guardar = () => {
    const payload = { nombre: form.nombre, telefono: form.telefono || undefined, notas: form.notas || undefined };
    if (modal === 'editar') actualizar({ id: editId, ...payload });
    else crear(payload);
  };

  const f = (key) => ({ className: 'input', value: form[key] ?? '', onChange: (e) => setForm((p) => ({ ...p, [key]: e.target.value })) });

  if (isLoading) return <div className="loading-overlay"><div className="spinner" /></div>;

  const activos = proveedores.filter((p) => p.activo).length;

  return (
    <div className="fade-up">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">Gestión de proveedores</div>
          <h1 className="section-title">Proveedores</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span className="badge badge-green" style={{ gap: 5 }}>
            <span className="status-dot status-dot-green" style={{ width: 5, height: 5 }} />
            {activos} ACTIVOS
          </span>
          <button className="btn btn-primary btn-sm" onClick={() => { setForm(EMPTY); setModal('nuevo'); }} style={{ gap: 6 }}>
            <Plus size={13} /> NUEVO
          </button>
        </div>
      </div>

      <Flash msg={msg} />

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Proveedor</th>
              <th>Teléfono</th>
              <th>Notas</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {proveedores.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: 48 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                    <Truck size={28} style={{ opacity: 0.2 }} />
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', letterSpacing: '2px' }}>SIN PROVEEDORES REGISTRADOS</span>
                  </div>
                </td>
              </tr>
            ) : proveedores.map((p) => (
              <tr key={p.id} style={{ opacity: p.activo ? 1 : 0.4 }}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 30, height: 30, flexShrink: 0, background: 'var(--ash)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.875rem', color: 'var(--text-muted)',
                    }}>
                      {p.nombre?.[0]?.toUpperCase() || '?'}
                    </div>
                    <span style={{ letterSpacing: '1px' }}>{p.nombre}</span>
                  </div>
                </td>
                <td>
                  {p.telefono
                    ? <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-muted)' }}>
                        <Phone size={11} />{p.telefono}
                      </div>
                    : <span style={{ opacity: 0.3 }}>—</span>
                  }
                </td>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {p.notas || <span style={{ opacity: 0.3 }}>—</span>}
                </td>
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
                    <button className={`btn btn-sm ${p.activo ? 'btn-danger' : 'btn-success'}`} onClick={() => toggle(p.id)}>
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
        <div className="modal-overlay" onClick={() => { setModal(null); setEditId(null); }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Truck size={15} style={{ color: 'var(--red)' }} />
                <span className="text-title">{modal === 'nuevo' ? 'Nuevo proveedor' : 'Editar proveedor'}</span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => { setModal(null); setEditId(null); }}>✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field"><label className="field-label">Nombre</label><input {...f('nombre')} placeholder="NOMBRE DEL PROVEEDOR" /></div>
              <div className="field"><label className="field-label">Teléfono (opcional)</label><input {...f('telefono')} placeholder="TELÉFONO" /></div>
              <div className="field"><label className="field-label">Notas (opcional)</label><textarea {...f('notas')} placeholder="NOTAS" className="input" rows={3} style={{ resize: 'vertical' }} /></div>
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
