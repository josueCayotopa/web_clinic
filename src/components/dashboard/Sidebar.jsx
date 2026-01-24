import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Users, Calendar, Shield, UserCog, Stethoscope } from 'lucide-react';
import './Sidebar.css';
import logo from '../../assets/logo.png';

const Sidebar = ({ isOpen, user }) => {
    const location = useLocation();
    const isActive = (path) => location.pathname === path;

    // Normalizamos el rol a mayúsculas para evitar problemas de casing (Admin vs ADMIN)
    let role = (user?.rolName || 'Invitado').toUpperCase();

    // FALLBACK DE SEGURIDAD: Si es el correo admin, darle acceso total
    if (user?.email === 'admin@gmail.com') {
        role = 'ADMINISTRADOR';
    }

    const menuItems = [
        { path: '/dashboard', label: 'Inicio', icon: <Home size={22} />, roles: ['ADMINISTRADOR', 'MEDICO', 'ATENCION', 'ADMIN', 'ATENCIÓN AL CLIENTE', 'ATENCION AL CLIENTE'] },

        { section: 'GESTIÓN', roles: ['ADMINISTRADOR', 'ATENCION', 'MEDICO', 'ADMIN', 'ATENCIÓN AL CLIENTE', 'ATENCION AL CLIENTE'] },
        { path: '/dashboard/patients', label: 'Pacientes', icon: <Users size={22} />, roles: ['ADMINISTRADOR', 'ATENCION', 'ADMIN', 'ATENCIÓN AL CLIENTE', 'ATENCION AL CLIENTE'] },
        { path: '/dashboard/appointments', label: 'Atenciones', icon: <Calendar size={22} />, roles: ['ADMINISTRADOR', 'ATENCION', 'ADMIN', 'ATENCIÓN AL CLIENTE', 'ATENCION AL CLIENTE'] },

        { path: '/dashboard/consultation', label: 'Consulta Médica', icon: <Stethoscope size={22} />, roles: ['ADMINISTRADOR', 'MEDICO', 'ADMIN'] },
        { path: '/dashboard/medicos', label: 'Médicos', icon: <Stethoscope size={22} />, roles: ['ADMINISTRADOR', 'ADMIN', 'ATENCION', 'ATENCIÓN AL CLIENTE', 'ATENCION AL CLIENTE'] },
        { path: '/dashboard/atencion', label: 'Atención al Cliente', icon: <Users size={22} />, roles: ['ADMINISTRADOR', 'ADMIN'] },

        { section: 'ADMINISTRACIÓN', roles: ['ADMINISTRADOR', 'ADMIN'] },
        { path: '/dashboard/users', label: 'Usuarios', icon: <UserCog size={22} />, roles: ['ADMINISTRADOR', 'ADMIN'] },
    ];

    const filteredMenuItems = menuItems.filter(item => {
        if (!item.roles) return true;
        // Comparamos todo en mayúsculas
        return item.roles.map(r => r.toUpperCase()).includes(role);
    });

    return (
        <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
            <div className="sidebar-header">
                <img src={logo} alt="Logo" className="sidebar-logo" />
            </div>

            <nav className="sidebar-nav">
                <ul>
                    {filteredMenuItems.map((item, index) => {
                        if (item.section) {
                            return <li key={index} className="section-title">{item.section}</li>;
                        }
                        return (
                            <li key={index}>
                                <Link to={item.path} className={isActive(item.path) ? 'active' : ''}>
                                    <span className="icon">{item.icon}</span>
                                    <span className="label">{item.label}</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            <div className="sidebar-footer">
                <div className="user-info-mini">
                    <p className="user-name">{user?.name || 'Usuario'}</p>
                    <p className="user-role-badge">
                        {role}
                    </p>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
