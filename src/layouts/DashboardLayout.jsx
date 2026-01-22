import React, { useState } from 'react';
import { Outlet, Navigate, useNavigate } from 'react-router-dom';
import Sidebar from '../components/dashboard/Sidebar';
import Header from '../components/dashboard/Header';
import './DashboardLayout.css';

const DashboardLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const navigate = useNavigate();

    // Protección básica de ruta: Si no hay token, al login.
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div className={`dashboard-container ${isSidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
            <Sidebar isOpen={isSidebarOpen} user={user} />

            <div className="main-content">
                <Header
                    user={user}
                    toggleSidebar={toggleSidebar}
                    onLogout={handleLogout}
                />

                <div className="content-wrapper">
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default DashboardLayout;
