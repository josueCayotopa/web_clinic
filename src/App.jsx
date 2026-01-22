import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard'; // Este será el "Home" del dashboard
import DashboardLayout from './layouts/DashboardLayout';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Rutas Protegidas con Layout */}
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} /> {/* /dashboard */}
          {/* Aquí cargaremos las otras vistas: */}
          <Route path="users" element={<div style={{ padding: 20 }}>Gestión de Usuarios (Pronto)</div>} />
          <Route path="roles" element={<div style={{ padding: 20 }}>Gestión de Roles (Pronto)</div>} />
          <Route path="patients" element={<div style={{ padding: 20 }}>Gestión de Pacientes (Pronto)</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
