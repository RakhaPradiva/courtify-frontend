import { useState } from "react";
import { useBooking } from "../../contexts";
import { BOOKING_RULES } from "../../lib/constants";
import { formatDateIndo, getWibDate } from "../../lib/format";
import SlotPicker from "./SlotPicker";

const getDates = () => {
	const today = new Date(`${getWibDate(new Date())}T00:00:00Z`);
	return Array.from({ length: BOOKING_RULES.CATALOG_DAYS_AHEAD }, (_, offset) => {
		const date = new Date(today);
		date.setUTCDate(today.getUTCDate() + offset);
		return date.toISOString().slice(0, 10);
	});
};

const VenueSchedule = ({ court, venue }) => {
	const booking = useBooking();
	const [dates] = useState(getDates);
	const [date, setDate] = useState(() => booking.courtId === court.id && dates.includes(booking.date) ? booking.date : dates[0]);

	return (
		<section className="min-w-0 rounded-box border border-base-300 bg-base-100" aria-labelledby="venue-schedule-heading">
			<header className="border-b border-base-300 p-4">
				<h2 id="venue-schedule-heading" className="text-lg font-bold">
					Pilih jadwal
				</h2>
				<p className="mt-1 wrap-break-word text-sm text-secondary">{court.name}</p>
			</header>
			<div className="space-y-3 p-4">
				<fieldset className="min-w-0">
					<legend className="text-sm font-semibold">Tanggal bermain</legend>
					<div className="relative mt-2 flex gap-2 overflow-x-auto pb-2">
						{dates.map((option) => (
							<button
								key={option}
								type="button"
								aria-pressed={date === option}
								className={`btn h-auto min-w-12 flex-col gap-0.5 px-2 py-1.5 focus-visible:-outline-offset-2 ${date === option ? "btn-accent" : "bg-base-200"}`}
								onClick={() => {
									if (option !== date) booking.resetDraft();
									setDate(option);
								}}
							>
								<span className="sr-only">{formatDateIndo(option, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
								<span className="text-xs" aria-hidden="true">
									{formatDateIndo(option, { weekday: "short" })}
								</span>
								<span aria-hidden="true">{option.slice(-2)}</span>
							</button>
						))}
					</div>
				</fieldset>
				<SlotPicker key={`${court.id}:${date}`} court={court} date={date} venue={venue} />
			</div>
		</section>
	);
};

export default VenueSchedule;
