import { FiEdit2, FiMapPin, FiPhone } from "react-icons/fi";

const VenueDetailHeader = ({ venue, onEdit }) => {
	const location = [venue.address?.trim(), venue.city?.trim()].filter(Boolean).join(" · ");
	const phone = venue.phone?.trim();
	const facilities = Array.isArray(venue.facilities) ? [...new Set(venue.facilities.filter((facility) => typeof facility === "string").map((facility) => facility.trim()).filter(Boolean))] : [];

	return (
		<section className="card bg-primary text-primary-content shadow-xs" aria-labelledby="venue-detail-heading">
			<div className="card-body flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between lg:px-8">
				<div className="min-w-0 space-y-4">
					<div className="flex flex-wrap items-center gap-3">
						<h1 id="venue-detail-heading" className="text-2xl font-bold tracking-tight">
							{venue.name}
						</h1>
						<span className="badge badge-sm border-transparent bg-white/20 font-semibold text-primary-content">{venue.is_active ? "Aktif" : "Nonaktif"}</span>
					</div>

					<div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-primary-content/85">
						{location && (
							<p className="flex items-center gap-2">
								<FiMapPin aria-hidden="true" />
								{location}
							</p>
						)}
						{phone && (
							<p className="flex items-center gap-2">
								<FiPhone aria-hidden="true" />
								{phone}
							</p>
						)}
					</div>

					<div className="flex flex-wrap items-center gap-2">
						<span className="mr-1 text-xs font-medium text-primary-content/75">Fasilitas</span>
						{facilities.length > 0 ? (
							facilities.map((facility) => (
								<span key={facility} className="badge badge-sm border-transparent bg-base-100 font-semibold text-primary">
									{facility}
								</span>
							))
						) : (
							<span className="text-xs text-primary-content/75">Belum ada fasilitas yang dicantumkan.</span>
						)}
					</div>
				</div>

				{onEdit && (
					<div className="shrink-0">
						<button
							type="button"
							className="btn w-full gap-2 border-transparent bg-base-100 font-semibold text-base-content hover:bg-base-200 md:w-auto"
							onClick={onEdit}
						>
							<FiEdit2 className="size-4 text-base-content/70" aria-hidden="true" />
							Ubah Info Venue
						</button>
					</div>
				)}
			</div>
		</section>
	);
};

export default VenueDetailHeader;
