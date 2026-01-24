import React, { useState, useEffect } from 'react';
import { Search, Calendar, Clock, User, FileText, ChevronRight, Activity, Stethoscope } from 'lucide-react';
import Swal from 'sweetalert2';
import appointmentService from '../services/appointmentService';
import './Appointments.css'; // Reuse existing styles for consistency

const MedicalConsultation = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        fetchAppointments();
    }, [filterDate]);

    const fetchAppointments = async () => {
        setLoading(true);
        try {
            // Fetch appointments for the selected date
            // In a real scenario, we should filter by the logged-in doctor's ID
            const response = await appointmentService.getAppointments({
                date: filterDate,
                estado: 'Programada' // Show only programmed or waiting
            });

            if (response && response.data) {
                // Handle Laravel Pagination object
                const list = response.data.data ? response.data.data : response.data;
                setAppointments(Array.isArray(list) ? list : []);
            } else {
                setAppointments([]);
            }
        } catch (error) {
            console.error('Error fetching appointments:', error);
            // Silent error for better UX, or show toast
        } finally {
            setLoading(false);
        }
    };

    const handleAttendPatient = (appt) => {
        Swal.fire({
            title: '¿Iniciar Consulta?',
            text: `Vas a atender al paciente ${appt.paciente?.nombres || ''}`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, iniciar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                // Here we would navigate to the Clinical History / Consultation Form
                // For now, we'll just show a success message or navigate to a placeholder
                Swal.fire('Iniciando...', 'Abriendo Historia Clínica', 'success');
                // navigation.navigate(`/dashboard/consultation/${appt.id}`);
            }
        });
    };

    return (
        <div className="appointments-container">
            <div className="page-header">
                <div>
                    <h2 className="page-title">Consulta Médica</h2>
                    <p className="page-subtitle">Sala de Espera y Atención de Pacientes</p>
                </div>
                <div className="input-with-icon" style={{ maxWidth: '200px' }}>
                    <Calendar size={18} style={{ position: 'absolute', left: 10, top: 10 }} />
                    <input
                        type="date"
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                        className="form-control"
                        style={{ paddingLeft: 35 }}
                    />
                </div>
            </div>

            <div className="cards-grid">
                {loading ? (
                    <div className="p-10 text-center col-span-full">Cargando pacientes...</div>
                ) : appointments.length > 0 ? (
                    appointments.map(appt => (
                        <div key={appt.id} className="appointment-card fade-in-up">
                            <div className="card-left-strip" style={{ backgroundColor: '#10B981' }}></div>
                            <div className="card-content">
                                <div className="time-badge">
                                    <Clock size={14} /> {appt.hora_ingreso ? appt.hora_ingreso.substring(0, 5) : '--:--'}
                                </div>
                                <div className="patient-info">
                                    <h4>{appt.paciente?.nombres} {appt.paciente?.apellido_paterno}</h4>
                                    <span className="dni-tag">DNI: {appt.paciente?.documento_identidad || '---'}</span>
                                </div>
                                <div className="appt-details">
                                    <div className="detail-item">
                                        <Activity size={14} className="text-gray-400" />
                                        <span>{appt.tipo_atencion}</span>
                                    </div>
                                    <div className="detail-item">
                                        <FileText size={14} className="text-gray-400" />
                                        <span>Exp: {appt.paciente?.numero_historia || '---'}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="card-actions">
                                <button className="btn-save" onClick={() => handleAttendPatient(appt)}>
                                    <Stethoscope size={16} style={{ marginRight: 6 }} />
                                    Atender
                                </button>
                                <div className="status-pill pendiente" style={{ marginTop: 10 }}>
                                    En Espera
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center p-10 col-span-full text-gray-400">
                        <Stethoscope size={48} className="mx-auto mb-4 text-gray-300" />
                        <h3>No hay pacientes en espera</h3>
                        <p>Los pacientes registrados en Admisión aparecerán aquí.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MedicalConsultation;
