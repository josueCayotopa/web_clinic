import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, User, FileText, Activity, AlertCircle, CheckCircle, Calculator } from 'lucide-react';
import Swal from 'sweetalert2';
// Services
import appointmentService from '../services/appointmentService';
// Styles
import './MedicalRecord.css';

const MedicalRecord = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [appointment, setAppointment] = useState(null);
    const [activeTab, setActiveTab] = useState('consulta');

    // Form State - divided by sections based on DB structure
    const [formData, setFormData] = useState({
        // Consulta Actual
        motivo_consulta: '',
        tiempo_enfermedad: '',
        funciones_biologicas: '',

        // Examen Físico
        presion_arterial: '',
        frecuencia_cardiaca: '',
        frecuencia_respiratoria: '',
        temperatura: '',
        peso: '',
        talla: '',
        imc: '',
        examen_regional: '',

        // Diagnóstico y Tratamiento
        diagnostico: '',
        cie10: '',
        tratamiento: '',
        examenes_auxiliares: '',
        proxima_cita: ''
    });

    useEffect(() => {
        if (id) {
            fetchAppointmentDetails(id);
        }
    }, [id]);

    const fetchAppointmentDetails = async (apptId) => {
        try {
            setLoading(true);
            const response = await appointmentService.getAppointmentById(apptId);
            if (response && response.data) {
                setAppointment(response.data);
            }
        } catch (error) {
            console.error("Error fetching details", error);
            Swal.fire('Error', 'No se pudo cargar la información de la atención', 'error');
            navigate('/dashboard/consultation');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const calculateIMC = () => {
        const p = parseFloat(formData.peso);
        const t = parseFloat(formData.talla);
        if (p > 0 && t > 0) {
            const imcVal = (p / (t * t)).toFixed(2);
            setFormData(prev => ({ ...prev, imc: imcVal }));
        }
    };

    const handleSave = async () => {
        try {
            Swal.fire({
                title: 'Guardando Historia Clínica...',
                allowOutsideClick: false,
                didOpen: () => Swal.showLoading()
            });

            // Here we would call the service to save the record
            // Finalize attention: Update status and exit time
            const payload = {
                ...formData,
                estado: 'Atendida',
                hora_salida: new Date().toTimeString().slice(0, 5)
            };

            await appointmentService.updateAppointment(id, payload);

            Swal.fire({
                icon: 'success',
                title: '¡Guardado!',
                text: 'La historia clínica ha sido registrada correctamente.',
                confirmButtonColor: '#10B981'
            }).then(() => {
                navigate('/dashboard/consultation');
            });

        } catch (error) {
            Swal.fire('Error', 'Hubo un problema al guardar', 'error');
        }
    };

    if (loading) {
        return <div className="loading-container">Cargando Historia Clínica...</div>;
    }

    return (
        <div className="medical-record-container fade-in">
            {/* Header / Patient Info */}
            <div className="record-header">
                <button className="btn-back" onClick={() => navigate('/dashboard/consultation')}>
                    <ArrowLeft size={20} />
                </button>
                <div className="patient-headline">
                    <h1>{appointment?.paciente?.nombres} {appointment?.paciente?.apellido_paterno}</h1>
                    <div className="patient-meta">
                        <span className="meta-tag"><User size={14} /> {appointment?.paciente?.edad || 'N/A'} años</span>
                        <span className="meta-tag"><FileText size={14} /> HC: {appointment?.paciente?.numero_historia}</span>
                        <span className="meta-tag alert"><AlertCircle size={14} /> Seguro: {appointment?.tipo_cobertura}</span>
                    </div>
                </div>
                <div className="header-actions">
                    <button className="btn-primary-save" onClick={handleSave}>
                        <Save size={18} /> Finalizar Atención
                    </button>
                </div>
            </div>

            {/* Content Grid */}
            <div className="record-content">
                {/* Sidebar Navigation */}
                <div className="record-sidebar">
                    <button
                        className={`sidebar-tab ${activeTab === 'consulta' ? 'active' : ''}`}
                        onClick={() => setActiveTab('consulta')}
                    >
                        <Activity size={18} /> Consulta & Anamnesis
                    </button>
                    <button
                        className={`sidebar-tab ${activeTab === 'examen' ? 'active' : ''}`}
                        onClick={() => setActiveTab('examen')}
                    >
                        <User size={18} /> Examen Físico
                    </button>
                    <button
                        className={`sidebar-tab ${activeTab === 'diagnostico' ? 'active' : ''}`}
                        onClick={() => setActiveTab('diagnostico')}
                    >
                        <CheckCircle size={18} /> Diagnóstico & Plan
                    </button>
                </div>

                {/* Form Area */}
                <div className="record-form-area">

                    {/* SECTION: CONSULTA */}
                    {activeTab === 'consulta' && (
                        <div className="form-section fade-in">
                            <h3 className="section-title">Anamnesis</h3>
                            <div className="form-group">
                                <label>Motivo de Consulta</label>
                                <textarea
                                    name="motivo_consulta"
                                    value={formData.motivo_consulta}
                                    onChange={handleInputChange}
                                    placeholder="Describa el motivo principal de la consulta..."
                                    rows="3"
                                />
                            </div>
                            <div className="form-group">
                                <label>Tiempo de Enfermedad</label>
                                <input
                                    type="text"
                                    name="tiempo_enfermedad"
                                    value={formData.tiempo_enfermedad}
                                    onChange={handleInputChange}
                                    placeholder="Ej. 3 días, 2 semanas..."
                                />
                            </div>
                            <div className="form-group">
                                <label>Funciones Biológicas</label>
                                <textarea
                                    name="funciones_biologicas"
                                    value={formData.funciones_biologicas}
                                    onChange={handleInputChange}
                                    placeholder="Apetito, Sed, Sueño, Orina, Deposiciones..."
                                    rows="3"
                                />
                            </div>
                        </div>
                    )}

                    {/* SECTION: EXAMEN FISICO */}
                    {activeTab === 'examen' && (
                        <div className="form-section fade-in">
                            <h3 className="section-title">Signos Vitales y Antropometría</h3>
                            <div className="vitals-grid">
                                <div className="form-group">
                                    <label>P. Arterial (mmHg)</label>
                                    <input type="text" name="presion_arterial" value={formData.presion_arterial} onChange={handleInputChange} placeholder="120/80" />
                                </div>
                                <div className="form-group">
                                    <label>F. Cardíaca (lpm)</label>
                                    <input type="number" name="frecuencia_cardiaca" value={formData.frecuencia_cardiaca} onChange={handleInputChange} />
                                </div>
                                <div className="form-group">
                                    <label>F. Respiratoria (rpm)</label>
                                    <input type="number" name="frecuencia_respiratoria" value={formData.frecuencia_respiratoria} onChange={handleInputChange} />
                                </div>
                                <div className="form-group">
                                    <label>Temp (°C)</label>
                                    <input type="number" name="temperatura" value={formData.temperatura} onChange={handleInputChange} />
                                </div>
                            </div>

                            <div className="vitals-grid" style={{ marginTop: '1rem', borderTop: '1px solid #eee', paddingTop: '1rem' }}>
                                <div className="form-group">
                                    <label>Peso (kg)</label>
                                    <input type="number" name="peso" value={formData.peso} onChange={handleInputChange} onBlur={calculateIMC} />
                                </div>
                                <div className="form-group">
                                    <label>Talla (m)</label>
                                    <input type="number" name="talla" value={formData.talla} onChange={handleInputChange} onBlur={calculateIMC} placeholder="1.70" />
                                </div>
                                <div className="form-group">
                                    <label>IMC <Calculator size={14} /></label>
                                    <input type="text" name="imc" value={formData.imc} readOnly style={{ backgroundColor: '#f3f4f6' }} />
                                </div>
                            </div>

                            <div className="form-group" style={{ marginTop: '1.5rem' }}>
                                <label>Examen Regional / Físico General</label>
                                <textarea
                                    name="examen_regional"
                                    value={formData.examen_regional}
                                    onChange={handleInputChange}
                                    rows="6"
                                    placeholder="Describa los hallazgos del examen físico..."
                                />
                            </div>
                        </div>
                    )}

                    {/* SECTION: DIAGNOSTICO */}
                    {activeTab === 'diagnostico' && (
                        <div className="form-section fade-in">
                            <h3 className="section-title">Diagnóstico y Plan</h3>
                            <div className="form-group">
                                <label>Diagnóstico (CIE-10)</label>
                                <div className="search-input">
                                    <input
                                        type="text"
                                        name="cie10" // This would ideally be an autocomplete
                                        value={formData.cie10}
                                        onChange={handleInputChange}
                                        placeholder="Buscar código CIE-10..."
                                    />
                                </div>
                                <textarea
                                    name="diagnostico"
                                    value={formData.diagnostico}
                                    onChange={handleInputChange}
                                    rows="2"
                                    placeholder="Descripción del diagnóstico..."
                                    style={{ marginTop: '0.5rem' }}
                                />
                            </div>

                            <div className="form-group">
                                <label>Tratamiento / Receta</label>
                                <textarea
                                    name="tratamiento"
                                    value={formData.tratamiento}
                                    onChange={handleInputChange}
                                    rows="4"
                                    placeholder="Medicamentos, dosis y frecuencia..."
                                />
                            </div>

                            <div className="form-group">
                                <label>Exámenes Auxiliares (Laboratorio/Imágenes)</label>
                                <textarea
                                    name="examenes_auxiliares"
                                    value={formData.examenes_auxiliares}
                                    onChange={handleInputChange}
                                    rows="2"
                                    placeholder="Solicitud de exámenes..."
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MedicalRecord;
