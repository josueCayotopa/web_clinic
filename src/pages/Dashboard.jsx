import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Calendar, Activity, Shield, Database } from 'lucide-react';
import userService from '../services/userService';
import patientService from '../services/patientService';
import appointmentService from '../services/appointmentService';
import { generateTestData, generateAppointments, generateDoctors } from '../utils/seeder';
import Swal from 'sweetalert2';

const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        patients: 0,
        appointments: 0,
        doctors: 0,
        users: 0
    });

    let user = {};
    try {
        const storedUser = localStorage.getItem('user');
        if (storedUser && storedUser !== "undefined") {
            user = JSON.parse(storedUser);
        }
    } catch (e) {
        console.error("Error parsing user in Dashboard", e);
    }

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            // 1. Fetch Users & Doctors
            const usersResponse = await userService.getUsers(1, '', 200);
            let usersCount = 0;
            let doctorsCount = 0;

            if (usersResponse.status === 200 && Array.isArray(usersResponse.data)) {
                const userList = usersResponse.data;
                usersCount = userList.length;

                // Hydrate Roles for Doctors count
                const hydratedUsers = await Promise.all(userList.map(async (u) => {
                    try {
                        const detail = await userService.getUser(u.id);
                        return detail.status === 200 && detail.roles ? { ...u, roles: detail.roles } : u;
                    } catch (e) { return u; }
                }));

                doctorsCount = hydratedUsers.filter(u =>
                    u.roles && u.roles.some(r => r.id == 2 || r.name?.toLowerCase().includes('doctor'))
                ).length;
            }

            // 2. Fetch Patients
            const patientsResponse = await patientService.getPatients(1, '', 200);
            let patientsCount = 0;
            if (patientsResponse.status === 200 && Array.isArray(patientsResponse.data)) {
                patientsCount = patientsResponse.data.length;
            } else if (patientsResponse.total) {
                patientsCount = patientsResponse.total;
            }

            // 3. Fetch Appointments (Atenciones) Today
            const today = new Date().toISOString().split('T')[0];
            const appointmentsResponse = await appointmentService.getAppointments(1, { fecha: today });
            let appointmentsCount = 0;

            if (appointmentsResponse.status === 200 && Array.isArray(appointmentsResponse.data)) {
                appointmentsCount = appointmentsResponse.data.length;
            } else if (appointmentsResponse.total) {
                appointmentsCount = appointmentsResponse.total;
            }

            setStats({
                patients: patientsCount,
                appointments: appointmentsCount,
                doctors: doctorsCount,
                users: usersCount
            });
        } catch (error) {
            console.error("Error loading dashboard stats", error);
        }
    };

    const handleGenerateData = async () => {
        Swal.fire({
            title: 'Generando Todo...',
            text: 'Creando médicos, pacientes y atenciones. Espere...',
            allowOutsideClick: false,
            didOpen: () => { Swal.showLoading() }
        });
        const result = await generateTestData();
        if (result.success) {
            await fetchStats();
            Swal.fire('¡Listo!', result.message, 'success');
        } else {
            Swal.fire('Error', 'Hubo un problema.', 'error');
        }
    };

    const handleGenerateDoctorsOnly = async () => {
        Swal.fire({
            title: 'Generando Médicos...',
            text: 'Creando usuarios doctores y fichas médicas...',
            allowOutsideClick: false,
            didOpen: () => { Swal.showLoading() }
        });
        const result = await generateDoctors();
        if (result.success) {
            await fetchStats();
            Swal.fire('¡Listo!', result.message, 'success');
        } else {
            Swal.fire('Aviso', result.message, 'warning');
        }
    };

    const handleGenerateAppointmentsOnly = async () => {
        Swal.fire({
            title: 'Generando Atenciones...',
            text: 'Asignando atenciones a pacientes existentes...',
            allowOutsideClick: false,
            didOpen: () => { Swal.showLoading() }
        });
        const result = await generateAppointments();
        if (result.success) {
            await fetchStats();
            Swal.fire('¡Listo!', result.message, 'success');
        } else {
            Swal.fire('Aviso', result.message, 'warning');
        }
    };

    const cards = [
        { title: 'Total Pacientes', count: stats.patients, icon: <Users size={32} color="#4F46E5" />, bg: '#EEF2FF' },
        { title: 'Atenciones Hoy', count: stats.appointments, icon: <Calendar size={32} color="#10B981" />, bg: '#D1FAE5' },
        { title: 'Médicos Activos', count: stats.doctors, icon: <Activity size={32} color="#F59E0B" />, bg: '#FEF3C7' },
        { title: 'Usuarios Sistema', count: stats.users, icon: <Shield size={32} color="#EC4899" />, bg: '#FCE7F3' },
    ];

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '1.8rem', color: '#111827', marginBottom: '5px' }}>Panel Principal</h1>
                <p style={{ color: '#6B7280' }}>Bienvenido de nuevo, <span style={{ fontWeight: '600', color: '#111827' }}>{user.name || 'Usuario'}</span></p>
            </div>

            {/* Stats Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '20px',
                marginBottom: '40px'
            }}>
                {cards.map((card, index) => (
                    <div key={index} style={{
                        backgroundColor: 'white',
                        padding: '24px',
                        borderRadius: '12px',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                        border: '1px solid #E5E7EB',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                    }}>
                        <div>
                            <p style={{ color: '#6B7280', fontSize: '0.9rem', marginBottom: '5px' }}>{card.title}</p>
                            <h3 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#111827', margin: 0 }}>{card.count}</h3>
                        </div>
                        <div style={{
                            padding: '12px',
                            borderRadius: '12px',
                            backgroundColor: card.bg,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            {card.icon}
                        </div>
                    </div>
                ))}
            </div>

            {/* Quick Actions */}
            <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                border: '1px solid #E5E7EB',
                padding: '25px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}>
                <h3 style={{ fontSize: '1.1rem', color: '#111827', marginBottom: '15px' }}>Accesos Directos</h3>
                <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                    <button className="btn-create" onClick={() => navigate('/dashboard/appointments')} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Calendar size={18} /> Nueva Atención
                    </button>
                    <button className="btn-create" onClick={() => navigate('/dashboard/patients')} style={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', color: '#374151', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Users size={18} /> Registrar Paciente
                    </button>

                    {/* Botones de Seeder */}
                    <button className="btn-create" onClick={handleGenerateData} style={{ backgroundColor: '#fff', border: '1px solid #6366f1', color: '#6366f1', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Database size={18} /> Cargar Todo
                    </button>
                    <button className="btn-create" onClick={handleGenerateDoctorsOnly} style={{ backgroundColor: '#fff', border: '1px solid #F59E0B', color: '#F59E0B', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Activity size={18} /> Cargar Médicos
                    </button>
                    <button className="btn-create" onClick={handleGenerateAppointmentsOnly} style={{ backgroundColor: '#fff', border: '1px solid #10B981', color: '#10B981', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Calendar size={18} /> Cargar Atenciones
                    </button>
                </div>
            </div>
        </div>
    );
};
export default Dashboard;
