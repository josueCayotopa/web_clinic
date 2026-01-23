import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Users, Calendar, Shield, UserCog, Stethoscope } from 'lucide-react';
import './Sidebar.css';
import logo from '../../assets/logo.png';

const Sidebar = ({ isOpen, user }) => {
    const location = useLocation();
    const isActive = (path) => location.pathname === path;

    const role = user?.rolName || 'Invitado';

    const menuItems = [
        { path: '/dashboard', label: 'Inicio', icon: <Home size={22} />, roles: ['Administrador', 'Medico', 'Atencion'] },

        { section: 'GESTIÓN', roles: ['Administrador', 'Atencion', 'Medico'] },
        { path: '/dashboard/patients', label: 'Pacientes', icon: <Users size={22} />, roles: ['Administrador', 'Atencion'] },
        { path: '/dashboard/appointments', label: 'Citas (Admisión)', icon: <Calendar size={22} />, roles: ['Administrador', 'Atencion'] },
        { path: '/dashboard/appointments', label: 'Mis Citas', icon: <Calendar size={22} />, roles: ['Medico'] }, // Reusing path for now, logic might differ in component
        { path: '/dashboard/medicos', label: 'Médicos', icon: <Stethoscope size={22} />, roles: ['Administrador'] },

        { section: 'ADMINISTRACIÓN', roles: ['Administrador'] },
        { path: '/dashboard/users', label: 'Usuarios', icon: <UserCog size={22} />, roles: ['Administrador'] },
        { path: '/dashboard/roles', label: 'Roles', icon: <Shield size={22} />, roles: ['Administrador'] },
    ];

    const filteredMenuItems = menuItems.filter(item => {
        if (!item.roles) return true; // Si no tiene roles definidos, todos lo ven (o nadie? Mejor default true)
        return item.roles.includes(role);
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
                        {user?.rolName || 'Acceso Total'}
                    </p>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
