import { useRef, useState } from "react";
import { catalogApi } from "../../api";
import { useApi } from "../../hooks";
import { BOOKING_RULES } from "../../lib/constants";
import { formatDateIndo, formatRupiah, formatSlotRange, formatTimeShort } from "../../lib/format";
import Alert from "../Alert";

const timeFormat = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const { CATALOG_DAYS_AHEAD, MIN_SLOTS, MAX_SLOTS } = BOOKING_RULES;
const getWibDate = (now) => new Date(now.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);

const getDates = () => {
	const today = new Date(`${getWibDate(new Date())}T00:00:00Z`);
	return Array.from({ length: CATALOG_DAYS_AHEAD }, (_, offset) => {
		const date = new Date(today);
		date.setUTCDate(today.getUTCDate() + offset);
		return date.toISOString().slice(0, 10);
	});
};

const BookingSummary = ({ dialogRef, venueName, courtName, date, count, range, total }) => (
	<dialog ref={dialogRef} className="modal" aria-labelledby="booking-summary-title">
		<div className="modal-box">
			<h3 id="booking-summary-title" className="text-lg font-bold">
				Ringkasan Booking
			</h3>
			<p className="mt-2 text-sm text-secondary">Ini hanya ringkasan. Slot belum dipesan atau dikunci.</p>
			<dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
				<dt>Venue</dt>
				<dd className="min-w-0 wrap-break-word font-semibold">{venueName}</dd>
				<dt>Lapangan</dt>
				<dd className="min-w-0 wrap-break-word font-semibold">{courtName}</dd>
				<dt>Tanggal</dt>
				<dd>{formatDateIndo(date)}</dd>
				<dt>Jadwal</dt>
				<dd>
					{range} ({count} slot)
				</dd>
				<dt>Total</dt>
				<dd className="font-bold">{formatRupiah(total)}</dd>
			</dl>
			<form method="dialog" className="modal-action">
				<button className="btn btn-accent">Kembali ke jadwal</button>
			</form>
		</div>
	</dialog>
);

const SlotPicker = ({ court, venueName, date }) => {
	const [selectedIds, setSelectedIds] = useState([]);
	const [selectionMessage, setSelectionMessage] = useState("");
	const dialogRef = useRef(null);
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
	const selectedSlots = slots?.filter((slot) => selectedIds.includes(slot.id)) ?? [];
	const count = selectedSlots.length;
	const total = selectedSlots.reduce((sum, slot) => sum + Number(slot.price), 0);
	const range = count ? formatSlotRange(selectedSlots[0].start_time, selectedSlots.at(-1).end_time) : "";

	const toggleSlot = (id) => {
		const nextSlots = slots.filter((slot) => (slot.id === id) !== selectedIds.includes(slot.id));
		if (nextSlots.length > MAX_SLOTS) {
			setSelectionMessage(`Maksimal ${MAX_SLOTS} slot dapat dipilih.`);
			return;
		}
		if (nextSlots.some((slot, index) => index > 0 && nextSlots[index - 1].end_time !== slot.start_time)) {
			setSelectionMessage("Slot harus berurutan tanpa jeda. Untuk mengurangi pilihan, hapus slot dari awal atau akhir.");
			return;
		}
		setSelectionMessage("");
		setSelectedIds(nextSlots.map((slot) => slot.id));
	};

	if (loading) return <div className="skeleton h-32" role="status" aria-label="Memuat jadwal" />;
	if (error)
		return (
			<Alert variant="error">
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
				Pilih {MIN_SLOTS}–{MAX_SLOTS} slot berurutan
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
							disabled={!available}
							onClick={() => toggleSlot(slot.id)}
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
			<p role="status" className="text-sm text-secondary">
				{selectionMessage}
			</p>
			<div className="border-t border-base-300 pt-3">
				<div aria-live="polite">
					<p className="text-xs text-secondary">{count ? `${count} slot dipilih · ${range}` : "Belum ada slot dipilih"}</p>
					{count > 0 && <p className="text-lg font-bold">{formatRupiah(total)}</p>}
				</div>
				<button type="button" className="btn btn-accent mt-3 w-full" disabled={count < MIN_SLOTS} onClick={() => dialogRef.current.showModal()}>
					Lanjut Booking
				</button>
			</div>
			<BookingSummary dialogRef={dialogRef} venueName={venueName} courtName={court.name} date={date} count={count} range={range} total={total} />
		</>
	);
};

const VenueSchedule = ({ court, venueName }) => {
	const [dates] = useState(getDates);
	const [date, setDate] = useState(() => dates[0]);

	return (
		<section className="min-w-0 rounded-box border border-base-300 bg-base-100" aria-labelledby="venue-schedule-heading">
			<header className="border-b border-base-300 p-4">
				<h2 id="venue-schedule-heading" className="text-lg font-bold">
					Pilih Jadwal
				</h2>
				<p className="mt-1 wrap-break-word text-sm text-secondary">{[court.name, court.surface?.trim(), court.is_indoor ? "Indoor" : "Outdoor"].filter(Boolean).join(" · ")}</p>
			</header>
			<div className="space-y-3 p-4">
				<fieldset className="min-w-0">
					<legend className="text-sm font-semibold">Tanggal bermain</legend>
					<div className="mt-2 flex gap-2 overflow-x-auto pb-2">
						{dates.map((option) => (
							<button
								key={option}
								type="button"
								aria-pressed={date === option}
								aria-label={formatDateIndo(option, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
								className={`btn h-auto min-w-12 flex-col gap-0.5 px-2 py-1.5 focus-visible:outline-offset-[-2px] ${date === option ? "btn-accent" : "bg-base-200"}`}
								onClick={() => setDate(option)}
							>
								<span className="text-xs">{formatDateIndo(option, { weekday: "short" })}</span>
								<span>{option.slice(-2)}</span>
							</button>
						))}
					</div>
				</fieldset>
				<SlotPicker key={`${court.id}:${date}`} court={court} venueName={venueName} date={date} />
			</div>
		</section>
	);
};

export default VenueSchedule;
