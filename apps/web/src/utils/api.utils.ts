import axios from "axios"

const BASE_URL = "http://localhost:4000"

const api = axios.create({
	baseURL: BASE_URL,
	headers: {
		"Content-Type": "application/json",
	}
})

api.interceptors.request.use(
	(config) => {
		const token = localStorage.getItem("token")
		if (token) {
			config.headers["Authorization"] = `Bearer ${token}`
		}
		return config
	},
	(error) => {
		return Promise.reject(error)
	}
)

api.interceptors.response.use(
	(response) => response,
	(error) => {
		// Log detalhado do erro do backend
		if (error.response) {
			console.error('Backend Error:', {
				status: error.response.status,
				data: error.response.data,
				url: error.config?.url,
				method: error.config?.method
			});
		}
		return Promise.reject(error);
	}
);

export default api