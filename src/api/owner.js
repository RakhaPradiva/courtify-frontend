import apiClient, { buildFormData } from "./client";

export const ownerApi = {
	getDashboard(config = {}) {
		return apiClient.get("/owner/dashboard", config);
	},

	getVenues(config = {}) {
		return apiClient.get("/owner/venues", config);
	},

	getVenue(venueId, config = {}) {
		return apiClient.get(`/owner/venues/${venueId}`, config);
	},

	createVenue(payload, config = {}) {
		const formData = buildFormData(payload);
		return apiClient.post("/owner/venues", formData, config);
	},

	updateVenue(venueId, payload, config = {}) {
		// Menggunakan POST + _method=PUT agar PHP memproses multipart/form-data
		const formData = buildFormData(payload, "PUT");
		return apiClient.post(`/owner/venues/${venueId}`, formData, config);
	},

	getVenueCourts(venueId, config = {}) {
		return apiClient.get(`/owner/venues/${venueId}/courts`, config);
	},

	createCourt(payload, config = {}) {
		return apiClient.post("/owner/courts", payload, config);
	},

	updateCourt(courtId, payload, config = {}) {
		return apiClient.put(`/owner/courts/${courtId}`, payload, config);
	},

	deleteCourt(courtId, config = {}) {
		return apiClient.delete(`/owner/courts/${courtId}`, config);
	},

	getCourtPrices(courtId, config = {}) {
		return apiClient.get(`/owner/courts/${courtId}/prices`, config);
	},

	updateCourtPrices(courtId, prices, config = {}) {
		return apiClient.put(`/owner/courts/${courtId}/prices`, { prices }, config);
	},

	getCourtReviews(courtId, config = {}) {
		return apiClient.get(`/owner/courts/${courtId}/reviews`, config);
	},

	getVenueReviews(venueId, params = {}, config = {}) {
		return apiClient.get(`/owner/venues/${venueId}/reviews`, { ...config, params });
	},

	getBookings(params = {}, config = {}) {
		return apiClient.get("/owner/bookings", { ...config, params });
	},

	getRevenue(params = {}, config = {}) {
		return apiClient.get("/owner/revenue", { ...config, params });
	},
};
