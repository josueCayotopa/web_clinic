import React, { useState } from 'react';
import { Search, Calendar as CalendarIcon, Filter, Clock, User, FileText, ChevronRight } from 'lucide-react';
import './Appointments.css'; // Crearemos este archivo de estilos

const Appointments = () => {
    // Estado para los filtros
    const [filters, setFilters] = useState({
        date: new Date().toISOString().split('T')[0], // Por defecto hoy
        specialty: '',
        doctor: '',
        attentionType: '',
        search: '' // Nombre o DNI
    });

    // Mock Data para Especialidades y Médicos
    const specialties = ['Cardiología', 'Pediatría', 'Medicina General', 'Dermatología'];
    const doctors = [
        { id: 1, name: 'Dr. Ivan Pareja', specialty: 'Cardiología' },
        { id: 2, name: 'Dra. Maria Lopez', specialty: 'Pediatría' },
        { id: 3, name: 'Dr. Juan Perez', specialty: 'Medicina General' }
    ];

    // Mock Data para Citas
    const appointments = [
        {
            id: 1,
            time: '09:00 AM',
            patient: 'Carlos Ruiz',
            dni: '45678912',
            doctor: 'Dr. Ivan Pareja',
            specialty: 'Cardiología',
            type: 'Consulta Externa',
            status: 'Confirmada'
        },
        {
            id: 2,
            time: '10:30 AM',
            patient: 'Ana Gomez',
            dni: '78912345',
            doctor: 'Dra. Maria Lopez',
            specialty: 'Pediatría',
            type: 'Control Niño Sano',
            status: 'Pendiente'
        },
    ];

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    return (
        <div className="appointments-container">
            {/* Header */}
            <div className="page-header">
                <div>
                    <h2 className="page-title">Gestión de Citas</h2>
                    <p className="page-subtitle">Programación y seguimiento de atenciones médicas</p>
                </div>
                <button className="btn-create">
                    <Clock size={18} style={{ marginRight: 8 }} /> Nueva Cita
                </button>
            </div>

            {/* BARRA DE FILTROS AVANZADA (Premium Card) */}
            <div className="filters-card fade-in">
                <div className="filters-row primary-filters">

                    {/* 1. FILTRO FECHA */}
                    <div className="filter-group date-filter">
                        <label>Fecha</label>
                        <div className="input-with-icon">
                            <CalendarIcon size={16} />
                            <input
                                type="date"
                                name="date"
                                value={filters.date}
                                onChange={handleFilterChange}
                            />
                        </div>
                    </div>

                    <div className="separator-icon"><ChevronRight size={16} /></div>

                    {/* 2. FILTRO ESPECIALIDAD */}
                    <div className="filter-group">
                        <label>Especialidad</label>
                        <select name="specialty" value={filters.specialty} onChange={handleFilterChange}>
                            <option value="">Todas las especialidades</option>
                            {specialties.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    <div className="separator-icon"><ChevronRight size={16} /></div>

                    {/* 3. FILTRO MÉDICO */}
                    <div className="filter-group">
                        <label>Médico</label>
                        <select name="doctor" value={filters.doctor} onChange={handleFilterChange}>
                            <option value="">Cualquier médico</option>
                            {doctors
                                .filter(d => !filters.specialty || d.specialty === filters.specialty)
                                .map(d => (
                                    <option key={d.id} value={d.name}>{d.name}</option>
                                ))
                            }
                        </select>
                    </div>
                </div>

                <div className="filters-row secondary-filters">
                    {/* 4. BUSCADOR TIPO DE ATENCIÓN */}
                    <div className="filter-group search-group" style={{ flex: 1 }}>
                        <label>Tipo de Atención</label>
                        <div className="input-with-icon">
                            <FileText size={16} />
                            <select name="attentionType" value={filters.attentionType} onChange={handleFilterChange}>
                                <option value="">Todos los tipos</option>
                                <option value="Consulta">Consulta Externa</option>
                                <option value="Procedimiento">Procedimiento</option>
                                <option value="Emergencia">Emergencia</option>
                            </select>
                        </div>
                    </div>

                    {/* 5. BUSCADOR NOMBRE / DNI */}
                    <div className="filter-group search-group" style={{ flex: 2 }}>
                        <label>Paciente (Nombre o DNI)</label>
                        <div className="input-with-icon">
                            <Search size={16} />
                            <input
                                type="text"
                                name="search"
                                placeholder="Buscar por nombre o DNI..."
                                value={filters.search}
                                onChange={handleFilterChange}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* RESULTS LIST */}
            <div className="appointments-list fade-in-up">
                <h3 className="section-title">
                    Citas programadas para {new Date(filters.date).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
                </h3>

                <div className="cards-grid">
                    {appointments.map(appt => (
                        <div key={appt.id} className="appointment-card">
                            <div className="card-left-strip" style={{ backgroundColor: appt.specialty === 'Cardiología' ? '#EF4444' : '#3B82F6' }}></div>
                            <div className="card-content">
                                <div className="time-badge">
                                    <Clock size={14} /> {appt.time}
                                </div>
                                <div className="patient-info">
                                    <h4>{appt.patient}</h4>
                                    <span className="dni-tag">DNI: {appt.dni}</span>
                                </div>
                                <div className="appt-details">
                                    <div className="detail-item">
                                        <User size={14} className="text-gray-400" />
                                        <span>{appt.doctor}</span>
                                    </div>
                                    <div className="detail-item">
                                        <FileText size={14} className="text-gray-400" />
                                        <span>{appt.type}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="card-actions">
                                <button className="btn-action view">Ver Detalle</button>
                                <div className={`status-pill ${appt.status.toLowerCase()}`}>{appt.status}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Appointments;
