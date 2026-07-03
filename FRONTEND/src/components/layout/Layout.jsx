import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function Layout() {
  const location = useLocation();
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-main">
        <div key={location.pathname} className="app-content fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
