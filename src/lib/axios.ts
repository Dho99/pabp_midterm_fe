import axios from "axios";

// ============================================================
// Custom Axios Instance — SIMAK Lite
// ============================================================
// Rules:
// 1. withCredentials: true (HttpOnly cookie JWT)
// 2. POST/PUT/DELETE payloads wrapped in { data: {...} }
// 3. PUT/DELETE identifiers sent in body, not URL params
// ============================================================

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api/v1";

const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

// ---- Refresh Token Interceptor ----
let isRefreshing = false;
let failedQueue: Array<{
    resolve: (value?: unknown) => void;
    reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown | null) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve();
        }
    });
    failedQueue = [];
};

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        if (error.response.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                }).then(() => axios(originalRequest));
            }

            originalRequest._retry = true;
            isRefreshing = true;

            return new Promise((resolve, reject) => {
                axios
                    .get("/refresh")
                    .then(() => {
                        processQueue(null);
                        resolve(axios(originalRequest));
                    })
                    .catch((err) => {
                        processQueue(err);
                        reject(err);
                    })
                    .finally(() => {
                        isRefreshing = false;
                    });
            });
        }
        return Promise.reject(error);
    },
);

// api.interceptors.response.use(
//     (response) => response,
//     async (error) => {
//         const originalRequest = error.config;

//         // If 401 and not already retrying and not a refresh/login request
//         if (
//             error.response?.status === 401 &&
//             !originalRequest._retry &&
//             !originalRequest.url?.includes("/auth/refresh") &&
//             !originalRequest.url?.includes("/auth/login")
//         ) {
//             if (isRefreshing) {
//                 // Queue requests while refreshing
//                 return new Promise((resolve, reject) => {
//                     failedQueue.push({ resolve, reject });
//                 }).then(() => api(originalRequest));
//             }

//             originalRequest._retry = true;
//             isRefreshing = true;

//             try {
//                 await axios.get(`${API_BASE_URL}/auth/refresh`, {
//                     withCredentials: true,
//                 });
//                 processQueue(null);
//                 return api(originalRequest);
//             } catch (refreshError) {
//                 processQueue(refreshError);
//                 // Redirect to login on refresh failure
//                 window.location.href = "/login";
//                 return Promise.reject(refreshError);
//             } finally {
//                 isRefreshing = false;
//             }
//         }

//         return Promise.reject(error);
//     },
// );

export default api;
