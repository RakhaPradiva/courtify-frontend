import apiClient from "./client";

export const paymentsApi = {
	initiatePayment(bookingCode, config = {}) {
		return apiClient.post(`/bookings/${bookingCode}/payment`, {}, config);
	},

	syncPaymentStatus(bookingCode, config = {}) {
		return apiClient.get(`/payments/${bookingCode}/sync`, config);
	},
};
