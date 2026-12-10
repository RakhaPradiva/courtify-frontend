import { BOOKING_STATUS_META, PAYMENT_STATUS_META } from "./constants";
import { formatSlotRange } from "./format";

const BOOKING_STATUS_ORDER = ["pending", "confirmed", "completed", "cancelled"];

export const BOOKING_STATUS_OPTIONS = [
	{ value: "", label: "Semua status" },
	...BOOKING_STATUS_ORDER.map((value) => ({ value, label: BOOKING_STATUS_META[value].label })),
];

export const getBookingStatusDisplay = (status) => ({
	label: BOOKING_STATUS_META[status]?.label ?? "Tidak diketahui",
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
