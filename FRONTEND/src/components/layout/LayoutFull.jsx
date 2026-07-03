import { Outlet } from 'react-router-dom';

export default function LayoutFull() {
  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <Outlet />
    </div>
  );
}
