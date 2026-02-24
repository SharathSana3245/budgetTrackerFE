import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:4000/api",
  withCredentials: true, // 🔥 REQUIRED for cookies
});

export default api;

// api.interceptors.response.use(
//   (res) => res,
//   async (err) => {
//     const originalRequest = err.config;

//     if (err.response?.status === 401 && !originalRequest._retry) {
//       originalRequest._retry = true;

//       try {
//         const res = await api.post("/refresh");
//         const newAccessToken = res.data.accessToken;

//         originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

//         return api(originalRequest);
//       } catch {
//         return Promise.reject(err);
//       }
//     }

//     return Promise.reject(err);
//   },
// );
