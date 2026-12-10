import apiClient from "./client";

export const healthApi = {
	get(config = {}) {
		return apiClient.get("/health", config);
	},
};
