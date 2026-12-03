import { useId, useState } from "react";
import { BOOKING_RULES } from "../../lib/constants";

const BookingNotes = () => {
	const inputId = useId();
	const [notes, setNotes] = useState("");
	const limit = BOOKING_RULES.MAX_NOTES_LENGTH;

	return (
		<section className="card card-border min-w-0 border-base-300 bg-base-100" aria-labelledby={`${inputId}-heading`}>
			<div className="card-body gap-2 p-4 sm:p-5">
				<h2 id={`${inputId}-heading`} className="text-base font-bold">
					<label htmlFor={inputId}>
						Catatan untuk venue <span className="text-sm font-normal text-secondary">(opsional)</span>
					</label>
				</h2>
				<textarea
					id={inputId}
					name="notes"
					className="textarea w-full resize-y"
					rows={3}
					placeholder="Contoh: Kami membawa bola sendiri."
					maxLength={limit}
					aria-describedby={`${inputId}-limit`}
					value={notes}
					onChange={(event) => setNotes(event.target.value)}
				/>
				<span id={`${inputId}-limit`} className="sr-only">
					Maksimal {limit} karakter.
				</span>
				<span className="self-end text-xs text-secondary tabular-nums" aria-hidden="true">
					{notes.length} / {limit}
				</span>
			</div>
		</section>
	);
};

export default BookingNotes;
