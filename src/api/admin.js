import apiClient from "./client";

export const adminApi = {
	getOwnerApplications(params = {}, config = {}) {
		return apiClient.get("/admin/owner-applications", { ...config, params });
	},

	getOwnerApplicationDetail(applicationId, config = {}) {
		return apiClient.get(`/admin/owner-applications/${applicationId}`, config);
	},

	approveOwnerApplication(applicationId, config = {}) {
		return apiClient.post(`/admin/owner-applications/${applicationId}/approve`, {}, config);
	},

	rejectOwnerApplication(applicationId, adminNote, config = {}) {
		return apiClient.post(`/admin/owner-applications/${applicationId}/reject`, { admin_note: adminNote }, config);
	},

	getUsers(params = {}, config = {}) {
		return apiClient.get("/admin/users", { ...config, params });
	},

	updateUserStatus(userId, status, config = {}) {
		return apiClient.patch(`/admin/users/${userId}`, { status }, config);
	},

	getVenues(params = {}, config = {}) {
		return apiClient.get("/admin/venues", { ...config, params });
	},

	toggleVenueActive(venueId, payload, config = {}) {
		return apiClient.patch(`/admin/venues/${venueId}`, payload, config);
	},
};
