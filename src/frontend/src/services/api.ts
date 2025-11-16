import Cookies from 'js-cookie';
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export class ApiError extends Error {
    constructor(
        message: string,
        public status: number,
        public data: any
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

const getAuthHeaders = (): HeadersInit => {

    const token = Cookies.get('token') || localStorage.getItem('token');

    return {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
    };
};


const handleResponse = async <T>(response: Response): Promise<T | null> => {

    if (response.status === 401) {
        Cookies.remove('token');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        throw new ApiError('Sessão expirada', 401, {});
    }

    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Erro desconhecido' }));
        throw new ApiError(
            error.error || `Erro ${response.status}`,
            response.status,
            error
        );
    }

    // Se for 204 (No Content), retornar null
    if (response.status === 204) {
        return null;
    }

    return response.json();
};

export const api = {
    get: async <T>(endpoint: string, params: Record<string, string> = {}): Promise<T> => {
        const queryString = new URLSearchParams(params).toString();
        const url = `${API_URL}${endpoint}${queryString ? `?${queryString}` : ''}`;
        console.log('GET URL:', url);

        const response = await fetch(url, {
            method: 'GET',
            headers: getAuthHeaders(),
        });

        return handleResponse<T>(response) as Promise<T>;
    },

    post: async <T>(endpoint: string, data: any): Promise<T> => {
        console.log("endpoint: ", endpoint)
        console.log("data", data)
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });

        return handleResponse<T>(response) as Promise<T>;
    },

    patch: async <T>(endpoint: string, data: any): Promise<T> => {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });

        return handleResponse<T>(response) as Promise<T>;
    },

    delete: async (endpoint: string): Promise<null> => {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        });

        return handleResponse<null>(response);
    },
};