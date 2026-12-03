import { Link } from "react-router-dom";
import { formatRupiah, formatSlotRange } from "../../lib/format";

const SelectedSlots = ({ slots, venuePath }) => (
	<section className="card card-border min-w-0 border-base-300 bg-base-100" aria-labelledby="selected-slots-heading">
		<div className="card-body gap-4 p-4 sm:p-5">
			<header className="flex flex-wrap items-center justify-between gap-2">
				<h2 id="selected-slots-heading" className="text-base font-bold">{venuePath ? "Jadwal Terpilih" : "Jadwal Dipesan"}</h2>
				<span className="text-sm text-secondary">{slots.length} slot</span>
			</header>
			<ul className="grid gap-3 sm:grid-cols-2">
				{slots.map((slot) => (
					<li key={slot.id} className="min-w-0 space-y-1 rounded-box border border-accent/30 bg-accent/5 p-3">
						<p className="font-semibold tabular-nums">{formatSlotRange(slot.start_time, slot.end_time)}</p>
						<p className="text-sm font-medium text-accent">{formatRupiah(slot.price)}</p>
					</li>
				))}
			</ul>
			{venuePath && (
				<div>
					<Link to={venuePath} className="link link-accent text-sm font-semibold">Ubah jadwal</Link>
				</div>
			)}
		</div>
	</section>
);

export default SelectedSlots;
