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

const specialtyService = {
    // Get all specialties (paginated/search) - maps to POST /especialidades per api.php
    getSpecialties: async (page = 1, search = '', perPage = 10) => {
        try {
            const response = await axios.post(`${API_URL}/especialidades`, {
                page,
                search,
                per_page: perPage
            }, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error fetching specialties:', error);
            throw error;
        }
    },

    // Get active specialties (for dropdowns)
    getActiveSpecialties: async () => {
        try {
            const response = await axios.post(`${API_URL}/especialidades/activas`, {}, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error fetching active specialties:', error);
            throw error;
        }
    },

    // Create new specialty
    createSpecialty: async (data) => {
        try {
            const response = await axios.post(`${API_URL}/especialidades`, data, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error creating specialty:', error);
            throw error;
        }
    }
};

export default specialtyService;
