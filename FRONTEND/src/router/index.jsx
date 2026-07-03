import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import { useIsAuth } from '../store/auth.store';
import Layout     from '../components/layout/Layout';
import LayoutFull from '../components/layout/LayoutFull';

import LoginPage       from '../pages/Login/LoginPage';
import DashboardPage   from '../pages/Dashboard/DashboardPage';
import MesasPage       from '../pages/Mesas/MesasPage';
import POSPage         from '../pages/POS/POSPage';
import PedidosPage     from '../pages/Pedidos/PedidosPage';
import CocinaPage      from '../pages/Cocina/CocinaPage';
import CajaPage        from '../pages/Caja/CajaPage';
import ProductosPage   from '../pages/Productos/ProductosPage';
import MargenesPage    from '../pages/Margenes/MargenesPage';
import InventarioPage  from '../pages/Inventario/InventarioPage';
import ClientesPage    from '../pages/Clientes/ClientesPage';
import EmpleadosPage   from '../pages/Empleados/EmpleadosPage';
import ReservasPage    from '../pages/Reservas/ReservasPage';
import GastosPage      from '../pages/Gastos/GastosPage';
import ProveedoresPage from '../pages/Proveedores/ProveedoresPage';
import RecetasPage     from '../pages/Recetas/RecetasPage';
import UsuariosPage       from '../pages/Usuarios/UsuariosPage';
import PreparacionesPage  from '../pages/Preparaciones/PreparacionesPage';

function ProtectedRoute() {
  const isAuth = useIsAuth();
  return isAuth ? <Outlet /> : <Navigate to="/login" replace />;
}

function PublicRoute() {
  const isAuth = useIsAuth();
  return isAuth ? <Navigate to="/" replace /> : <Outlet />;
}

export const router = createBrowserRouter([
  {
    element: <PublicRoute />,
    children: [
      { path: '/login', element: <LoginPage /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <LayoutFull />,
        children: [
          { path: '/mesas/:id/pos', element: <POSPage /> },
          { path: '/pos',           element: <POSPage /> },
          { path: '/cocina',        element: <CocinaPage /> },
        ],
      },
      {
        element: <Layout />,
        children: [
          { path: '/',              element: <DashboardPage /> },
          { path: '/mesas',         element: <MesasPage /> },
          { path: '/pedidos',       element: <PedidosPage /> },
          { path: '/caja',          element: <CajaPage /> },
          { path: '/productos',     element: <ProductosPage /> },
          { path: '/margenes',      element: <MargenesPage /> },
          { path: '/inventario',    element: <InventarioPage /> },
          { path: '/clientes',      element: <ClientesPage /> },
          { path: '/empleados',     element: <EmpleadosPage /> },
          { path: '/reservas',      element: <ReservasPage /> },
          { path: '/gastos',        element: <GastosPage /> },
          { path: '/proveedores',   element: <ProveedoresPage /> },
          { path: '/recetas',         element: <RecetasPage /> },
          { path: '/preparaciones',  element: <PreparacionesPage /> },
          { path: '/usuarios',       element: <UsuariosPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
