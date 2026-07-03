import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore, useUser } from '../../store/auth.store';
import {
  LayoutDashboard, Grid3x3, ClipboardList, ChefHat,
  Wallet, Package, Warehouse, Users, Calendar,
  TrendingDown, UserCheck, Truck, BookOpen,
  TrendingUp, Flame, ShieldCheck, LogOut, FlaskConical,
} from 'lucide-react';

const NAV_GROUPS = [
  {
    label: 'OPERACIONAL',
    items: [
      { to: '/',              label: 'Dashboard',   icon: LayoutDashboard, roles: ['admin'] },
      { to: '/mesas',         label: 'Mesas',       icon: Grid3x3,         roles: ['admin', 'mesero', 'cajero', 'cocina'] },
      { to: '/pedidos',       label: 'Pedidos',     icon: ClipboardList,   roles: ['admin', 'cajero', 'mesero'] },
      { to: '/cocina',        label: 'Cocina',      icon: ChefHat,         roles: ['admin', 'cocina', 'mesero'] },
      { to: '/caja',          label: 'Caja',        icon: Wallet,          roles: ['admin', 'cajero'] },
    ],
  },
  {
    label: 'GESTIÓN',
    items: [
      { to: '/clientes',      label: 'Clientes',    icon: Users,           roles: ['admin', 'cajero'] },
      { to: '/reservas',      label: 'Reservas',    icon: Calendar,        roles: ['admin', 'mesero', 'cajero'] },
      { to: '/productos',     label: 'Productos',   icon: Package,         roles: ['admin'] },
      { to: '/inventario',    label: 'Inventario',  icon: Warehouse,       roles: ['admin'] },
      { to: '/gastos',        label: 'Gastos',      icon: TrendingDown,    roles: ['admin'] },
    ],
  },
  {
    label: 'ADMIN',
    items: [
      { to: '/empleados',     label: 'Empleados',   icon: UserCheck,       roles: ['admin'] },
      { to: '/proveedores',   label: 'Proveedores', icon: Truck,           roles: ['admin'] },
      { to: '/recetas',       label: 'Recetas',     icon: BookOpen,        roles: ['admin'] },
      { to: '/margenes',      label: 'Márgenes',    icon: TrendingUp,      roles: ['admin'] },
      { to: '/preparaciones', label: 'Prep.',       icon: FlaskConical,    roles: ['admin'] },
      { to: '/usuarios',      label: 'Usuarios',    icon: ShieldCheck,     roles: ['admin'] },
    ],
  },
];

export default function Sidebar() {
  const user     = useUser();
  const logout   = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };
  const initial = (user?.nombre || user?.usuario || '?')[0].toUpperCase();

  return (
    <aside className="app-sidebar">

      {/* ── Brand ── */}
      <div style={{
        padding: '18px 16px 16px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        flexShrink: 0,
      }}>
        <div style={{
          width: 34, height: 34, flexShrink: 0,
          background: 'var(--red)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 16px rgba(204,18,18,0.55)',
        }}>
          <Flame size={16} color="white" strokeWidth={2.5} />
        </div>
        <div>
          <div style={{ fontSize: '0.9375rem', letterSpacing: '3px', color: 'var(--white)', lineHeight: 1.1 }}>
            Red Rooster
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '2.5px' }}>
            SISTEMA POS
          </div>
        </div>
      </div>

      {/* ── Nav ── */}
      <nav style={{ flex: 1, padding: '8px 0', overflowY: 'auto' }}>
        {NAV_GROUPS.map((group) => {
          const visible = group.items.filter((item) => !item.roles || item.roles.includes(user?.rol));
          if (visible.length === 0) return null;

          return (
            <div key={group.label}>
              <div style={{
                padding: '10px 16px 4px',
                fontSize: '0.75rem',
                letterSpacing: '2.5px',
                color: 'rgba(255,255,255,0.3)',
                userSelect: 'none',
              }}>
                {group.label}
              </div>
              {visible.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) => `sidebar-nav-link${isActive ? ' active' : ''}`}
                  >
                    <Icon size={14} strokeWidth={2} style={{ flexShrink: 0 }} />
                    {item.label}
                  </NavLink>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* ── User ── */}
      <div style={{
        padding: '12px 16px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        background: 'rgba(0,0,0,0.25)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <div style={{
            width: 30, height: 30, flexShrink: 0,
            background: 'rgba(204,18,18,0.2)',
            border: '1px solid rgba(204,18,18,0.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.875rem', letterSpacing: '1px',
            color: 'var(--white)',
          }}>
            {initial}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{
              fontSize: '0.8125rem', letterSpacing: '1px', lineHeight: 1.2,
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {user?.nombre || user?.usuario}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '2px' }}>
              {user?.rol?.toUpperCase()}
            </div>
          </div>
        </div>
        <button className="btn btn-ghost btn-sm btn-block" onClick={handleLogout} style={{ gap: 6 }}>
          <LogOut size={13} />
          SALIR
        </button>
      </div>
    </aside>
  );
}
