import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let redirectionSessionEnCours = false;

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || '';
    const sessionInvalide = status === 401
      || (status === 403 && /token invalide|token.*expir|token manquant/i.test(message));

    if (sessionInvalide && localStorage.getItem('token') && !redirectionSessionEnCours) {
      redirectionSessionEnCours = true;
      const returnTo = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.replace(`/login?session=expired&returnTo=${encodeURIComponent(returnTo)}`);
    }

    return Promise.reject(error);
  },
);

export default api;
