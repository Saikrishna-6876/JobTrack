import axios from 'axios';

const api = axios.create({
    baseURL: "http://127.0.0.1:8000/",
});

// Request Interceptor
api.interceptors.request.use(

    (config) => {

        const token = localStorage.getItem("access");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // Let Axios automatically set the correct Content-Type.
        // JSON requests will be sent as JSON.
        // FormData requests will be sent as multipart/form-data.

        return config;
    },

    (error) => {
        return Promise.reject(error);
    }

);

// Handle expired access tokens
api.interceptors.response.use(

    (response) => {
        return response;
    },

    async (error) => {

        const originalRequest = error.config;

        if (
            error.response?.status === 401 &&
            !originalRequest._retry &&
            !originalRequest.url.includes("api/auth/login/") &&
            !originalRequest.url.includes("api/auth/token/refresh/")
        ) {

            originalRequest._retry = true;

            try {

                const refreshToken = localStorage.getItem("refresh");

                if (!refreshToken) {
                    throw new Error("Refresh token missing");
                }

                const response = await axios.post(
                    "http://127.0.0.1:8000/api/auth/token/refresh/",
                    {
                        refresh: refreshToken
                    }
                );

                const newAccessToken = response.data.access;

                localStorage.setItem("access", newAccessToken);

                originalRequest.headers.Authorization =
                    `Bearer ${newAccessToken}`;

                return api(originalRequest);

            } catch (refreshError) {

                localStorage.removeItem("access");
                localStorage.removeItem("refresh");

                window.location.href = "/login";

                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);

    }

);

export default api;