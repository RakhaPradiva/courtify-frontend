const rupiahFormatter = new Intl.NumberFormat("id-ID", {
	style: "currency",
	currency: "IDR",
	minimumFractionDigits: 0,
	maximumFractionDigits: 0,
});

const thousandFormatter = new Intl.NumberFormat("id-ID", {
	maximumFractionDigits: 0,
});

/**
 * Format bilangan bulat rupiah menjadi "Rp 150.000"
 */
export const formatRupiah = (amount) => {
	if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
		return "Rp 0";
	}
	return rupiahFormatter.format(Math.round(Number(amount)));
};

/**
 * Format digit bilangan bulat menjadi pemisah ribuan Indonesia, misalnya "100.000"
 */
export const formatThousands = (value) => {
	if (value === null || value === undefined) return "";
	const digits = String(value).replace(/\D/g, "");
	if (digits === "") return "";
	return thousandFormatter.format(Number(digits));
};

/**
 * Mengubah string waktu "HH:mm:ss" menjadi "HH:mm"
 */
export const formatTimeShort = (timeString) => {
	if (!timeString || typeof timeString !== "string") return "--:--";
	return timeString.slice(0, 5);
};

/**
 * Menggabungkan jam mulai & selesai menjadi "08:00 – 09:00 WIB"
 */
export const formatSlotRange = (startTime, endTime, withZone = true) => {
	const start = formatTimeShort(startTime);
	const end = formatTimeShort(endTime);
	return withZone ? `${start} – ${end} WIB` : `${start} – ${end}`;
};

/**
 * Format tanggal "YYYY-MM-DD" atau ISO string ke bahasa Indonesia yang mudah dibaca
 */
export const formatDateIndo = (dateInput, options = { day: "numeric", month: "short", year: "numeric" }) => {
	if (!dateInput) return "-";
	const normalized = dateInput.length === 10 ? `${dateInput}T00:00:00` : dateInput;
	const date = new Date(normalized);
	if (Number.isNaN(date.getTime())) return dateInput;
	return new Intl.DateTimeFormat("id-ID", options).format(date);
};

/**
 * Format tanggal & waktu ISO menjadi bahasa Indonesia, termasuk jam.
 */
export const formatDateTimeIndo = (dateInput, options = { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) => {
	if (!dateInput) return "-";
	const date = new Date(dateInput);
	if (Number.isNaN(date.getTime())) return dateInput;
	return new Intl.DateTimeFormat("id-ID", options).format(date);
};

/**
 * Menghasilkan array N hari ke depan mulai hari ini dalam format YYYY-MM-DD (waktu lokal)
 */
export const getUpcomingDates = (days = 14) => {
	const result = [];
	const base = new Date();

	for (let i = 0; i < days; i += 1) {
		const current = new Date(base);
		current.setDate(base.getDate() + i);

		const year = current.getFullYear();
		const month = String(current.getMonth() + 1).padStart(2, "0");
		const day = String(current.getDate()).padStart(2, "0");
		const isoDate = `${year}-${month}-${day}`;

		result.push({
			date: isoDate,
			dayName: i === 0 ? "Hari ini" : new Intl.DateTimeFormat("id-ID", { weekday: "short" }).format(current),
			dayNumber: day,
			monthShort: new Intl.DateTimeFormat("id-ID", { month: "short" }).format(current),
		});
	}

	return result;
};

/**
 * Menghitung sisa waktu menuju expires_at untuk timer lock 15 menit
 */
export const getRemainingCountdown = (expiresAt) => {
	if (!expiresAt) {
		return { isExpired: true, totalSeconds: 0, formatted: "00:00" };
	}

	const diffMs = new Date(expiresAt).getTime() - Date.now();
	if (Number.isNaN(diffMs) || diffMs <= 0) {
		return { isExpired: true, totalSeconds: 0, formatted: "00:00" };
	}

	const totalSeconds = Math.floor(diffMs / 1000);
	const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
	const seconds = String(totalSeconds % 60).padStart(2, "0");

	return {
		isExpired: false,
		totalSeconds,
		formatted: `${minutes}:${seconds}`,
	};
};

/**
 * Mengambil satu atau dua huruf awal nama untuk avatar berbasis inisial
 */
export const getInitials = (name) => {
	const words = String(name || "")
		.trim()
		.split(/\s+/)
		.filter(Boolean);
	if (!words.length) return "?";
	if (words.length === 1) return Array.from(words[0]).slice(0, 2).join("").toUpperCase();
	return `${Array.from(words[0])[0]}${Array.from(words[1])[0]}`.toUpperCase();
};

/**
 * Format waktu saat ini di zona WIB (UTC+7) menjadi "HH:mm"
 * */
export const timeFormat = new Intl.DateTimeFormat("en-GB", {
	timeZone: "Asia/Jakarta",
	hour: "2-digit",
	minute: "2-digit",
	hourCycle: "h23",
});

/**
 * Mengambil tanggal saat ini di zona WIB (UTC+7) dalam format YYYY-MM-DD
 * */
export const getWibDate = (now) => new Date(now.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);

/**
 * Menormalkan tanggal dari API ke YYYY-MM-DD menurut WIB.
 * Menerima "YYYY-MM-DD" apa adanya, atau ISO timestamp yang dikonversi ke WIB
 * agar tanggal main tidak bergeser satu hari.
 */
export const toWibDate = (dateInput) => {
	if (!dateInput) return "";
	if (typeof dateInput === "string" && dateInput.length === 10) return dateInput;
	const date = new Date(dateInput);
	if (Number.isNaN(date.getTime())) return "";
	return getWibDate(date);
};
