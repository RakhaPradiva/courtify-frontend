import { Link } from "react-router-dom";
import { FiMapPin } from "react-icons/fi";
import { getVenueStatusMeta, VENUE_STATUSES } from "../../lib/constants";
import { Alert } from "../common";

const RecentVenuesPanel = ({ venues, loading, error, onRetry }) => {
	return (
		<section className="card card-border border-base-300 bg-base-100" aria-labelledby="recent-venues-heading" aria-busy={loading}>
			<div className="card-body gap-4 p-5 sm:p-6">
				<div>
					<h2 id="recent-venues-heading" className="text-lg font-bold">
						Venue Terbaru
					</h2>
					<p className="mt-1 text-sm text-base-content/60">Venue yang baru ditambahkan owner.</p>
				</div>

				{error ? (
					<Alert className="alert-error text-sm">
						<span>{error.message || "Venue gagal dimuat."}</span>
						<button type="button" className="btn btn-sm" onClick={onRetry}>
							Coba lagi
						</button>
					</Alert>
				) : loading ? (
					<div className="divide-y divide-base-200" role="status" aria-label="Memuat venue terbaru">
						{Array.from({ length: 4 }, (_, index) => (
							<div key={index} className="flex items-center justify-between gap-3 py-3.5" aria-hidden="true">
								<div className="min-w-0 flex-1 space-y-2">
									<div className="skeleton h-4 w-36" />
									<div className="skeleton h-3 w-48" />
								</div>
								<div className="skeleton h-5 w-16 shrink-0" />
							</div>
						))}
					</div>
				) : venues.length === 0 ? (
					<div className="flex flex-col items-center px-4 py-8 text-center">
						<span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
							<FiMapPin size={22} aria-hidden="true" />
						</span>
						<h3 className="mt-4 text-base font-bold">Belum ada venue</h3>
						<p className="mt-1 max-w-xs text-sm text-base-content/60">Venue yang didaftarkan owner akan muncul di sini.</p>
					</div>
				) : (
					<ul className="divide-y divide-base-200 border-t border-base-200">
						{venues.map((venue) => {
							const statusMeta = getVenueStatusMeta(venue.is_active ? VENUE_STATUSES.ACTIVE : VENUE_STATUSES.INACTIVE);
							const location = [venue.city, `${venue.courts_count ?? 0} lapangan`].filter(Boolean).join(" · ");

							return (
								<li key={venue.id} className="flex items-start justify-between gap-3 py-3.5">
									<div className="min-w-0">
										<p className="wrap-break-word font-semibold">{venue.name}</p>
										<p className="mt-0.5 wrap-break-word text-xs text-base-content/60">{location}</p>
										<p className="mt-1 wrap-break-word text-xs text-base-content/50">Owner: {venue.owner?.name || "Tidak tersedia"}</p>
									</div>
									<span className={`badge badge-sm shrink-0 font-medium ${statusMeta.badgeClass}`}>{statusMeta.label}</span>
								</li>
							);
						})}
					</ul>
				)}

				{!error && (
					<Link to="/admin/venues" className="btn btn-outline btn-sm w-full">
						Kelola Venue
					</Link>
				)}
			</div>
		</section>
	);
};

export default RecentVenuesPanel;
