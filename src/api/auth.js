import apiClient from "./client";

export const authApi = {
	register(payload, config = {}) {
		return apiClient.post("/register", payload, config);
	},

	login(payload, config = {}) {
		return apiClient.post("/login", payload, config);
	},

	logout(config = {}) {
		return apiClient.post("/logout", {}, config);
	},

	me(config = {}) {
		return apiClient.get("/me", config);
	},

	updateProfile(payload, config = {}) {
		return apiClient.put("/me", payload, config);
	},
};
