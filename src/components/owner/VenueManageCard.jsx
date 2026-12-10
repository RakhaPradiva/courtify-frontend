import { Link } from "react-router-dom";
import { FiClock, FiGrid } from "react-icons/fi";
import { formatTimeShort } from "../../lib/format";

const getCourtCountLabel = (count) => (typeof count === "number" ? `${count} lapangan` : "Jumlah lapangan belum tersedia");

const VenueStatusBadge = ({ isActive }) => (
	<span className={`badge badge-sm font-semibold ${isActive ? "badge-soft badge-success" : "badge-soft badge-neutral"}`}>{isActive ? "Aktif" : "Nonaktif"}</span>
);

const VenueManageCard = ({ venue }) => (
	<article className="card card-border border-base-300 bg-base-100 transition-colors hover:border-base-content/20">
		<div className="card-body justify-between gap-6 p-6">
			<div className="space-y-4">
				<div>
					<h2 className="text-base font-bold text-base-content">{venue.name}</h2>
					<p className="mt-1 line-clamp-1 text-xs text-base-content/60" title={`${venue.city} · ${venue.address}`}>
						{venue.city} · {venue.address}
					</p>
				</div>

				<ul className="space-y-2 text-xs text-base-content/70">
					<li className="flex items-center gap-2">
						<FiGrid className="size-4 shrink-0 text-base-content/60" aria-hidden="true" />
						<span>{getCourtCountLabel(venue.courts_count)}</span>
					</li>
					<li className="flex items-center gap-2">
						<FiClock className="size-4 shrink-0 text-base-content/60" aria-hidden="true" />
						<span>
							Jam operasional: {formatTimeShort(venue.open_time)}–{formatTimeShort(venue.close_time)} WIB
						</span>
					</li>
				</ul>

				<div>
					<VenueStatusBadge isActive={venue.is_active} />
				</div>
			</div>

			<div className="card-actions">
				<Link
					to={`/owner/venues/${venue.id}`}
					className="btn btn-outline btn-sm h-9 w-full border-base-300 font-semibold hover:border-base-300 hover:bg-base-200 hover:text-base-content"
				>
					Kelola Venue
				</Link>
			</div>
		</div>
	</article>
);

export default VenueManageCard;
