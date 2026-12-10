import { z } from "zod";

export const loginSchema = z.object({
	email: z.string().trim().min(1, "Email wajib diisi.").email("Format email tidak valid."),
	password: z.string().min(1, "Password wajib diisi."),
});

export const updateProfileSchema = z.object({
	name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(100, "Nama maksimal 100 karakter."),
	email: z.string().trim().min(1, "Email wajib diisi.").max(150, "Email maksimal 150 karakter.").email("Format email tidak valid."),
	phone: z
		.string()
		.trim()
		.optional()
		.refine((value) => !value || /^08[0-9]{8,11}$/.test(value), "Nomor HP harus diawali 08 dan terdiri dari 10–13 digit."),
});

export const registerSchema = z
	.object({
		name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(100, "Nama maksimal 100 karakter."),
		email: z.string().trim().min(1, "Email wajib diisi.").max(150, "Email maksimal 150 karakter.").email("Format email tidak valid."),
		phone: z
			.string()
			.trim()
			.optional()
			.refine((value) => !value || /^08[0-9]{8,11}$/.test(value), "Nomor HP harus diawali 08 dan terdiri dari 10–13 digit."),
		password: z.string().min(8, "Password minimal 8 karakter."),
		password_confirmation: z.string().min(1, "Konfirmasi password wajib diisi."),
		agree: z.boolean().refine((value) => value === true, "Persetujuan Syarat & Ketentuan wajib dicentang."),
	})
	.refine((values) => values.password === values.password_confirmation, {
		message: "Konfirmasi password tidak cocok.",
		path: ["password_confirmation"],
	});
