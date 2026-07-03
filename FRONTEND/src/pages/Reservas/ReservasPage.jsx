import { useState } from 'react';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Clock, Users, CheckCheck, X, Plus } from 'lucide-react';
import api from '../../lib/api';

const ESTADO_BADGE = {
  pendiente:  <span className="badge badge-gold"  style={{ gap: 5 }}><span className="status-dot status-dot-gold"  style={{ width: 5, height: 5 }} />PENDIENTE</span>,
  confirmada: <span className="badge badge-green" style={{ gap: 5 }}><span className="status-dot status-dot-green" style={{ width: 5, height: 5 }} />CONFIRMADA</span>,
  cancelada:  <span className="badge badge-red"   style={{ gap: 5 }}>CANCELADA</span>,
  cumplida:   <span className="badge badge-grey"  style={{ gap: 5 }}>CUMPLIDA</span>,
};

const today = () => new Date().toISOString().split('T')[0];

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

function ReservaTabla({ reservas, onEstado }) {
  if (!reservas.length) return (
    <div style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)', fontSize: '0.75rem', letterSpacing: '2px' }}>
      SIN RESERVAS
    </div>
  );
  return (
    <table className="table">
      <thead>
        <tr>
          <th>Cliente</th>
          <th>Teléfono</th>
          <th>Fecha</th>
          <th>Hora</th>
          <th>Personas</th>
          <th>Estado</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        {reservas.map((r) => (
          <tr key={r.id}>
            <td style={{ letterSpacing: '1px' }}>{r.cliente_nombre}</td>
            <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{r.telefono || '—'}</td>
            <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{r.fecha}</td>
            <td>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--gold)', letterSpacing: '2px' }}>
                <Clock size={11} />{r.hora}
              </div>
            </td>
            <td>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--text-muted)' }}>
                <Users size={11} />{r.personas}
              </div>
            </td>
            <td>{ESTADO_BADGE[r.estado]}</td>
            <td>
              <div style={{ display: 'flex', gap: 5 }}>
                {r.estado === 'pendiente' && (
                  <button className="btn btn-primary btn-sm" style={{ gap: 4 }} onClick={() => onEstado({ id: r.id, estado: 'confirmada' })}>
                    <CheckCheck size={11} /> CONFIRMAR
                  </button>
                )}
                {r.estado === 'confirmada' && (
                  <button className="btn btn-ghost btn-sm" style={{ gap: 4 }} onClick={() => onEstado({ id: r.id, estado: 'cumplida' })}>
                    <CheckCheck size={11} /> CUMPLIDA
                  </button>
                )}
                {r.estado !== 'cancelada' && r.estado !== 'cumplida' && (
                  <button className="btn btn-danger btn-sm" style={{ gap: 4 }} onClick={() => onEstado({ id: r.id, estado: 'cancelada' })}>
                    <X size={11} /> CANCELAR
                  </button>
                )}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function ReservasPage() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(null);
  useEscapeKey(() => setModal(null));
  const [form,  setForm]  = useState({ clienteNombre: '', telefono: '', fecha: today(), hora: '12:00', personas: '2', origen: 'local', notas: '' });
  const [msg,   setMsg]   = useState({ tipo: '', texto: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['reservas'],
    queryFn:  () => api.get('/reservas').then((r) => r.data),
  });

  const reservas = data?.reservas || [];
  const flash = (tipo, texto) => { setMsg({ tipo, texto }); setTimeout(() => setMsg({ tipo: '', texto: '' }), 3000); };

  const { mutate: crear, isPending: creando } = useMutation({
    mutationFn: (d) => api.post('/reservas', d).then((r) => r.data),
    onSuccess:  () => {
      qc.invalidateQueries({ queryKey: ['reservas'] });
      setModal(null);
      setForm({ clienteNombre: '', telefono: '', fecha: today(), hora: '12:00', personas: '2', origen: 'local', notas: '' });
      flash('ok', 'Reserva creada');
    },
    onError: (e) => flash('error', e.response?.data?.error || 'Error'),
  });

  const { mutate: cambiarEstado } = useMutation({
    mutationFn: ({ id, estado }) => api.patch(`/reservas/${id}/estado`, { estado }).then((r) => r.data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['reservas'] }),
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });

  const f = (key) => ({ className: 'input', value: form[key] ?? '', onChange: (e) => setForm((p) => ({ ...p, [key]: e.target.value })) });

  if (isLoading) return <div className="loading-overlay"><div className="spinner" /></div>;

  const hoy     = reservas.filter((r) => r.fecha === today() && r.estado !== 'cancelada');
  const futuras = reservas.filter((r) => r.fecha > today() && !['cancelada', 'cumplida'].includes(r.estado)).length;

  return (
    <div className="fade-up">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">Agenda del restaurante</div>
          <h1 className="section-title">Reservas</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {hoy.length > 0 && (
            <span className="badge badge-gold" style={{ gap: 5 }}>
              <Calendar size={10} /> {hoy.length} HOY
            </span>
          )}
          {futuras > 0 && (
            <span className="badge badge-grey">{futuras} próximas</span>
          )}
          <button className="btn btn-primary btn-sm" onClick={() => setModal('nueva')} style={{ gap: 6 }}>
            <Plus size={13} /> NUEVA RESERVA
          </button>
        </div>
      </div>

      <Flash msg={msg} />

      {hoy.length > 0 && (
        <div style={{ marginBottom: 'var(--sp-lg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span className="status-dot status-dot-green" />
            <span className="section-eyebrow" style={{ margin: 0 }}>HOY</span>
          </div>
          <div className="card" style={{ padding: 0, overflow: 'hidden', borderTopColor: 'var(--green)' }}>
            <ReservaTabla reservas={hoy} onEstado={cambiarEstado} />
          </div>
        </div>
      )}

      <div style={{ marginBottom: 12 }}>
        <span className="section-eyebrow">Todas las reservas</span>
      </div>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <ReservaTabla reservas={reservas} onEstado={cambiarEstado} />
      </div>

      {modal === 'nueva' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Calendar size={15} style={{ color: 'var(--red)' }} />
                <span className="text-title">Nueva reserva</span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input {...f('clienteNombre')} placeholder="NOMBRE DEL CLIENTE" />
              <input {...f('telefono')} placeholder="TELÉFONO" />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div className="field">
                  <label className="field-label">Fecha</label>
                  <input {...f('fecha')} type="date" min={today()} />
                </div>
                <div className="field">
                  <label className="field-label">Hora</label>
                  <input {...f('hora')} type="time" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input {...f('personas')} placeholder="N° PERSONAS" type="number" min="1" />
                <select {...f('origen')} className="input">
                  <option value="local">LOCAL</option>
                  <option value="telefono">TELÉFONO</option>
                  <option value="whatsapp">WHATSAPP</option>
                  <option value="web">WEB</option>
                </select>
              </div>
              <textarea {...f('notas')} placeholder="NOTAS (opcional)" className="input" rows={3} style={{ resize: 'vertical' }} />
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}>CANCELAR</button>
              <button className="btn btn-primary btn-sm" disabled={creando} onClick={() => crear({
                clienteNombre: form.clienteNombre, telefono: form.telefono,
                fecha: form.fecha, hora: form.hora,
                personas: Number(form.personas), origen: form.origen,
                notas: form.notas || undefined,
              })}>
                {creando ? 'GUARDANDO...' : 'GUARDAR'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
