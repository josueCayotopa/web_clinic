import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Users, Calendar, Shield, UserCog } from 'lucide-react';
import './Sidebar.css';
import logo from '../../assets/logo.png';

const Sidebar = ({ isOpen, user }) => {
    const location = useLocation();

    const isActive = (path) => location.pathname === path;

    return (
        <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
            <div className="sidebar-header">
                <img src={logo} alt="Logo" className="sidebar-logo" />
            </div>

            <nav className="sidebar-nav">
                <ul>
                    <li>
                        <Link to="/dashboard" className={isActive('/dashboard') ? 'active' : ''}>
                            <span className="icon"><Home size={22} /></span>
                            <span className="label">Inicio</span>
                        </Link>
                    </li>

                    <li className="section-title">GESTIÓN</li>

                    <li>
                        <Link to="/dashboard/patients" className={isActive('/dashboard/patients') ? 'active' : ''}>
                            <span className="icon"><Users size={22} /></span>
                            <span className="label">Pacientes</span>
                        </Link>
                    </li>
                    <li>
                        <Link to="/dashboard/appointments" className={isActive('/dashboard/appointments') ? 'active' : ''}>
                            <span className="icon"><Calendar size={22} /></span>
                            <span className="label">Citas</span>
                        </Link>
                    </li>

                    <li className="section-title">ADMINISTRACIÓN</li>

                    <li>
                        <Link to="/dashboard/users" className={isActive('/dashboard/users') ? 'active' : ''}>
                            <span className="icon"><UserCog size={22} /></span>
                            <span className="label">Usuarios</span>
                        </Link>
                    </li>
                    <li>
                        <Link to="/dashboard/roles" className={isActive('/dashboard/roles') ? 'active' : ''}>
                            <span className="icon"><Shield size={22} /></span>
                            <span className="label">Roles</span>
                        </Link>
                    </li>
                </ul>
            </nav>

            <div className="sidebar-footer">
                <p className="user-role">{user.rolName || 'Usuario'}</p>
            </div>
        </aside>
    );
};

export default Sidebar;
