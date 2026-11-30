import axios from "axios";

export const AUTH_STORAGE_KEY = "courtify_auth";
export const AUTH_EXPIRED_EVENT = "courtify:auth-expired";

export const getStoredAuth = () => {
	try {
		const raw = localStorage.getItem(AUTH_STORAGE_KEY);
		if (!raw) return { token: null, user: null };
		const parsed = JSON.parse(raw);
		return {
			token: parsed?.token ?? null,
			user: parsed?.user ?? null,
		};
	} catch {
		return { token: null, user: null };
	}
};

export const setStoredAuth = ({ token, user }) => {
	localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ token, user }));
};

export const clearStoredAuth = () => {
	localStorage.removeItem(AUTH_STORAGE_KEY);
};

const apiClient = axios.create({
	baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api",
	withCredentials: false,
	headers: {
		Accept: "application/json",
		"Content-Type": "application/json",
	},
});

apiClient.interceptors.request.use(
	(config) => {
		const { token } = getStoredAuth();
		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}

		// Biarkan browser menyetel boundary otomatis saat mengirim FormData
		if (config.data instanceof FormData) {
			delete config.headers["Content-Type"];
		}

		return config;
	},
	(error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
	(response) => response.data,
	(error) => {
		// Request dibatalkan oleh AbortController
		if (axios.isCancel(error) || error.code === "ERR_CANCELED") {
			return Promise.reject({
				isCanceled: true,
				status: 0,
				message: "Permintaan dibatalkan.",
				errors: null,
			});
		}

		const status = error.response?.status ?? 0;
		const payload = error.response?.data ?? {};
		const requestUrl = error.config?.url ?? "";

		// Tangani 401 global kecuali saat percobaan login gagal
		if (status === 401 && !requestUrl.endsWith("/login")) {
			clearStoredAuth();
			window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
		}

		return Promise.reject({
			isCanceled: false,
			status,
			message: payload.message || (status === 0 ? "Tidak dapat terhubung ke server. Periksa koneksi Anda." : "Terjadi kesalahan pada server."),
			errors: payload.errors ?? null,
			raw: payload,
		});
	},
);

/**
 * Mengubah objek JS menjadi FormData yang kompatibel dengan validasi array & boolean Laravel
 */
export const buildFormData = (values, methodOverride = null) => {
	const formData = new FormData();

	if (methodOverride) {
		formData.append("_method", methodOverride);
	}

	Object.entries(values).forEach(([key, value]) => {
		if (value === undefined || value === null || value === "") {
			return;
		}

		if (Array.isArray(value)) {
			value.forEach((item) => {
				formData.append(`${key}[]`, item);
			});
			return;
		}

		if (typeof value === "boolean") {
			formData.append(key, value ? "1" : "0");
			return;
		}

		formData.append(key, value);
	});

	return formData;
};

export default apiClient;
