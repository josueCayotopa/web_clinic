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

const userService = {
    // Listar usuarios (paginado y filtros)
    getUsers: async (page = 1, search = '', perPage = 10) => {
        try {
            // CORRECCIÓN: El backend define Route::post('/users') en api.php
            // Los parámetros deben ir en el body, no en params
            const response = await axios.post(`${API_URL}/users`, {
                page,
                search,
                per_page: perPage
            }, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error fetching users:', error);
            throw error;
        }
    },

    // Crear usuario
    createUser: async (userData) => {
        try {
            const response = await axios.post(`${API_URL}/users/create`, userData, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error creating user:', error);
            throw error;
        }
    },

    // Detalle de usuario
    getUser: async (id) => {
        try {
            // BACKEND REQUIERE POST con body { id }
            const response = await axios.post(`${API_URL}/users/detail`, { id }, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error fetching user detail:', error);
            throw error;
        }
    },

    // Actualizar usuario
    updateUser: async (userData) => {
        try {
            // BACKEND REQUIERE POST
            const response = await axios.post(`${API_URL}/users/update`, userData, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error updating user:', error);
            throw error;
        }
    },

    // Cambiar estado
    changeStatus: async (id) => {
        try {
            // BACKEND REQUIERE POST
            const response = await axios.post(`${API_URL}/users/change-status`, { id }, getConfig());
            return response.data;
        } catch (error) {
            console.error('Error changing user status:', error);
            throw error;
        }
    }
};

export default userService;
