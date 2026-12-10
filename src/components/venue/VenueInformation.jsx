import { SiGooglemaps } from "react-icons/si";
import { formatSlotRange } from "../../lib/format";
import { Link } from "react-router-dom";

const VenueInformation = ({ venue }) => {
	const { description, address, city, facilities, open_time: openTime, close_time: closeTime } = venue;
	const location = [address?.trim(), city?.trim()].filter(Boolean).join(", ");
	const facilityNames = Array.isArray(facilities)
		? [
				...new Set(
					facilities
						.filter((name) => typeof name === "string")
						.map((name) => name.trim())
						.filter(Boolean),
				),
			]
		: [];
	const mapQuery = address?.trim() ? new URLSearchParams({ api: "1", query: location }) : null;

	return (
		<div className="min-w-0 space-y-4 lg:col-span-2 lg:col-start-1 lg:row-start-2">
			<section className="card card-border gap-2 bg-base-100 p-4 sm:p-5" aria-labelledby="venue-about-heading">
				<h2 id="venue-about-heading" className="font-bold">
					Tentang venue
				</h2>
				<p className="wrap-break-word text-sm leading-relaxed whitespace-pre-line text-secondary">{description?.trim() || "Deskripsi venue belum tersedia."}</p>
			</section>

			<section className="card card-border gap-3 bg-base-100 p-4 sm:p-5" aria-labelledby="venue-facilities-heading">
				<h2 id="venue-facilities-heading" className="font-bold">
					Fasilitas
				</h2>
				{facilityNames.length > 0 ? (
					<ul role="list" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
						{facilityNames.map((name) => (
							<li key={name} className="min-w-0 rounded-field border border-base-300 bg-base-200 px-3 py-2 text-sm wrap-break-word">
								{name}
							</li>
						))}
					</ul>
				) : (
					<p className="text-sm text-secondary">Fasilitas belum dicantumkan.</p>
				)}
			</section>

			<section className="card card-border gap-3 bg-base-100 p-4 sm:p-5" aria-labelledby="venue-location-heading">
				<h2 id="venue-location-heading" className="font-bold">
					Lokasi &amp; jam operasional
				</h2>
				<dl className="grid min-w-0 grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-sm">
					<dt className="font-semibold">Alamat</dt>
					<dd className="min-w-0 wrap-break-word text-secondary">{location || "Alamat belum tersedia."}</dd>
					<dt className="font-semibold">Jam buka</dt>
					<dd className="min-w-0 text-secondary">{openTime && closeTime ? formatSlotRange(openTime, closeTime) : "Jam operasional belum tersedia."}</dd>
				</dl>
				{mapQuery && (
					<Link to={`https://www.google.com/maps/search/?${mapQuery}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-accent mt-1 w-full">
						<SiGooglemaps className="size-5" aria-hidden="true" />
						Lihat di Google Maps<span className="sr-only"> (buka di tab baru)</span>
					</Link>
				)}
			</section>
		</div>
	);
};

export default VenueInformation;
