import React, { useState, useEffect } from 'react';
import { Search, Calendar as CalendarIcon, Filter, Clock, User, FileText, ChevronRight } from 'lucide-react';
import Swal from 'sweetalert2';
import appointmentService from '../services/appointmentService';
import specialtyService from '../services/specialtyService';
import medicoService from '../services/medicoService';
import './Appointments.css';

const Appointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(false);

    // Filtros dinámicos
    const [specialties, setSpecialties] = useState([]);
    const [doctors, setDoctors] = useState([]);

    const [filters, setFilters] = useState({
        date: new Date().toISOString().split('T')[0],
        specialty: '',
        doctor: '',
        attentionType: '',
        search: ''
    });

    useEffect(() => {
        loadFilters();
    }, []);

    useEffect(() => {
        fetchAppointments();
    }, [filters]);

    const loadFilters = async () => {
        try {
            // Load specialties and doctors for filter dropdowns
            const [specResponse, docResponse] = await Promise.all([
                specialtyService.getActiveSpecialties(),
                medicoService.getMedicos()
            ]);

            if (specResponse.success || Array.isArray(specResponse)) {
                setSpecialties(Array.isArray(specResponse) ? specResponse : specResponse.data || []);
            }
            if (docResponse.success || Array.isArray(docResponse)) {
                setDoctors(Array.isArray(docResponse) ? docResponse : docResponse.data || []);
            }
        } catch (error) {
            console.error('Error loading filters', error);
        }
    };

    const fetchAppointments = async () => {
        setLoading(true);
        try {
            // We use 'getAppointments' which queries the 'atenciones' endpoint
            const response = await appointmentService.getAppointments(1, {
                // Mapping component filters to API params
                fecha: filters.date,
                especialidad_id: filters.specialty,
                medico_id: filters.doctor,
                search: filters.search
                // attentionType mapping if backend supports it
            });

            if (response.success && response.data) {
                // If paginated
                setAppointments(response.data.data || response.data);
            } else if (Array.isArray(response)) {
                setAppointments(response);
            } else {
                setAppointments([]);
            }
        } catch (error) {
            console.error('Error fetching appointments', error);
            // Swal.fire('Error', 'No se pudieron cargar las atenciones', 'error'); 
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    // Helper para formatear fecha de manera segura (sin restar día por zona horaria)
    const formatDateHeader = (dateString) => {
        if (!dateString) return '';
        const [year, month, day] = dateString.split('-');
        const date = new Date(year, month - 1, day);
        return date.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    };

    return (
        <div className="appointments-container">
            {/* Header */}
            <div className="page-header">
                <div>
                    <h2 className="page-title">Gestión de Atenciones</h2>
                    <p className="page-subtitle">Programación y seguimiento de atenciones médicas</p>
                </div>
                <button className="btn-create">
                    <Clock size={18} style={{ marginRight: 8 }} /> Nueva Atención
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
                            {specialties.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                        </select>
                    </div>

                    <div className="separator-icon"><ChevronRight size={16} /></div>

                    {/* 3. FILTRO MÉDICO */}
                    <div className="filter-group">
                        <label>Médico</label>
                        <select name="doctor" value={filters.doctor} onChange={handleFilterChange}>
                            <option value="">Cualquier médico</option>
                            {doctors
                                .filter(d => !filters.specialty || (d.especialidad_id == filters.specialty))
                                .map(d => (
                                    <option key={d.id} value={d.id}>{d.user ? d.user.name : d.name}</option>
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
                                <option value="Consulta Externa">Consulta Externa</option>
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
                    Atenciones programadas para {formatDateHeader(filters.date)}
                </h3>

                {loading ? (
                    <div className="p-10 text-center text-gray-500">Cargando atenciones...</div>
                ) : (
                    <div className="cards-grid">
                        {appointments.length > 0 ? appointments.map(appt => (
                            <div key={appt.id} className="appointment-card">
                                <div className="card-left-strip" style={{ backgroundColor: '#3B82F6' }}></div>
                                <div className="card-content">
                                    <div className="time-badge">
                                        {/* Usar hora_ingreso (según migración) o hora_cita como fallback */}
                                        <Clock size={14} /> {appt.hora_ingreso ? appt.hora_ingreso.substring(0, 5) : (appt.hora_cita || '--:--')}
                                    </div>
                                    <div className="patient-info">
                                        <h4>{appt.paciente ? `${appt.paciente.nombres} ${appt.paciente.apellido_paterno}` : 'Paciente desconocido'}</h4>
                                        <span className="dni-tag">DNI: {appt.paciente?.documento_identidad || appt.paciente?.numero_documento || '---'}</span>
                                    </div>
                                    <div className="appt-details">
                                        <div className="detail-item">
                                            <User size={14} className="text-gray-400" />
                                            <span>{appt.medico?.user?.name || appt.medico?.name || 'Por asignar'}</span>
                                        </div>
                                        <div className="detail-item">
                                            <FileText size={14} className="text-gray-400" />
                                            <span>{appt.tipo_atencion || 'Consulta'}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-actions">
                                    <button className="btn-action view">Ver Detalle</button>
                                    <div className={`status-pill ${appt.estado ? appt.estado.toLowerCase().replace(' ', '-') : 'pendiente'}`}>
                                        {appt.estado || 'Pendiente'}
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="text-center p-10 col-span-full text-gray-400">
                                No se encontraron atenciones para los filtros seleccionados.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Appointments;
