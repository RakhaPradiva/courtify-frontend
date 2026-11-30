import apiClient, { buildFormData } from "./client";

export const ownerApplicationsApi = {
	submitApplication(payload, config = {}) {
		const formData = buildFormData(payload);
		return apiClient.post("/owner-applications", formData, config);
	},

	getMyLatestApplication(config = {}) {
		return apiClient.get("/owner-applications/me", config);
	},
};
