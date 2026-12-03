import { z } from "zod";
import { BOOKING_RULES } from "../constants";

export const storeBookingSchema = z.object({
	court_id: z.number().int().positive("Lapangan tidak valid."),
	slot_ids: z
		.array(z.number().int().positive())
		.min(BOOKING_RULES.MIN_SLOTS, `Pilih minimal ${BOOKING_RULES.MIN_SLOTS} slot.`)
		.max(BOOKING_RULES.MAX_SLOTS, `Maksimal ${BOOKING_RULES.MAX_SLOTS} slot dalam satu booking.`),
	notes: z.string().max(BOOKING_RULES.MAX_NOTES_LENGTH, `Catatan maksimal ${BOOKING_RULES.MAX_NOTES_LENGTH} karakter.`).optional(),
});

export const storeReviewSchema = z.object({
	rating: z.number({ invalid_type_error: "Rating wajib dipilih." }).int().min(1, "Rating minimal 1 bintang.").max(5, "Rating maksimal 5 bintang."),
	comment: z.string().max(500, "Ulasan maksimal 500 karakter.").optional().or(z.literal("")),
});
