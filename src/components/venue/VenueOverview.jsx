import { useState } from "react";
import { IoStarSharp } from "react-icons/io5";
import { Link } from "react-router-dom";
import { useBooking } from "../../contexts";
import { catalogApi } from "../../api";
import { Alert } from "../common";
import CourtPicker from "./CourtPicker";
import VenueInformation from "./VenueInformation";
import VenueReviews from "./VenueReviews";
import VenueSchedule from "./VenueSchedule";
import { useApi } from "../../hooks";
import { STORAGE_URL } from "../../lib/constants";
import { formatTimeShort, timeFormat } from "../../lib/format";

const VenueOverview = ({ id }) => {
	const booking = useBooking();
	const [photoFailed, setPhotoFailed] = useState(false);
	const [currentTime] = useState(() => timeFormat.format(Date.now()));
	const [selectedCourtId, setSelectedCourtId] = useState(() => (String(booking.venueId) === id ? booking.courtId : null));
	const { data: venue, loading, error, refetch } = useApi((signal) => catalogApi.getVenueDetail(id, { signal }), [id]);
	const hasHours = Boolean(venue?.open_time && venue?.close_time);
	const opensAt = formatTimeShort(venue?.open_time);
	const closesAt = formatTimeShort(venue?.close_time);
	const isOpen = hasHours && (opensAt <= closesAt ? currentTime >= opensAt && currentTime < closesAt : currentTime >= opensAt || currentTime < closesAt);
	const photoUrl = STORAGE_URL && venue?.venue_photo ? `${STORAGE_URL.replace(/\/$/, "")}/${venue.venue_photo}` : null;
	const courts = venue?.courts;
	const selectedCourt = Array.isArray(courts) ? (courts.find((court) => court.id === selectedCourtId) ?? courts[0]) : null;

	return (
		<section className="mx-auto w-full max-w-7xl px-4 pb-12 pt-4 sm:px-8 lg:px-12">
			<nav className="breadcrumbs mb-2 text-sm text-secondary" aria-label="Jejak navigasi">
				<ul>
					<li>
						<Link to="/">Beranda</Link>
					</li>
					<li>
						<Link to="/venues">Cari Venue</Link>
					</li>
					<li className="min-w-0">
						<span className="truncate font-semibold text-base-content" aria-current="page">
							{!loading && !error && venue ? venue.name : "Detail Venue"}
						</span>
					</li>
				</ul>
			</nav>

			{loading ? (
				<div role="status" aria-label="Memuat detail venue" className="space-y-4">
					<div className="skeleton h-9 w-2/3 max-w-sm" aria-hidden="true" />
					<div className="skeleton aspect-video w-full lg:aspect-2/1 lg:w-2/3" aria-hidden="true" />
				</div>
			) : error || !venue ? (
				<Alert className="error">
					<p className="font-semibold">{error?.status === 404 ? "Venue tidak ditemukan atau sudah tidak aktif." : (error?.message ?? "Respons detail venue tidak valid.")}</p>
					{error?.status !== 404 && (
						<button type="button" className="btn btn-primary btn-sm mt-2" onClick={refetch}>
							Coba lagi
						</button>
					)}
				</Alert>
			) : (
				<>
					<header className="mb-6 flex flex-col items-start gap-3 sm:flex-row sm:justify-between">
						<div className="min-w-0">
							<h1 className="wrap-break-word text-2xl font-bold sm:text-3xl">{venue.name}</h1>
							<div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-secondary">
								{venue.rating != null && venue.total_reviews > 0 ? (
									<p className="flex items-center gap-1.5">
										<IoStarSharp className="text-warning" aria-hidden="true" />
										<span className="sr-only">Rating:</span>
										<strong className="text-base-content">{Number(venue.rating).toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</strong>
										<span>({venue.total_reviews} ulasan)</span>
									</p>
								) : (
									<p>Belum ada ulasan</p>
								)}
								{venue.city?.trim() && <p>{venue.city.trim()}</p>}
							</div>
						</div>
						{hasHours && (
							<span className={`badge h-auto shrink-0 gap-1.5 py-1 ${isOpen ? "badge-soft badge-success text-accent" : "badge-soft badge-neutral"}`}>
								<span className="size-2 rounded-full bg-current" aria-hidden="true" />
								{isOpen ? "Buka sekarang" : "Tutup"}
							</span>
						)}
					</header>

					<div className="grid items-start gap-5 lg:grid-cols-3 lg:grid-rows-[auto_1fr]">
						<div className="min-w-0 lg:col-span-2">
							<figure className="flex aspect-video w-full items-center justify-center overflow-hidden rounded-box border border-base-300 bg-base-300 lg:aspect-2/1">
								{photoUrl && !photoFailed ? (
									<img src={photoUrl} alt={`Foto utama ${venue.name}`} className="size-full object-cover" onError={() => setPhotoFailed(true)} />
								) : (
									<p className="text-sm text-secondary">Foto venue tidak tersedia.</p>
								)}
							</figure>
							<CourtPicker
								courts={courts}
								selectedCourtId={selectedCourt?.id}
								onSelect={(courtId) => {
									if (courtId !== selectedCourt?.id) booking.resetDraft();
									setSelectedCourtId(courtId);
								}}
							/>
						</div>
						{selectedCourt && (
							<div className="min-w-0 lg:col-start-3 lg:row-span-2 lg:row-start-1">
								<VenueSchedule court={selectedCourt} venue={venue} />
							</div>
						)}
						<div className="min-w-0 space-y-4 lg:col-span-2 lg:col-start-1 lg:row-start-2">
							<VenueInformation venue={venue} />
							<VenueReviews venue={venue} />
						</div>
					</div>
				</>
			)}
		</section>
	);
};

export default VenueOverview;
