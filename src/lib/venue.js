/**
 * Memecah input fasilitas berpemisah koma menjadi array teks bersih.
 */
export const parseFacilities = (value) =>
	String(value ?? "")
		.split(",")
		.map((item) => item.trim())
		.filter(Boolean);

/**
 * Menormalkan nilai input waktu menjadi format "HH:mm:ss" yang diterima backend.
 */
export const toTimeValue = (value) => {
	if (typeof value !== "string") return "";
	const trimmed = value.trim();
	if (!trimmed) return "";
	return trimmed.length === 5 ? `${trimmed}:00` : trimmed;
};

const getHour = (time) => {
	const match = typeof time === "string" ? /^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.exec(time.trim()) : null;
	return match ? Number(match[1]) : null;
};

/**
 * Menghasilkan daftar jam operasional venue (mis. 8–21 untuk 08:00–22:00).
 */
export const getOperationalHours = (openTime, closeTime) => {
	const openHour = getHour(openTime);
	const closeHour = getHour(closeTime);

	if (openHour === null || closeHour === null || closeHour <= openHour) return [];

	return Array.from({ length: closeHour - openHour }, (_, index) => openHour + index);
};

/**
 * Menyusun payload harga seragam untuk seluruh jam operasional.
 */
export const buildUniformPrices = (hours, price) => hours.map((hour) => ({ hour, price: Number(price) }));
