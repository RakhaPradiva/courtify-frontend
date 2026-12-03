import { formatDateIndo } from "../../lib/format";

const BookingDetails = ({ venueName, venueAddress, courtName, courtSurface, courtIsIndoor, date }) => {
	const courtType = courtIsIndoor == null ? null : courtIsIndoor ? "Indoor" : "Outdoor";
	const courtInfo = [courtName, courtSurface?.trim(), courtType].filter(Boolean).join(" · ");

	return (
		<section className="card card-border min-w-0 border-base-300 bg-base-100" aria-labelledby="booking-details-heading">
			<div className="card-body gap-4 p-4 sm:p-5">
				<h2 id="booking-details-heading" className="text-sm font-semibold text-secondary">Detail Pesanan</h2>
				<div className="space-y-1">
					<h3 className="wrap-break-word text-lg font-bold">{venueName}</h3>
					<p className="wrap-break-word text-sm text-secondary">{courtInfo}</p>
				</div>
				<dl className="grid gap-3 border-t border-base-300 pt-4 text-sm sm:grid-cols-2">
					<div className="min-w-0">
						<dt className="text-secondary">Tanggal bermain</dt>
						<dd className="mt-1 font-semibold">{formatDateIndo(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</dd>
					</div>
					<div className="min-w-0">
						<dt className="text-secondary">Lokasi venue</dt>
						<dd className="mt-1 wrap-break-word">{venueAddress || "Alamat belum tersedia"}</dd>
					</div>
				</dl>
			</div>
		</section>
	);
};

export default BookingDetails;
