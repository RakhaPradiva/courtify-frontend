import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { catalogApi } from "../../api";
import { useBooking } from "../../contexts";
import { useApi } from "../../hooks";
import { BOOKING_RULES } from "../../lib/constants";
import { formatRupiah, formatSlotRange, formatTimeShort, getWibDate, timeFormat } from "../../lib/format";
import { Alert } from "../common";

const { MIN_SLOTS, MAX_SLOTS } = BOOKING_RULES;

const SlotPicker = ({ court, date, venue }) => {
	const navigate = useNavigate();
	const booking = useBooking();
	const [selectionMessage, setSelectionMessage] = useState("");
	const {
		data: slots,
		loading,
		error,
		refetch,
	} = useApi(
		async (signal) => {
			const response = await catalogApi.getCourtSlots(court.id, date, { signal });
			if (!Array.isArray(response?.data)) throw new Error("Respons jadwal tidak valid.");
			return response;
		},
		[court.id, date],
	);
	const [clock] = useState(() => {
		const now = new Date();
		return { date: getWibDate(now), time: timeFormat.format(now) };
	});
	const isPast = (slot) => date < clock.date || (date === clock.date && formatTimeShort(slot.start_time) <= clock.time);
	const matchesDraft = booking.courtId === court.id && booking.date === date;
	const selectedSlots = matchesDraft ? booking.selectedSlots : [];
	const selectedIds = matchesDraft ? booking.selectedSlotIds : [];
	const count = selectedSlots.length;
	const total = matchesDraft ? booking.totalPrice : 0;
	const range = count ? formatSlotRange(selectedSlots[0].start_time, selectedSlots.at(-1).end_time) : "";

	const toggleSlot = (slot) => {
		const reason = booking.toggleSlot(slot, {
			venueId: venue.id,
			venueName: venue.name,
			venueAddress: [venue.address?.trim(), venue.city?.trim()].filter(Boolean).join(", "),
			courtId: court.id,
			courtName: court.name,
			courtSurface: court.surface ?? "",
			courtIsIndoor: court.is_indoor ?? null,
			date,
		});
		if (reason === "max_slots_exceeded") {
			setSelectionMessage(`Maksimal ${MAX_SLOTS} slot dapat dipilih.`);
			return;
		}
		if (reason === "non_contiguous") {
			setSelectionMessage("Slot harus berurutan tanpa jeda. Untuk mengurangi pilihan, hapus slot dari awal atau akhir.");
			return;
		}
		setSelectionMessage(reason === "unavailable" ? "Slot tidak tersedia." : "");
	};
	const hasUnavailableSelection = selectedSlots.some((selected) => !slots?.some((slot) => slot.id === selected.id && slot.is_available && !isPast(slot)));

	if (loading) return <div className="skeleton h-32" role="status" aria-label="Memuat jadwal" />;
	if (error)
		return (
			<Alert className="alert-error">
				<p>{error.message}</p>
				<button type="button" className="btn btn-sm mt-2" onClick={refetch}>
					Coba lagi
				</button>
			</Alert>
		);
	if (!slots?.length)
		return (
			<p className="text-sm text-secondary" role="status">
				Belum ada jadwal untuk tanggal ini.
			</p>
		);

	return (
		<>
			<p id="venue-slot-hint" className="text-sm font-semibold">
				Pilih {MIN_SLOTS}– {MAX_SLOTS} slot berurutan
			</p>
			<div className="mt-2 grid grid-cols-2 gap-2 min-[400px]:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3" role="group" aria-labelledby="venue-slot-hint">
				{slots.map((slot) => {
					const past = isPast(slot);
					const available = slot.is_available && !past;
					const selected = selectedIds.includes(slot.id);
					return (
						<button
							key={slot.id}
							type="button"
							aria-pressed={selected}
							disabled={!available && !selected}
							onClick={() => toggleSlot(slot)}
							className={`btn h-auto min-w-0 flex-col gap-0.5 px-1 py-2 text-xs ${selected ? "btn-accent" : "border-base-300 bg-base-100"}`}
						>
							<span className="tabular-nums">
								{selected && <span aria-hidden="true">✓ </span>}
								{formatSlotRange(slot.start_time, slot.end_time, false)}
							</span>
							<span className={available && !selected ? "text-accent" : ""}>{past ? "Lewat" : slot.is_available ? formatRupiah(slot.price) : "Terisi"}</span>
						</button>
					);
				})}
			</div>
			<p role="status" className="text-sm text-error">
				{selectionMessage}
			</p>
			<div className="border-t border-base-300 pt-3">
				<div aria-live="polite">
					<p className="text-xs text-secondary">{count ? `${count} slot dipilih · ${range}` : "Belum ada slot dipilih"}</p>
					{count > 0 && <p className="text-lg font-bold">{formatRupiah(total)}</p>}
				</div>
				{hasUnavailableSelection && (
					<div role="status" className="mt-2 text-sm text-error">
						<p>Salah satu slot tidak lagi tersedia. Pilih ulang jadwal.</p>
						<button type="button" className="btn btn-sm mt-2" onClick={booking.resetDraft}>
							Pilih ulang
						</button>
					</div>
				)}
				<button type="button" className="btn btn-accent mt-3 w-full" disabled={count < MIN_SLOTS || hasUnavailableSelection} onClick={() => navigate(`/book/${court.id}`)}>
					Lanjut Booking
				</button>
			</div>
		</>
	);
};

export default SlotPicker;
