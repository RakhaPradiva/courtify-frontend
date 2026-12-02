import apiClient from "./client";

export const catalogApi = {
	getVenues(params = {}, config = {}) {
		return apiClient.get("/venues", { ...config, params });
	},

	getVenueDetail(venueId, config = {}) {
		return apiClient.get(`/venues/${venueId}`, config);
	},

	getVenueReviews(venueId, params, config = {}) {
		return apiClient.get(`/venues/${venueId}/reviews`, { ...config, params });
	},

	getCourtSlots(courtId, date, config = {}) {
		return apiClient.get(`/courts/${courtId}/slots`, {
			...config,
			params: { date },
		});
	},

	getCourtReviews(courtId, config = {}) {
		return apiClient.get(`/courts/${courtId}/reviews`, config);
	},
};
