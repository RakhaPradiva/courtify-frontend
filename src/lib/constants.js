export const ROLES = {
	CUSTOMER: "customer",
	OWNER: "owner",
	ADMIN: "admin",
};

export const BOOKING_RULES = {
	MIN_SLOTS: 1,
	MAX_SLOTS: 4,
	MAX_PENDING_BOOKINGS: 3,
	LOCK_MINUTES: 15,
	CATALOG_DAYS_AHEAD: 14,
};

export const UPLOAD_LIMITS = {
	MAX_FILE_SIZE_BYTES: 2 * 1024 * 1024, // 2 MB
	IDENTITY_MIME_TYPES: ["image/jpeg", "image/png", "application/pdf"],
	VENUE_PHOTO_MIME_TYPES: ["image/jpeg", "image/png"],
};

export const BOOKING_STATUS_META = {
	pending: {
		label: "Pending (15m)",
		badgeClass: "badge-soft badge-warning",
	},
	confirmed: {
		label: "Confirmed · Paid",
		badgeClass: "badge-soft badge-success",
	},
	completed: {
		label: "Completed",
		badgeClass: "badge-soft badge-info",
	},
	cancelled: {
		label: "Cancelled / Expired",
		badgeClass: "badge-soft badge-error",
	},
};

export const PAYMENT_STATUS_META = {
	unpaid: {
		label: "Belum Dibayar",
		badgeClass: "badge-soft badge-warning",
	},
	pending: {
		label: "Menunggu Pembayaran",
		badgeClass: "badge-soft badge-warning",
	},
	paid: {
		label: "Lunas",
		badgeClass: "badge-soft badge-success",
	},
	failed: {
		label: "Gagal / Kedaluwarsa",
		badgeClass: "badge-soft badge-error",
	},
	refunded: {
		label: "Dana Dikembalikan",
		badgeClass: "badge-soft badge-info",
	},
};

export const APPLICATION_STATUS_META = {
	pending: {
		label: "Menunggu Verifikasi",
		badgeClass: "badge-soft badge-warning",
	},
	approved: {
		label: "Disetujui",
		badgeClass: "badge-soft badge-success",
	},
	rejected: {
		label: "Ditolak",
		badgeClass: "badge-soft badge-error",
	},
};
