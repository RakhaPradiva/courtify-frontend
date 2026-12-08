import { BOOKING_STATUS_META, PAYMENT_STATUS_META } from "./constants";
import { formatSlotRange } from "./format";

const BOOKING_STATUS_LABELS = {
	pending: "Menunggu bayar",
	confirmed: "Dikonfirmasi",
	completed: "Selesai",
	cancelled: "Dibatalkan",
};

export const BOOKING_STATUS_OPTIONS = [
	{ value: "", label: "Semua status" },
	{ value: "pending", label: BOOKING_STATUS_LABELS.pending },
	{ value: "confirmed", label: BOOKING_STATUS_LABELS.confirmed },
	{ value: "completed", label: BOOKING_STATUS_LABELS.completed },
	{ value: "cancelled", label: BOOKING_STATUS_LABELS.cancelled },
];

export const getBookingStatusDisplay = (status) => ({
	label: BOOKING_STATUS_LABELS[status] ?? BOOKING_STATUS_META[status]?.label ?? "Tidak diketahui",
	badgeClass: BOOKING_STATUS_META[status]?.badgeClass ?? "badge-soft badge-neutral",
});

export const getPaymentStatusDisplay = (status) => ({
	label: PAYMENT_STATUS_META[status]?.label ?? "Tidak diketahui",
	badgeClass: PAYMENT_STATUS_META[status]?.badgeClass ?? "badge-soft badge-neutral",
});

/**
 * Mengambil seluruh slot booking yang masih aktif, terurut berdasarkan jam mulai.
 */
export const getBookingSlots = (booking) =>
	(booking?.booking_slots ?? [])
		.map(({ slot }) => slot)
		.filter(Boolean)
		.sort((first, second) => first.start_time.localeCompare(second.start_time));

/**
 * Rentang jam main dari slot pertama sampai terakhir, misal "08:00 – 10:00".
 */
export const getBookingScheduleRange = (booking) => {
	const slots = getBookingSlots(booking);
	if (!slots.length) return null;

	return formatSlotRange(slots[0].start_time, slots.at(-1).end_time, false);
};
