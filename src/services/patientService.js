import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1'; // Actualizado según ApiDog

const getConfig = () => {
    const token = localStorage.getItem('token');
    return {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        }
    };
};

const patientService = {
    // Listar pacientes (paginado y filtros)
    getPatients: async (page = 1, search = '', perPage = 10, filters = {}) => {
        try {
            // El backend espera POST para listar
            const response = await axios.post(`${API_URL}/pacientes`, {
                page,
                search,
                per_page: perPage,
                ...filters
            }, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error fetching patients:', error);
            throw error;
        }
    },

    // Crear paciente
    createPatient: async (patientData) => {
        try {
            const response = await axios.post(`${API_URL}/pacientes/store`, patientData, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error creating patient:', error);
            throw error;
        }
    },

    // Actualizar paciente
    updatePatient: async (patientData) => {
        try {
            const response = await axios.post(`${API_URL}/pacientes/update`, patientData, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error updating patient:', error);
            throw error;
        }
    },

    // Eliminar paciente
    deletePatient: async (id) => {
        try {
            const response = await axios.post(`${API_URL}/pacientes/destroy`, { id }, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error deleting patient:', error);
            throw error;
        }
    },

    // Obtener todos los pacientes activos (para selectores)
    getActivePatients: async () => {
        try {
            const response = await axios.post(`${API_URL}/pacientes/activos`, {}, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error fetching active patients:', error);
            throw error;
        }
    }
};

export default patientService;
