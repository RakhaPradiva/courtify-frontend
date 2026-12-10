import { Link } from "react-router-dom";
import { FiMapPin } from "react-icons/fi";
import { getVenueStatusMeta, VENUE_STATUSES } from "../../lib/constants";
import { EmptyState, ErrorState, Skeleton } from "../common";

const RecentVenuesPanel = ({ venues, loading, error, onRetry }) => {
	return (
		<section className="card card-border border-base-300 bg-base-100" aria-labelledby="recent-venues-heading" aria-busy={loading}>
			<div className="card-body gap-4 p-5 sm:p-6">
				<div>
					<h2 id="recent-venues-heading" className="text-lg font-bold">
						Venue terbaru
					</h2>
					<p className="mt-1 text-sm text-base-content/60">Venue yang baru ditambahkan owner.</p>
				</div>

				{error ? (
					<ErrorState error={error} onRetry={onRetry} size="sm" title="Venue gagal dimuat" description={error.message || "Daftar venue terbaru belum bisa ditampilkan."} />
				) : loading ? (
					<div className="divide-y divide-base-200" role="status" aria-busy="true" aria-label="Memuat venue terbaru">
						{Array.from({ length: 4 }, (_, index) => (
							<div key={index} className="flex items-center justify-between gap-3 py-3.5" aria-hidden="true">
								<div className="min-w-0 flex-1 space-y-2">
									<Skeleton className="h-4 w-36 rounded-field" />
									<Skeleton className="h-3 w-48 rounded-field" />
								</div>
								<Skeleton className="h-5 w-16 shrink-0 rounded-field" />
							</div>
						))}
					</div>
				) : venues.length === 0 ? (
					<EmptyState icon={FiMapPin} title="Belum ada venue" description="Venue yang didaftarkan owner muncul di sini." compact />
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
										<p className="mt-1 wrap-break-word text-xs text-base-content/60">Pemilik: {venue.owner?.name || "Tidak tersedia"}</p>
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
