import { useState } from 'react';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, Pencil, Plus, Clock } from 'lucide-react';
import api from '../../lib/api';

const fmt = (n) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n ?? 0);

const CARGOS = ['administrador', 'cajero', 'mesero', 'cocinero', 'domiciliario', 'aseador'];
const EMPTY  = { nombre: '', cedula: '', cargo: '', salario: '', horaEntrada: '', horaSalida: '' };

const CARGO_COLOR = {
  administrador: 'var(--red)',
  cajero:        'var(--gold)',
  mesero:        '#5B9CF6',
  cocinero:      'var(--orange)',
  domiciliario:  'var(--green)',
  aseador:       'var(--grey)',
};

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

export default function EmpleadosPage() {
  const qc = useQueryClient();
  const [modal,  setModal]  = useState(null);
  useEscapeKey(() => setModal(null));
  const [form,   setForm]   = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [msg,    setMsg]    = useState({ tipo: '', texto: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['empleados'],
    queryFn:  () => api.get('/empleados').then((r) => r.data),
  });

  const empleados = data?.empleados || [];
  const flash = (tipo, texto) => { setMsg({ tipo, texto }); setTimeout(() => setMsg({ tipo: '', texto: '' }), 3000); };

  const { mutate: crear,      isPending: creando      } = useMutation({
    mutationFn: (d) => api.post('/empleados', d).then((r) => r.data),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['empleados'] }); setModal(null); setForm(EMPTY); flash('ok', 'Empleado creado'); },
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });
  const { mutate: actualizar, isPending: actualizando } = useMutation({
    mutationFn: ({ id, ...d }) => api.put(`/empleados/${id}`, d).then((r) => r.data),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['empleados'] }); setModal(null); setEditId(null); flash('ok', 'Empleado actualizado'); },
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });
  const { mutate: toggle } = useMutation({
    mutationFn: (id) => api.patch(`/empleados/${id}/toggle`).then((r) => r.data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['empleados'] }),
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });

  const abrirEditar = (e) => {
    setForm({ nombre: e.nombre, cedula: e.cedula || '', cargo: e.cargo || '', salario: e.salario || '', horaEntrada: e.hora_entrada || '', horaSalida: e.hora_salida || '' });
    setEditId(e.id);
    setModal('editar');
  };

  const guardar = () => {
    const payload = { nombre: form.nombre, cedula: form.cedula || undefined, cargo: form.cargo || undefined, salario: form.salario ? Number(form.salario) : undefined, horaEntrada: form.horaEntrada || undefined, horaSalida: form.horaSalida || undefined };
    if (modal === 'editar') actualizar({ id: editId, ...payload });
    else crear(payload);
  };

  const f = (key) => ({ className: 'input', value: form[key] ?? '', onChange: (e) => setForm((p) => ({ ...p, [key]: e.target.value })) });

  if (isLoading) return <div className="loading-overlay"><div className="spinner" /></div>;

  const activos   = empleados.filter((e) => e.activo);
  const inactivos = empleados.filter((e) => !e.activo);

  return (
    <div className="fade-up">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">Recurso humano</div>
          <h1 className="section-title">Empleados</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span className="badge badge-green" style={{ gap: 5 }}>
            <span className="status-dot status-dot-green" style={{ width: 5, height: 5 }} />
            {activos.length} ACTIVOS
          </span>
          {inactivos.length > 0 && <span className="badge badge-grey">{inactivos.length} INACT.</span>}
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
              <th>Empleado</th>
              <th>Cédula</th>
              <th>Cargo</th>
              <th>Horario</th>
              <th>Salario</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {empleados.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 48 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                    <Users size={28} style={{ opacity: 0.2 }} />
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', letterSpacing: '2px' }}>SIN EMPLEADOS REGISTRADOS</span>
                  </div>
                </td>
              </tr>
            ) : empleados.map((e) => (
              <tr key={e.id} style={{ opacity: e.activo ? 1 : 0.4 }}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 30, height: 30, flexShrink: 0,
                      background: e.cargo ? `${CARGO_COLOR[e.cargo]}22` : 'var(--ash)',
                      border: `1px solid ${e.cargo ? `${CARGO_COLOR[e.cargo]}44` : 'transparent'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.875rem', color: e.cargo ? CARGO_COLOR[e.cargo] : 'var(--text-muted)',
                    }}>
                      {e.nombre?.[0]?.toUpperCase() || '?'}
                    </div>
                    <span style={{ letterSpacing: '1px' }}>{e.nombre}</span>
                  </div>
                </td>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{e.cedula || '—'}</td>
                <td>
                  <span className="badge badge-grey" style={{ color: e.cargo ? CARGO_COLOR[e.cargo] : undefined }}>
                    {e.cargo?.toUpperCase() || '—'}
                  </span>
                </td>
                <td>
                  {e.hora_entrada
                    ? <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--gold)', fontSize: '0.8rem' }}>
                        <Clock size={11} />{e.hora_entrada} – {e.hora_salida || '?'}
                      </div>
                    : <span style={{ opacity: 0.3 }}>—</span>
                  }
                </td>
                <td style={{ color: 'var(--gold)' }}>{e.salario ? fmt(e.salario) : <span style={{ opacity: 0.3 }}>—</span>}</td>
                <td>
                  <span className={`badge ${e.activo ? 'badge-green' : 'badge-grey'}`} style={{ gap: 5 }}>
                    <span className={`status-dot ${e.activo ? 'status-dot-green' : ''}`} style={{ width: 6, height: 6, background: e.activo ? undefined : '#555' }} />
                    {e.activo ? 'ACTIVO' : 'INACTIVO'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => abrirEditar(e)} style={{ gap: 4 }}>
                      <Pencil size={13} /> EDITAR
                    </button>
                    <button className={`btn btn-sm ${e.activo ? 'btn-danger' : 'btn-success'}`} onClick={() => toggle(e.id)}>
                      {e.activo ? 'DESACTIVAR' : 'ACTIVAR'}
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
                <Users size={15} style={{ color: 'var(--red)' }} />
                <span className="text-title">{modal === 'nuevo' ? 'Nuevo empleado' : 'Editar empleado'}</span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => { setModal(null); setEditId(null); }}>✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field"><label className="field-label">Nombre</label><input {...f('nombre')} placeholder="NOMBRE COMPLETO" /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div className="field"><label className="field-label">Cédula</label><input {...f('cedula')} placeholder="CÉDULA" /></div>
                <div className="field">
                  <label className="field-label">Cargo</label>
                  <select {...f('cargo')} className="input">
                    <option value="">SELECCIONAR...</option>
                    {CARGOS.map((c) => <option key={c} value={c}>{c.toUpperCase()}</option>)}
                  </select>
                </div>
              </div>
              <div className="field"><label className="field-label">Salario ($)</label><input {...f('salario')} placeholder="SALARIO" type="number" min="0" /></div>
              <div className="field">
                <label className="field-label">Horario (opcional)</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <input {...f('horaEntrada')} placeholder="ENTRADA" type="time" />
                  <input {...f('horaSalida')}  placeholder="SALIDA"  type="time" />
                </div>
              </div>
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
