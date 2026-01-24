import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1';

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

const appointmentService = {
    // Get agenda/appointments
    // Assuming 'agenda' endpoint gives a list for calendar/day view
    getAgenda: async (date) => {
        try {
            const response = await axios.post(`${API_URL}/atenciones/agenda`, { date }, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error fetching agenda:', error);
            throw error;
        }
    },

    // Get list (index) with filters
    getAppointments: async (page = 1, filters = {}) => {
        try {
            const response = await axios.post(`${API_URL}/atenciones`, {
                page,
                ...filters
            }, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error fetching appointments:', error);
            throw error;
        }
    },

    // Create appointment
    createAppointment: async (data) => {
        try {
            const response = await axios.post(`${API_URL}/atenciones/store`, data, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error creating appointment:', error);
            throw error;
        }
    },

    getAppointmentById: async (id) => {
        try {
            const response = await axios.post(`${API_URL}/atenciones/show`, { id }, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error fetching appointment details:', error);
            throw error;
        }
    },

    // Update appointment / medical record
    updateAppointment: async (id, data) => {
        try {
            const response = await axios.post(`${API_URL}/atenciones/update`, { id, ...data }, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error updating appointment:', error);
            throw error;
        }
    }
};

export default appointmentService;
