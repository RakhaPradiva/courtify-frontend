import { z } from "zod";
import { UPLOAD_LIMITS } from "../constants";

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/;

// Input `type="time"` menghasilkan "HH:mm", sedangkan backend mengharapkan "HH:mm:ss"
const normalizeTimeInput = (value) => (typeof value === "string" && /^\d{2}:\d{2}$/.test(value) ? `${value}:00` : value);

const extractFile = (val) => {
	if (val instanceof File) return val;
	if (val instanceof FileList && val.length > 0) return val[0];
	return null;
};

export const ownerApplicationSchema = z.object({
	business_name: z.string().trim().min(1, "Nama usaha wajib diisi.").max(150, "Nama usaha maksimal 150 karakter."),
	venue_address: z.string().trim().min(1, "Alamat calon venue wajib diisi.").max(255, "Alamat maksimal 255 karakter."),
	phone: z
		.string()
		.trim()
		.regex(/^08[0-9]{8,11}$/, "Nomor HP harus diawali 08 dan terdiri dari 10–13 digit."),
	identity: z
		.any()
		.transform(extractFile)
		.refine((file) => file instanceof File, "Berkas identitas atau bukti venue wajib diunggah.")
		.refine((file) => !file || file.size <= UPLOAD_LIMITS.MAX_FILE_SIZE_BYTES, "Ukuran berkas maksimal 2 MB.")
		.refine((file) => !file || UPLOAD_LIMITS.IDENTITY_MIME_TYPES.includes(file.type), "Format berkas harus JPG, PNG, atau PDF."),
	reason: z.string().trim().min(20, "Alasan pengajuan minimal 20 karakter.").max(1000, "Alasan pengajuan maksimal 1000 karakter."),
});

const baseVenueFields = {
	name: z.string().trim().min(1, "Nama venue wajib diisi.").max(150, "Nama venue maksimal 150 karakter."),
	address: z.string().trim().min(1, "Alamat venue wajib diisi.").max(255, "Alamat maksimal 255 karakter."),
	city: z.string().trim().min(1, "Kota wajib diisi.").max(100, "Nama kota maksimal 100 karakter."),
	description: z.string().optional().or(z.literal("")),
	phone: z
		.string()
		.trim()
		.optional()
		.refine((value) => !value || /^08[0-9]{8,11}$/.test(value), "Nomor HP harus diawali 08 dan terdiri dari 10–13 digit."),
	facilities: z.array(z.string()).optional().default([]),
	open_time: z.preprocess(normalizeTimeInput, z.string().regex(timeRegex, "Format jam buka harus HH:mm:ss.")),
	close_time: z.preprocess(normalizeTimeInput, z.string().regex(timeRegex, "Format jam tutup harus HH:mm:ss.")),
};

const validateOperatingHours = (data, ctx) => {
	if (data.open_time && data.close_time && data.close_time <= data.open_time) {
		ctx.addIssue({
			code: z.ZodIssueCode.custom,
			path: ["close_time"],
			message: "Jam tutup harus setelah jam buka.",
		});
	}
};

export const createVenueSchema = z
	.object({
		...baseVenueFields,
		venue_photo: z
			.any()
			.transform(extractFile)
			.refine((file) => file instanceof File, "Foto venue wajib diunggah.")
			.refine((file) => !file || file.size <= UPLOAD_LIMITS.MAX_FILE_SIZE_BYTES, "Ukuran foto maksimal 2 MB.")
			.refine((file) => !file || UPLOAD_LIMITS.VENUE_PHOTO_MIME_TYPES.includes(file.type), "Format foto harus JPG, JPEG, atau PNG."),
	})
	.superRefine(validateOperatingHours);

export const updateVenueSchema = z
	.object({
		...baseVenueFields,
		venue_photo: z
			.any()
			.transform(extractFile)
			.refine((file) => !file || file.size <= UPLOAD_LIMITS.MAX_FILE_SIZE_BYTES, "Ukuran foto maksimal 2 MB.")
			.refine((file) => !file || UPLOAD_LIMITS.VENUE_PHOTO_MIME_TYPES.includes(file.type), "Format foto harus JPG, JPEG, atau PNG.")
			.optional()
			.nullable(),
	})
	.superRefine(validateOperatingHours);

export const courtSchema = z.object({
	venue_id: z.number().int().positive("Venue tidak valid."),
	name: z.string().trim().min(1, "Nama lapangan wajib diisi.").max(100, "Nama lapangan maksimal 100 karakter."),
	surface: z.string().max(50, "Jenis permukaan maksimal 50 karakter.").optional().or(z.literal("")),
	is_indoor: z.boolean().default(true),
	is_active: z.boolean().default(true),
});

export const onboardingCourtSchema = courtSchema.pick({ name: true, surface: true }).extend({
	court_type: z.enum(["indoor", "outdoor"]),
	price: z
		.string()
		.trim()
		.min(1, "Tarif per jam wajib diisi.")
		.regex(/^\d+$/, "Tarif harus berupa angka.")
		.transform((value) => Number(value)),
});

export const updateCourtPricesSchema = z.object({
	prices: z
		.array(
			z.object({
				hour: z.number().int().min(0).max(23),
				price: z.number({ invalid_type_error: "Harga wajib berupa angka." }).int("Harga harus bilangan bulat.").min(0, "Harga tidak boleh negatif."),
			}),
		)
		.min(1, "Minimal satu jam operasional harus memiliki harga."),
});

export const rejectApplicationSchema = z.object({
	admin_note: z.string().trim().min(1, "Catatan penolakan wajib diisi."),
});
