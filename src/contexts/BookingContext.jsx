/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { BOOKING_RULES } from "../lib/constants";

const BookingContext = createContext(null);

const INITIAL_DRAFT = {
	venueId: null,
	venueName: "",
	courtId: null,
	courtName: "",
	date: null,
	selectedSlots: [], // Menyimpan objek slot lengkap: { id, start_time, end_time, price }
};

const sortSlotsByStartTime = (slots) => {
	return [...slots].sort((a, b) => a.start_time.localeCompare(b.start_time));
}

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
	const selectContext = useCallback(({ venueId = null, venueName = "", courtId, courtName = "", date }) => {
		setDraft((prev) => {
			if (prev.courtId === courtId && prev.date === date) {
				return {
					...prev,
					venueId: venueId ?? prev.venueId,
					venueName: venueName || prev.venueName,
					courtName: courtName || prev.courtName,
				};
			}

			return {
				venueId,
				venueName,
				courtId,
				courtName,
				date,
				selectedSlots: [],
			};
		});
	}, []);

	/**
	 * Toggle pilihan slot dengan aturan bisnis ketat:
	 * 1. Slot harus berurutan tanpa jeda (jika tidak berurutan, otomatis reset ke slot baru).
	 * 2. Jika membatalkan slot di tengah rangkaian, otomatis reset ke slot tersebut agar tidak tercipta jeda.
	 * 3. Maksimal 4 slot dalam satu transaksi booking.
	 */
	const toggleSlot = useCallback((slot, meta = {}) => {
		if (!slot || slot.is_available === false) {
			return { action: "ignored", reason: "unavailable" };
		}

		let resultMeta = { action: "selected", reason: null };

		setDraft((prev) => {
			const isDifferentContext = (meta.courtId && prev.courtId !== meta.courtId) || (meta.date && prev.date !== meta.date);

			const baseContext = isDifferentContext
				? {
						venueId: meta.venueId ?? null,
						venueName: meta.venueName ?? "",
						courtId: meta.courtId,
						courtName: meta.courtName ?? "",
						date: meta.date,
						selectedSlots: [],
					}
				: prev;

			const exists = baseContext.selectedSlots.some((item) => item.id === slot.id);

			// Kasus 1: Membatalkan pilihan slot yang sudah terpilih
			if (exists) {
				const remaining = sortSlotsByStartTime(baseContext.selectedSlots.filter((item) => item.id !== slot.id));

				// Jika penghapusan membuat sisa slot terputus (misal hapus slot tengah dari 3 slot),
				// reset pilihan hanya ke slot yang baru diklik agar tidak melanggar aturan berurutan
				if (remaining.length > 1 && !areSlotsContiguous(remaining)) {
					resultMeta = { action: "reset_to_single", reason: "non_contiguous_unselect" };
					return {
						...baseContext,
						selectedSlots: [slot],
					};
				}

				resultMeta = { action: "deselected", reason: null };
				return {
					...baseContext,
					selectedSlots: remaining,
				};
			}

			// Kasus 2: Menambah slot baru
			if (baseContext.selectedSlots.length === 0) {
				resultMeta = { action: "selected", reason: null };
				return {
					...baseContext,
					selectedSlots: [slot],
				};
			}

			const candidate = sortSlotsByStartTime([...baseContext.selectedSlots, slot]);

			// Jika slot tidak bersebelahan atau melebihi batas maksimal 4 slot,
			// sesuai DESIGN.md bagian 5.D: otomatis reset pilihan ke slot baru tersebut
			if (!areSlotsContiguous(candidate) || candidate.length > BOOKING_RULES.MAX_SLOTS) {
				resultMeta = {
					action: "reset_to_single",
					reason: candidate.length > BOOKING_RULES.MAX_SLOTS ? "max_slots_exceeded" : "non_contiguous_select",
				};
				return {
					...baseContext,
					selectedSlots: [slot],
				};
			}

			resultMeta = { action: "selected", reason: null };
			return {
				...baseContext,
				selectedSlots: candidate,
			};
		});

		return resultMeta;
	}, []);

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
}
