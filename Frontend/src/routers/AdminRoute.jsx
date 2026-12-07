/* eslint-disable react/prop-types */
import { Navigate, Outlet } from 'react-router-dom';

const isValidAdminToken = (token) => {
  try {
    const encodedPayload = token.split('.')[1];
    const base64Payload = encodedPayload.replace(/-/g, '+').replace(/_/g, '/');
    const paddedPayload = base64Payload.padEnd(Math.ceil(base64Payload.length / 4) * 4, '=');
    const payload = JSON.parse(window.atob(paddedPayload));

    return payload.role === 'admin' && Number(payload.exp) * 1000 > Date.now();
  } catch {
    return false;
  }
};

const AdminRoute = ({children}) => {
  const token = localStorage.getItem('token');
  if (!token || !isValidAdminToken(token)) {
    return <Navigate to="/admin" replace />
  }
  return children ?  children : <Outlet/>;
}

export default AdminRoute