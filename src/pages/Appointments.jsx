import React, { useState, useEffect } from 'react';
import { Search, Calendar as CalendarIcon, Filter, Clock, User, FileText, ChevronRight } from 'lucide-react';
import Swal from 'sweetalert2';
import appointmentService from '../services/appointmentService';
import specialtyService from '../services/specialtyService';
import medicoService from '../services/medicoService';
import userService from '../services/userService';
import patientService from '../services/patientService';
import { X, CheckCircle, AlertCircle } from 'lucide-react'; // Add icons
import './Appointments.css';

const Appointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState(null);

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

    // --- CREATE MODAL STATE ---
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [createLoading, setCreateLoading] = useState(false);

    // Patient Search State inside Modal
    const [patientSearch, setPatientSearch] = useState('');
    const [patientResults, setPatientResults] = useState([]);
    const [searchingPatients, setSearchingPatients] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState(null);

    // Form Data
    const [createForm, setCreateForm] = useState({
        specialty_id: '',
        doctor_id: '',
        date: new Date().toISOString().split('T')[0],
        time: '',
        type: 'Consulta Externa',
        coverage: 'Particular', // Added coverage type
        amount: '',
        status: 'Pendiente'
        // patient_id is derived from selectedPatient
    });

    const [patientList, setPatientList] = useState([]); // Full list for dropdown

    useEffect(() => {
        loadFilters();
        loadPatientsList(); // Load all patients for the dropdown
    }, []);

    useEffect(() => {
        fetchAppointments();
    }, [filters]);

    const loadFilters = async () => {
        try {
            // Load specialties
            const specResponse = await specialtyService.getActiveSpecialties();

            // Handle Specialties Response
            if (specResponse.data && Array.isArray(specResponse.data)) {
                setSpecialties(specResponse.data);
            }

            // Load Doctors (Optimized: Use Medicos table directly)
            try {
                const docResponse = await medicoService.getMedicos();
                let medicosList = [];
                if (docResponse.data || docResponse.success) {
                    medicosList = docResponse.data?.data || docResponse.data || [];
                } else if (Array.isArray(docResponse)) {
                    medicosList = docResponse;
                }
                setDoctors(medicosList);
            } catch (e) {
                console.error("Error loading doctors", e);
            }

        } catch (error) {
            console.error('Error loading filters', error);
        }
    };

    const loadPatientsList = async () => {
        try {
            const response = await patientService.getActivePatients();
            if (response.success && response.data) {
                setPatientList(response.data);
            } else if (Array.isArray(response.data)) {
                setPatientList(response.data);
            } else {
                setPatientList([]);
            }
        } catch (error) {
            console.error('Error loading patients list', error);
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

    const formatDateHeader = (dateString) => {
        if (!dateString) return '';
        const [year, month, day] = dateString.split('-');
        const date = new Date(year, month - 1, day);
        return date.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    };

    // --- HANDLERS FOR CREATE MODAL ---

    const handleOpenCreateModal = () => {
        setCreateForm({
            specialty_id: '',
            doctor_id: '',
            date: new Date().toISOString().split('T')[0],
            time: '',
            type: 'Consulta Externa',
            coverage: 'Particular',
            amount: '',
            status: 'Pendiente'
        });
        // Refresh patient list when opening modal to ensure latest data
        loadPatientsList();
        setSelectedPatient(null);
        setShowCreateModal(true);
    };

    // Handle Dropdown Selection
    const handlePatientDropdownChange = (e) => {
        const pId = e.target.value;
        if (!pId) {
            setSelectedPatient(null);
            return;
        }
        const patient = patientList.find(p => p.id == pId);
        if (patient) {
            setSelectedPatient(patient);
        }
    };

    const handleCreateInputChange = (e) => {
        setCreateForm({ ...createForm, [e.target.name]: e.target.value });
    };

    const handleSubmitCreate = async (e) => {
        e.preventDefault();
        if (!selectedPatient) {
            Swal.fire('Error', 'Debe seleccionar un paciente (Admisión)', 'warning');
            return;
        }
        if (!createForm.doctor_id || !createForm.specialty_id || !createForm.time || !createForm.amount) {
            Swal.fire('Error', 'Complete todos los campos de la atención (Médico, Hora, Monto)', 'warning');
            return;
        }

        setCreateLoading(true);
        try {
            // Updated payload to match StoreAtencionRequest
            const payload = {
                paciente_id: selectedPatient.id,
                medico_id: createForm.doctor_id,
                // especialidad_id might not be directly in atenciones table but often used for filter/logic
                // If backend doesn't take especialidad_id in store, it's fine, but usually it might needs it or infers it.
                // Checking StoreAtencionRequest, it DOES NOT validate especialidad_id. It validates medico_id.
                // However, we'll send it if the backend ignores it or we can add it if needed.
                // Main required fields:
                fecha_atencion: createForm.date, // Mapped from date
                hora_ingreso: createForm.time,   // Mapped from time
                tipo_atencion: createForm.type,
                tipo_cobertura: createForm.coverage, // Mapped from coverage
                monto_total: createForm.amount,  // Mapped from amount
                estado: 'Programada'             // Default backend expects 'Programada'
            };

            const response = await appointmentService.createAppointment(payload);
            // Verify success based on API response structure
            if (response || response.success) {
                Swal.fire('Éxito', 'Atención generada correctamente', 'success');
                setShowCreateModal(false);
                fetchAppointments(); // Refresh list
            }
        } catch (error) {
            Swal.fire('Error', 'No se pudo crear la atención', 'error');
            console.error(error);
        } finally {
            setCreateLoading(false);
        }
    };

    return (
        <div className="appointments-container">
            {/* Header */}
            <div className="page-header">
                <div>
                    <h2 className="page-title">Gestión de Atenciones</h2>
                    <p className="page-subtitle">Programación y seguimiento de atenciones médicas</p>
                </div>
                <button className="btn-create" onClick={handleOpenCreateModal}>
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
                            <option value="">Todas las especialidades</option>
                            {specialties.map(s => <option key={s.id} value={s.id}>{s.nombre || s.name}</option>)}
                        </select>
                    </div>

                    <div className="separator-icon"><ChevronRight size={16} /></div>

                    {/* 3. FILTRO MÉDICO */}
                    <div className="filter-group">
                        <label>Médico</label>
                        <select name="doctor" value={filters.doctor} onChange={handleFilterChange}>
                            <option value="">Cualquier médico</option>
                            {doctors
                                // Relaxed filter: Show doctor if no specialty selected, OR if doctor has matching specialty.
                                // If doctor has NO specialty_id (common for Users), show them anyway to avoid empty list.
                                .filter(d => !filters.specialty || (d.especialidad_id && d.especialidad_id == filters.specialty) || !d.especialidad_id)
                                .map(d => (
                                    <option key={d.id} value={d.id}>{d.user?.name || d.name || d.nombres_apellidos}</option>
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
                                    <button className="btn-action view" onClick={() => setSelectedAppointment(appt)}>Ver Detalle</button>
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
            {/* --- CREATE MODAL (ADMISIÓN AMBULATORIA) --- */}
            {/* --- CREATE MODAL (ADMISIÓN AMBULATORIA - MODERN) --- */}
            {showCreateModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Admisión Ambulatoria</h3>
                            <button className="btn-close" onClick={() => setShowCreateModal(false)}>
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitCreate} className="modal-form">

                            {/* GRUPO 1: DATOS ADMINISTRATIVOS */}
                            <div className="form-section">
                                <h4 className="section-label">Datos Generales</h4>
                                <div className="form-grid-3">
                                    <div className="form-group">
                                        <label>Fecha Atención</label>
                                        <input type="date" name="date" value={createForm.date} onChange={handleCreateInputChange} />
                                    </div>
                                    <div className="form-group">
                                        <label>Tipo de Atención</label>
                                        <select name="type" value={createForm.type} onChange={handleCreateInputChange}>
                                            <option value="Consulta Externa">AMBULATORIA</option>
                                            <option value="Emergencia">EMERGENCIA</option>
                                            <option value="Procedimiento">PROCEDIMIENTO</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Tipo Paciente (Cobertura)</label>
                                        <select name="coverage" value={createForm.coverage} onChange={handleCreateInputChange}>
                                            <option value="Particular">PARTICULAR</option>
                                            <option value="SIS">SIS</option>
                                            <option value="EsSalud">ESSALUD</option>
                                            <option value="Privado">PRIVADO</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            {/* GRUPO 2: PACIENTE */}
                            <div className="form-section">
                                <h4 className="section-label">Paciente</h4>
                                <div className="form-grid-3">
                                    <div className="form-group">
                                        <label>Buscar por DNI</label>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <input
                                                type="text"
                                                value={patientSearch}
                                                onChange={(e) => setPatientSearch(e.target.value)}
                                                onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                                                placeholder="Documento..."
                                                style={{ fontWeight: 'bold' }}
                                            />
                                            <button type="button" className="btn-search" onClick={async () => {
                                                const term = patientSearch;
                                                if (!term) return;
                                                setSearchingPatients(true);
                                                try {
                                                    const res = await patientService.getPatients(1, term);
                                                    const found = res.data?.data?.[0] || res.data?.[0]; // Handle paginated or list
                                                    if (found) {
                                                        setSelectedPatient(found);
                                                    } else {
                                                        Swal.fire('No encontrado', 'No se encontró paciente con ese DNI', 'info');
                                                    }
                                                } catch (e) { console.error(e); }
                                                finally { setSearchingPatients(false); }
                                            }}>
                                                <Search size={16} />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label>Apellido Paterno</label>
                                        <input value={selectedPatient?.apellido_paterno || ''} readOnly />
                                    </div>
                                    <div className="form-group">
                                        <label>Apellido Materno</label>
                                        <input value={selectedPatient?.apellido_materno || ''} readOnly />
                                    </div>
                                    <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                        <label>Nombres Completos</label>
                                        <input value={selectedPatient?.nombres || ''} readOnly />
                                    </div>
                                    <div className="form-group">
                                        <label>Parentesco</label>
                                        <input value="TITULAR" readOnly />
                                    </div>
                                </div>
                            </div>

                            {/* GRUPO 3: MÉDICO */}
                            <div className="form-section">
                                <h4 className="section-label">Asignación Médica</h4>
                                <div className="form-grid-3">
                                    <div className="form-group">
                                        <label>Especialidad</label>
                                        <select name="specialty_id" value={createForm.specialty_id} onChange={handleCreateInputChange} required>
                                            <option value="">-- Seleccione --</option>
                                            {specialties.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Médico Tratante</label>
                                        <select name="doctor_id" value={createForm.doctor_id} onChange={handleCreateInputChange} required>
                                            <option value="">-- Seleccione --</option>
                                            {doctors
                                                .filter(d => !createForm.specialty_id || (d.especialidad_id && d.especialidad_id == createForm.specialty_id) || !d.especialidad_id)
                                                .map(d => (
                                                    // Handle both User structure and Medicos structure
                                                    <option key={d.id} value={d.id}>
                                                        {d.nombre_completo || d.user?.name || d.name || 'Sin Nombre'}
                                                    </option>
                                                ))
                                            }
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Hora de Cita</label>
                                        <input type="time" name="time" value={createForm.time} onChange={handleCreateInputChange} />
                                    </div>
                                </div>
                            </div>

                            {/* GRUPO 4: SERVICIOS */}
                            <div className="form-section">
                                <h4 className="section-label">Servicios y Costos</h4>
                                <div className="services-table-wrapper">
                                    <table className="modern-table">
                                        <thead>
                                            <tr>
                                                <th>Tipo Cobertura</th>
                                                <th>Descripción</th>
                                                <th>Servicio</th>
                                                <th>Copago</th>
                                                <th>Importe Total (S/.)</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td style={{ fontWeight: 'bold' }}>{createForm.coverage.toUpperCase()}</td>
                                                <td>CONSULTA MÉDICA</td>
                                                <td>CONSULTAS</td>
                                                <td>VAR.</td>
                                                <td style={{ width: '150px' }}>
                                                    <input
                                                        type="number"
                                                        name="amount"
                                                        value={createForm.amount}
                                                        onChange={handleCreateInputChange}
                                                        placeholder="0.00"
                                                        style={{ fontWeight: 'bold', color: '#4F46E5' }}
                                                    />
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button type="button" className="btn-cancel" onClick={() => setShowCreateModal(false)}>Cancelar</button>
                                <button type="submit" className="btn-save" disabled={createLoading}>
                                    {createLoading ? 'Procesando...' : 'Generar Admisión'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

            )}

            {/* --- DETAIL MODAL --- */}
            {
                selectedAppointment && (
                    <div className="modal-overlay">
                        <div className="modal-content" style={{ maxWidth: '500px' }}>
                            <div className="modal-header">
                                <h3>Detalle de Atención</h3>
                                <button className="btn-close" onClick={() => setSelectedAppointment(null)}>
                                    <X size={24} />
                                </button>
                            </div>
                            <div className="modal-body" style={{ padding: '20px' }}>
                                <div className="detail-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                                    <strong>Ticket:</strong>
                                    <span>{selectedAppointment.numero_atencion || 'N/A'}</span>
                                </div>
                                <div className="detail-row" style={{ marginBottom: '15px' }}>
                                    <div style={{ fontSize: '0.85rem', color: '#666' }}>PACIENTE</div>
                                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                        {selectedAppointment.paciente?.nombres} {selectedAppointment.paciente?.apellido_paterno} {selectedAppointment.paciente?.apellido_materno}
                                    </div>
                                    <div>DNI: {selectedAppointment.paciente?.documento_identidad}</div>
                                </div>
                                <hr style={{ margin: '15px 0', border: 'none', borderTop: '1px solid #eee' }} />
                                <div className="detail-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                    <div>
                                        <div style={{ fontSize: '0.85rem', color: '#666' }}>FECHA</div>
                                        <div>{formatDateHeader(selectedAppointment.fecha_atencion)}</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.85rem', color: '#666' }}>HORA</div>
                                        <div>{selectedAppointment.hora_ingreso || selectedAppointment.hora_cita}</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.85rem', color: '#666' }}>MÉDICO</div>
                                        <div>{selectedAppointment.medico?.user?.name || selectedAppointment.medico?.nombre_completo || 'Sin asignar'}</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.85rem', color: '#666' }}>ESPECIALIDAD</div>
                                        <div>{selectedAppointment.medico?.especialidad?.nombre || 'General'}</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.85rem', color: '#666' }}>TIPO</div>
                                        <div>{selectedAppointment.tipo_atencion}</div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.85rem', color: '#666' }}>COBERTURA</div>
                                        <div>{selectedAppointment.tipo_cobertura || 'Particular'}</div>
                                    </div>
                                </div>
                                <hr style={{ margin: '15px 0', border: 'none', borderTop: '1px solid #eee' }} />
                                <div className="detail-total" style={{ textAlign: 'right', marginTop: '10px' }}>
                                    <div style={{ fontSize: '0.9rem', color: '#666' }}>MONTO TOTAL</div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#4F46E5' }}>
                                        S/. {parseFloat(selectedAppointment.monto_total || 0).toFixed(2)}
                                    </div>
                                </div>
                                <div className="detail-status" style={{ marginTop: '20px', textAlign: 'center' }}>
                                    <span className={`status-pill ${selectedAppointment.estado ? selectedAppointment.estado.toLowerCase().replace(' ', '-') : 'pendiente'}`}>
                                        {selectedAppointment.estado}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default Appointments;
