import { HiOutlineLightningBolt } from "react-icons/hi";
import { IoShieldCheckmarkOutline } from "react-icons/io5";
import {
	MdOutlineAccessTime,
	MdOutlineCalendarToday,
	MdOutlineDashboard,
	MdOutlineFactCheck,
	MdOutlineHome,
	MdOutlinePeopleAlt,
	MdOutlinePersonOutline,
	MdOutlineSupportAgent,
} from "react-icons/md";
import { GiSoccerField } from "react-icons/gi";

export const STORAGE_URL = import.meta.env.VITE_STORAGE_URL;

export const ROLES = {
	CUSTOMER: "customer",
	OWNER: "owner",
	ADMIN: "admin",
};

export const BOOKING_RULES = {
	MIN_SLOTS: 1,
	MAX_SLOTS: 4,
	MAX_NOTES_LENGTH: 255,
	// Dua nilai berikut hanya cadangan; sumber utama `/health` dan `/me`.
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
		label: "Menunggu Pembayaran",
		badgeClass: "badge-soft badge-warning",
	},
	confirmed: {
		label: "Dikonfirmasi",
		badgeClass: "badge-soft badge-success",
	},
	completed: {
		label: "Selesai",
		badgeClass: "badge-soft badge-info",
	},
	cancelled: {
		label: "Dibatalkan",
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

export const APPLICATION_STATUSES = {
	PENDING: "pending",
	APPROVED: "approved",
	REJECTED: "rejected",
};

export const APPLICATION_STATUS_META = {
	[APPLICATION_STATUSES.PENDING]: {
		label: "Menunggu verifikasi",
		badgeClass: "badge-soft badge-warning",
	},
	[APPLICATION_STATUSES.APPROVED]: {
		label: "Disetujui",
		badgeClass: "badge-soft badge-success",
	},
	[APPLICATION_STATUSES.REJECTED]: {
		label: "Ditolak",
		badgeClass: "badge-soft badge-error",
	},
};

export const getApplicationStatusMeta = (status) => APPLICATION_STATUS_META[status] ?? APPLICATION_STATUS_META[APPLICATION_STATUSES.PENDING];

export const USER_ROLE_META = {
	[ROLES.CUSTOMER]: { label: "Customer" },
	[ROLES.OWNER]: { label: "Owner" },
	[ROLES.ADMIN]: { label: "Admin" },
};

export const getUserRoleMeta = (role) => USER_ROLE_META[role] ?? { label: role };

export const USER_STATUSES = {
	ACTIVE: "active",
	SUSPENDED: "suspended",
};

export const USER_STATUS_META = {
	[USER_STATUSES.ACTIVE]: {
		label: "Aktif",
		badgeClass: "badge-soft badge-success",
	},
	[USER_STATUSES.SUSPENDED]: {
		label: "Ditangguhkan",
		badgeClass: "badge-soft badge-warning",
	},
};

export const getUserStatusMeta = (status) => USER_STATUS_META[status] ?? USER_STATUS_META[USER_STATUSES.SUSPENDED];

export const VENUE_STATUSES = {
	ACTIVE: "active",
	INACTIVE: "inactive",
};

export const VENUE_STATUS_META = {
	[VENUE_STATUSES.ACTIVE]: {
		label: "Aktif",
		badgeClass: "badge-soft badge-success",
	},
	[VENUE_STATUSES.INACTIVE]: {
		label: "Nonaktif",
		badgeClass: "badge-soft badge-warning",
	},
};

export const getVenueStatusMeta = (status) => VENUE_STATUS_META[status] ?? VENUE_STATUS_META[VENUE_STATUSES.INACTIVE];

export const FOOTER_LINKS = {
	jelajahi: [
		{ label: "Beranda", href: "/" },
		{ label: "Cari Venue", href: "/venues" },
	],
	informasi: [
		{ label: "Syarat & Ketentuan", href: "/terms" },
		{ label: "Kebijakan Privasi", href: "/privacy" },
	],
};

export const PUBLIC_NAV_LINKS = [
	{ label: "Beranda", href: "/", icon: MdOutlineHome },
	{ label: "Cari Venue", href: "/venues", icon: GiSoccerField },
];

export const OWNER_NAV_LINKS = [
	{
		label: "Dashboard",
		href: "/owner",
		icon: MdOutlineDashboard,
		end: true,
	},
	{
		label: "Kelola Venue",
		href: "/owner/venues",
		icon: GiSoccerField,
	},
	{
		label: "Daftar Booking",
		href: "/owner/bookings",
		icon: MdOutlineCalendarToday,
	},
	{
		label: "Profil",
		href: "/owner/profile",
		icon: MdOutlinePersonOutline,
	},
];

export const ADMIN_NAV_LINKS = [
	{
		label: "Dashboard",
		href: "/admin",
		icon: MdOutlineDashboard,
		end: true,
	},
	{
		label: "Verifikasi Owner",
		href: "/admin/verify",
		icon: MdOutlineFactCheck,
	},
	{
		label: "Kelola Pengguna",
		href: "/admin/users",
		icon: MdOutlinePeopleAlt,
	},
	{
		label: "Kelola Venue",
		href: "/admin/venues",
		icon: GiSoccerField,
	},
];

export const KEY_FEATURES = [
	{
		title: "Booking instan",
		description: "Pilih, pesan, langsung main.",
		icon: HiOutlineLightningBolt,
	},
	{
		title: "Pembayaran aman",
		description: "Transaksi tanpa khawatir.",
		icon: IoShieldCheckmarkOutline,
	},
	{
		title: "Jadwal real-time",
		description: "Atur tanggal dan waktu main.",
		icon: MdOutlineAccessTime,
	},
	{
		title: "Dukungan 24/7",
		description: "Siap bantu kapan saja.",
		icon: MdOutlineSupportAgent,
	},
];

export const BOOKING_STEPS = [
	{
		no: 1,
		title: "Cari venue",
		description: "Bandingkan lokasi dan fasilitas venue.",
	},
	{
		no: 2,
		title: "Pilih jadwal",
		description: "Pilih tanggal dan jam main.",
	},
	{
		no: 3,
		title: "Periksa rincian",
		description: "Cek total sebelum lanjut ke pembayaran.",
	},
	{
		no: 4,
		title: "Konfirmasi",
		description: "Simpan rincian booking, lalu siapkan tim.",
	},
];
