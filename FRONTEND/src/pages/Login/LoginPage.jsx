import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Lock, User } from 'lucide-react';
import { useAuthStore } from '../../store/auth.store';
import api from '../../lib/api';

export default function LoginPage() {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const login    = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { usuario, password });
      login(data.user, data.token);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Error de conexión. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--black)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 'var(--sp-md)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Glow ambiental de fondo */}
      <div style={{
        position: 'absolute',
        top: '30%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 600, height: 400,
        background: 'radial-gradient(ellipse, rgba(204,18,18,0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{ width: '100%', maxWidth: 380, position: 'relative', animation: 'glowIn 0.5s ease both' }}>

        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 56, height: 56,
            background: 'var(--red)',
            boxShadow: '0 0 32px rgba(204,18,18,0.55)',
            marginBottom: 20,
            animation: 'flamePulse 3s ease-in-out infinite',
          }}>
            <Flame size={26} color="white" strokeWidth={2.5} />
          </div>
          <div style={{
            fontFamily:  'var(--font-hero)',
            fontSize:    'clamp(3rem, 10vw, 4.5rem)',
            color:       'var(--white)',
            lineHeight:  0.85,
            filter:      'drop-shadow(0 0 24px rgba(204,18,18,0.5))',
          }}>
            Red Rooster
          </div>
          <div style={{
            fontFamily:    'var(--font-ui)',
            fontSize:      '0.75rem',
            letterSpacing: '3px',
            textTransform: 'uppercase',
            color:         'var(--text-muted)',
            marginTop:     14,
          }}>
            Sistema de Gestión · POS
          </div>
        </div>

        {/* Línea separadora */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28,
        }}>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
          <span style={{ fontSize: '0.75rem', letterSpacing: '3px', color: 'var(--text-muted)' }}>ACCESO AUTORIZADO</span>
          <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.06)' }} />
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          style={{
            background:    'var(--smoke)',
            border:        '1px solid rgba(255,255,255,0.06)',
            borderTop:     '2px solid var(--red)',
            boxShadow:     '0 24px 60px rgba(0,0,0,0.5)',
            padding:       'var(--sp-lg)',
            display:       'flex',
            flexDirection: 'column',
            gap:           'var(--sp-md)',
          }}
        >
          <div className="field">
            <label className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <User size={10} /> Usuario
            </label>
            <input
              className="input"
              type="text"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              placeholder="admin"
              autoFocus
              required
            />
          </div>

          <div className="field">
            <label className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Lock size={10} /> Contraseña
            </label>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              required
            />
          </div>

          {error && (
            <div style={{
              background:    'rgba(204,18,18,0.08)',
              border:        '1px solid rgba(204,18,18,0.4)',
              padding:       '10px 14px',
              fontSize:      '0.875rem',
              letterSpacing: '1px',
              color:         'var(--red)',
            }}>
              {error.toUpperCase()}
            </div>
          )}

          <button
            className="btn btn-primary btn-lg btn-block"
            type="submit"
            disabled={loading}
            style={{ marginTop: 4 }}
          >
            {loading ? 'VERIFICANDO...' : 'INGRESAR'}
          </button>
        </form>

        <div style={{
          textAlign:     'center',
          marginTop:     24,
          fontSize:      '0.75rem',
          letterSpacing: '2px',
          color:         '#444',
        }}>
          POLLO BBQ · SUBA FONTANAR · BOGOTÁ
        </div>
      </div>
    </div>
  );
}
