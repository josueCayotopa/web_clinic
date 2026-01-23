import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard'; // Este será el "Home" del dashboard

import Roles from './pages/Roles';
import Users from './pages/Users'; // Importamos Users
import Patients from './pages/Patients'; // Importamos Patients
import Medicos from './pages/Medicos';
import Appointments from './pages/Appointments'; // Importamos Citas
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
          <Route path="users" element={<Users />} /> {/* Ruta real de Users */}
          <Route path="roles" element={<Roles />} /> {/* Ruta real de Roles */}
          <Route path="patients" element={<Patients />} /> {/* Ruta Real de Pacientes */}
          <Route path="medicos" element={<Medicos />} />
          <Route path="appointments" element={<Appointments />} /> {/* Nueva ruta Citas */}
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
