/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { BOOKING_RULES } from "../lib/constants";

const BookingContext = createContext(null);

const INITIAL_DRAFT = {
	venueId: null,
	venueName: "",
	venueAddress: "",
	courtId: null,
	courtName: "",
	courtSurface: "",
	courtIsIndoor: null,
	date: null,
	selectedSlots: [], // Menyimpan objek slot lengkap: { id, start_time, end_time, price }
};

const sortSlotsByStartTime = (slots) => {
	return [...slots].sort((a, b) => a.start_time.localeCompare(b.start_time));
};

/**
 * Memeriksa apakah daftar slot yang sudah terurut memiliki jeda waktu
 */
const areSlotsContiguous = (sortedSlots) => {
	for (let i = 0; i < sortedSlots.length - 1; i += 1) {
		if (sortedSlots[i].end_time !== sortedSlots[i + 1].start_time) {
			return false;
		}
	}
	return true;
};

export const BookingProvider = ({ children }) => {
	const [draft, setDraft] = useState(INITIAL_DRAFT);

	/**
	 * Menyetel konteks lapangan & tanggal aktif (mereset pilihan jika lapangan/tanggal berubah)
	 */
	const selectContext = useCallback(({ venueId = null, venueName = "", venueAddress = "", courtId, courtName = "", courtSurface = "", courtIsIndoor = null, date }) => {
		setDraft((prev) => {
			if (prev.courtId === courtId && prev.date === date) {
				return {
					...prev,
					venueId: venueId ?? prev.venueId,
					venueName: venueName || prev.venueName,
					venueAddress: venueAddress || prev.venueAddress,
					courtName: courtName || prev.courtName,
					courtSurface: courtSurface || prev.courtSurface,
					courtIsIndoor: courtIsIndoor ?? prev.courtIsIndoor,
				};
			}

			return {
				venueId,
				venueName,
				venueAddress,
				courtId,
				courtName,
				courtSurface,
				courtIsIndoor,
				date,
				selectedSlots: [],
			};
		});
	}, []);

	const toggleSlot = useCallback(
		(slot, meta) => {
			const currentSlots = draft.courtId === meta.courtId && draft.date === meta.date ? draft.selectedSlots : [];
			const exists = currentSlots.some((item) => item.id === slot.id);
			if (!exists && !slot.is_available) return "unavailable";

			const nextSlots = sortSlotsByStartTime(exists ? currentSlots.filter((item) => item.id !== slot.id) : [...currentSlots, slot]);
			if (nextSlots.length > BOOKING_RULES.MAX_SLOTS) return "max_slots_exceeded";
			if (!areSlotsContiguous(nextSlots)) return "non_contiguous";

			setDraft({ ...meta, selectedSlots: nextSlots });
			return null;
		},
		[draft],
	);

	const resetDraft = useCallback(() => {
		setDraft(INITIAL_DRAFT);
	}, []);

	const value = useMemo(() => {
		const selectedSlotIds = draft.selectedSlots.map((slot) => slot.id);
		const totalPrice = draft.selectedSlots.reduce((sum, slot) => sum + Number(slot.price || 0), 0);

		return {
			...draft,
			selectedSlotIds,
			totalPrice,
			slotCount: draft.selectedSlots.length,
			hasSelection: draft.selectedSlots.length > 0,
			selectContext,
			toggleSlot,
			resetDraft,
		};
	}, [draft, selectContext, toggleSlot, resetDraft]);

	return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
};

export const useBooking = () => {
	const context = useContext(BookingContext);
	if (!context) {
		throw new Error("useBooking harus digunakan di dalam BookingProvider.");
	}
	return context;
};
