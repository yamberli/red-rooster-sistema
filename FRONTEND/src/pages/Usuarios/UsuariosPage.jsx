import { useState } from 'react';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Shield, KeyRound, Plus, UserRound } from 'lucide-react';
import api from '../../lib/api';
import { useUser } from '../../store/auth.store';

const ROLES = ['admin', 'cajero', 'mesero', 'cocina'];

const ROL_CFG = {
  admin:   { color: 'var(--red)',   badge: 'badge-red'   },
  cajero:  { color: 'var(--gold)',  badge: 'badge-gold'  },
  mesero:  { color: '#5B9CF6',      badge: 'badge-grey'  },
  cocina:  { color: 'var(--orange)', badge: 'badge-grey' },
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

export default function UsuariosPage() {
  const qc          = useQueryClient();
  const currentUser = useUser();
  const [modal,     setModal]     = useState(null);
  useEscapeKey(() => setModal(null));
  const [form,      setForm]      = useState({ nombre: '', usuario: '', password: '', rol: 'cajero' });
  const [passModal, setPassModal] = useState(null);
  const [newPass,   setNewPass]   = useState('');
  const [msg,       setMsg]       = useState({ tipo: '', texto: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['usuarios'],
    queryFn:  () => api.get('/auth/usuarios').then((r) => r.data),
  });

  const usuarios = data?.usuarios || [];
  const flash = (tipo, texto) => { setMsg({ tipo, texto }); setTimeout(() => setMsg({ tipo: '', texto: '' }), 3500); };

  const { mutate: crear, isPending: creando } = useMutation({
    mutationFn: (d) => api.post('/auth/usuarios', d).then((r) => r.data),
    onSuccess:  () => { qc.invalidateQueries({ queryKey: ['usuarios'] }); setModal(null); setForm({ nombre: '', usuario: '', password: '', rol: 'cajero' }); flash('ok', 'Usuario creado'); },
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });
  const { mutate: toggle } = useMutation({
    mutationFn: (id) => api.patch(`/auth/usuarios/${id}/toggle`).then((r) => r.data),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['usuarios'] }),
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });
  const { mutate: cambiarPass, isPending: cambiandoPass } = useMutation({
    mutationFn: ({ id, password }) => api.patch(`/auth/usuarios/${id}/password`, { password }).then((r) => r.data),
    onSuccess:  () => { setPassModal(null); setNewPass(''); flash('ok', 'Contraseña actualizada'); },
    onError:    (e) => flash('error', e.response?.data?.error || 'Error'),
  });

  const f = (key) => ({ className: 'input', value: form[key] ?? '', onChange: (e) => setForm((p) => ({ ...p, [key]: e.target.value })) });

  if (isLoading) return <div className="loading-overlay"><div className="spinner" /></div>;

  const activos = usuarios.filter((u) => u.activo).length;

  return (
    <div className="fade-up">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">Control de acceso</div>
          <h1 className="section-title">Usuarios</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span className="badge badge-green" style={{ gap: 5 }}>
            <span className="status-dot status-dot-green" style={{ width: 5, height: 5 }} />
            {activos} ACTIVOS
          </span>
          <button className="btn btn-primary btn-sm" onClick={() => { setForm({ nombre: '', usuario: '', password: '', rol: 'cajero' }); setModal('nuevo'); }} style={{ gap: 6 }}>
            <Plus size={13} /> NUEVO USUARIO
          </button>
        </div>
      </div>

      <Flash msg={msg} />

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Login</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: 48 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                    <UserRound size={28} style={{ opacity: 0.2 }} />
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', letterSpacing: '2px' }}>SIN USUARIOS</span>
                  </div>
                </td>
              </tr>
            ) : usuarios.map((u) => {
              const cfg = ROL_CFG[u.rol] || { color: 'var(--text-muted)', badge: 'badge-grey' };
              return (
                <tr key={u.id} style={{ opacity: u.activo ? 1 : 0.4 }}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 30, height: 30, flexShrink: 0,
                        background: `${cfg.color}22`,
                        border: `1px solid ${cfg.color}44`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.875rem', color: cfg.color,
                      }}>
                        {u.nombre?.[0]?.toUpperCase() || '?'}
                      </div>
                      <span style={{ letterSpacing: '1px' }}>{u.nombre}</span>
                      {u.id === currentUser?.id && (
                        <span className="badge badge-red" style={{ fontSize: '0.75rem' }}>YO</span>
                      )}
                    </div>
                  </td>
                  <td style={{ color: 'var(--gold)', letterSpacing: '2px', fontSize: '0.8rem' }}>{u.usuario}</td>
                  <td>
                    <span className={`badge ${cfg.badge}`} style={{ color: cfg.color }}>
                      {u.rol?.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${u.activo ? 'badge-green' : 'badge-grey'}`} style={{ gap: 5 }}>
                      <span className={`status-dot ${u.activo ? 'status-dot-green' : ''}`} style={{ width: 6, height: 6, background: u.activo ? undefined : '#555' }} />
                      {u.activo ? 'ACTIVO' : 'INACTIVO'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => setPassModal(u)} style={{ gap: 4 }}>
                        <KeyRound size={13} /> CONTRASEÑA
                      </button>
                      {u.id !== currentUser?.id && (
                        <button className={`btn btn-sm ${u.activo ? 'btn-danger' : 'btn-success'}`} onClick={() => toggle(u.id)}>
                          {u.activo ? 'DESACTIVAR' : 'ACTIVAR'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MODAL NUEVO */}
      {modal === 'nuevo' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Shield size={15} style={{ color: 'var(--red)' }} />
                <span className="text-title">Nuevo usuario</span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="field"><label className="field-label">Nombre completo</label><input {...f('nombre')} placeholder="NOMBRE" /></div>
              <div className="field"><label className="field-label">Nombre de usuario</label><input {...f('usuario')} placeholder="LOGIN" /></div>
              <div className="field"><label className="field-label">Contraseña</label><input {...f('password')} placeholder="CONTRASEÑA" type="password" /></div>
              <div className="field">
                <label className="field-label">Rol</label>
                <select {...f('rol')} className="input">
                  {ROLES.map((r) => <option key={r} value={r}>{r.toUpperCase()}</option>)}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}>CANCELAR</button>
              <button className="btn btn-primary btn-sm" disabled={creando} onClick={() => crear(form)}>
                {creando ? 'CREANDO...' : 'CREAR'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CONTRASEÑA */}
      {passModal && (
        <div className="modal-overlay" onClick={() => setPassModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <KeyRound size={15} style={{ color: 'var(--gold)' }} />
                <span className="text-title">Cambiar contraseña</span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setPassModal(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', letterSpacing: '2px' }}>
                USUARIO: <span style={{ color: 'var(--gold)' }}>{passModal.usuario}</span>
              </div>
              <div className="field">
                <label className="field-label">Nueva contraseña (mín. 6 chars)</label>
                <input className="input" type="password" placeholder="NUEVA CONTRASEÑA" value={newPass} onChange={(e) => setNewPass(e.target.value)} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost btn-sm" onClick={() => setPassModal(null)}>CANCELAR</button>
              <button className="btn btn-primary btn-sm" disabled={cambiandoPass || newPass.length < 6} onClick={() => cambiarPass({ id: passModal.id, password: newPass })}>
                {cambiandoPass ? 'ACTUALIZANDO...' : 'ACTUALIZAR'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
