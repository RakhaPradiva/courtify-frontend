import apiClient from "./client";

export const bookingsApi = {
	createBooking(payload, config = {}) {
		return apiClient.post("/bookings", payload, config);
	},

	getMyBookings(params = {}, config = {}) {
		return apiClient.get("/bookings", { ...config, params });
	},

	getBookingDetail(code, config = {}) {
		return apiClient.get(`/bookings/${code}`, config);
	},

	cancelBooking(code, config = {}) {
		return apiClient.post(`/bookings/${code}/cancel`, {}, config);
	},

	submitReview(code, payload, config = {}) {
		return apiClient.post(`/bookings/${code}/reviews`, payload, config);
	},
};
