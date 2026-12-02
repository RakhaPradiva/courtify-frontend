import { useState } from "react";
import { IoStarSharp } from "react-icons/io5";
import { Link, useParams } from "react-router-dom";
import { catalogApi } from "../../api";
import { Alert } from "../../components";
import VenueInformation from "../../components/venue/VenueInformation";
import VenueReviews from "../../components/venue/VenueReviews";
import VenueSchedule from "../../components/venue/VenueSchedule";
import { useApi } from "../../hooks";
import { STORAGE_URL } from "../../lib/constants";
import { formatRupiah, formatSlotRange, formatTimeShort, clockFormat } from "../../lib/format";

const CourtPicker = ({ courts, selectedCourtId, onSelect }) => (
	<section className="mt-5" aria-labelledby="court-picker-heading">
		<h2 id="court-picker-heading" className="text-lg font-bold">
			Pilih Lapangan
		</h2>
		{!Array.isArray(courts) ? (
			<Alert variant="error">Daftar lapangan tidak dapat dimuat.</Alert>
		) : courts.length === 0 ? (
			<p className="mt-1 text-sm text-secondary">Belum ada lapangan aktif di venue ini.</p>
		) : (
			<>
				<p id="court-picker-hint" className="mt-1 text-sm text-secondary">
					Pilih lapangan untuk melihat jadwal dan harga slot.
				</p>
				<fieldset className="mt-3 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2" aria-describedby="court-picker-hint">
					<legend className="sr-only">Pilihan lapangan</legend>
					{courts.map((court) => {
						const selected = court.id === selectedCourtId;
						return (
							<label
								key={court.id}
								className={`flex min-w-0 cursor-pointer items-start gap-3 rounded-box border p-3 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent ${selected ? "border-primary bg-primary/10" : "border-base-300 bg-base-100 hover:border-primary"}`}
							>
								<input
									type="radio"
									className="radio radio-primary radio-sm mt-1 shrink-0"
									name="venue-court"
									value={court.id}
									checked={selected}
									onChange={() => onSelect(court.id)}
								/>
								<span className="min-w-0 flex-1">
									<span className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
										<strong className="min-w-0 wrap-break-word text-sm">{court.name}</strong>
										{selected && (
											<span className="badge badge-soft badge-success badge-sm text-accent" aria-hidden="true">
												Dipilih
											</span>
										)}
									</span>
									<span className="mt-1 block wrap-break-word text-xs text-secondary">
										{court.surface?.trim() || "Permukaan belum dicantumkan"} · {court.is_indoor ? "Indoor" : "Outdoor"}
									</span>
									{court.price_from == null ? (
										<span className="mt-1 block text-xs text-secondary">Harga belum tersedia</span>
									) : (
										<span className="mt-1 block text-xs font-semibold text-accent">Mulai {formatRupiah(court.price_from)} / jam</span>
									)}
								</span>
							</label>
						);
					})}
				</fieldset>
			</>
		)}
	</section>
);

const VenueOverview = ({ id }) => {
	const [photoFailed, setPhotoFailed] = useState(false);
	const [currentTime] = useState(() => clockFormat.format(Date.now()));
	const [selectedCourtId, setSelectedCourtId] = useState(null);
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
					<div className="skeleton aspect-16/9 w-full lg:aspect-[2/1] lg:w-2/3" aria-hidden="true" />
				</div>
			) : error || !venue ? (
				<Alert variant="error">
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
								<p>{[venue.address, venue.city].filter(Boolean).join(", ")}</p>
							</div>
						</div>
						{hasHours && (
							<span className={`badge h-auto shrink-0 gap-1.5 py-1 ${isOpen ? "badge-soft badge-success text-accent" : "badge-soft badge-neutral"}`}>
								<span className="size-2 rounded-full bg-current" aria-hidden="true" />
								{isOpen ? "Buka" : "Tutup"} · {formatSlotRange(venue.open_time, venue.close_time)}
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
							<CourtPicker courts={courts} selectedCourtId={selectedCourt?.id} onSelect={setSelectedCourtId} />
						</div>
						{selectedCourt && (
							<div className="min-w-0 lg:col-start-3 lg:row-span-2 lg:row-start-1">
								<VenueSchedule court={selectedCourt} venueName={venue.name} />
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

const DetailVenuePage = () => {
	const { id } = useParams();
	return <VenueOverview key={id} id={id} />;
};

export default DetailVenuePage;
