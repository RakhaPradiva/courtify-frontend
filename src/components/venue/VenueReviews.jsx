import { useState } from "react";
import { IoStarSharp } from "react-icons/io5";
import { catalogApi } from "../../api";
import { useApi } from "../../hooks";
import { formatDateIndo } from "../../lib/format";
import Alert from "../Alert";

const formatRating = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const ReviewList = ({ venueId, page, expanded }) => {
	const { data: reviews, loading, error, refetch } = useApi(async (signal) => {
		const response = await catalogApi.getVenueReviews(venueId, { page, per_page: expanded ? 10 : 2 }, { signal });
		if (!Array.isArray(response?.data)) throw new Error("Respons ulasan tidak valid.");
		return response;
	}, [venueId, page, expanded]);

	if (loading) return <div className="skeleton h-20" role="status" aria-label="Memuat ulasan" />;
	if (error) return (
		<Alert variant="error">
			<p>{error.message}</p>
			<button type="button" className="btn btn-sm mt-2" onClick={refetch}>Coba lagi</button>
		</Alert>
	);
	if (reviews.length === 0) return <p className="text-sm text-secondary">Tidak ada ulasan di halaman ini.</p>;

	return (
		<ul role="list" className="divide-y divide-base-300 border-t border-base-300">
			{reviews.map((review) => {
				const name = review.user_name?.trim() || "Pengguna Courtify";
				const initials = name.split(/\s+/).slice(0, 2).map((word) => Array.from(word)[0]).join("").toUpperCase();
				return (
					<li key={review.id} className="flex min-w-0 gap-3 py-3">
						<span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-accent" aria-hidden="true">{initials}</span>
						<div className="min-w-0 flex-1">
							<div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
								<h3 className="min-w-0 wrap-break-word text-sm font-semibold">{name}</h3>
								<span className="inline-flex items-center gap-1 text-sm font-semibold"><IoStarSharp className="text-warning" aria-hidden="true" /><span className="sr-only">Rating: </span>{review.rating}/5</span>
							</div>
							<p className="mt-0.5 wrap-break-word text-xs text-secondary">{[review.court_name, formatDateIndo(review.created_at)].filter(Boolean).join(" · ")}</p>
							{review.comment?.trim() && <p className="mt-2 wrap-break-word whitespace-pre-line text-sm text-secondary">{review.comment}</p>}
						</div>
					</li>
				);
			})}
		</ul>
	);
};

const VenueReviews = ({ venue }) => {
	const [expanded, setExpanded] = useState(false);
	const [page, setPage] = useState(1);
	const total = venue.total_reviews;
	const lastPage = Math.ceil(total / 10);

	return (
		<section className="card card-border gap-3 bg-base-100 p-4 sm:p-5" aria-labelledby="venue-reviews-heading">
			<h2 id="venue-reviews-heading" className="font-bold">Ulasan</h2>
			{total > 0 ? (
				<>
					<div>
						<p className="flex items-center gap-2 text-2xl font-bold"><IoStarSharp className="size-5 text-warning" aria-hidden="true" /><span className="sr-only">Rating venue: </span>{formatRating.format(venue.rating)}<span className="text-sm font-normal text-secondary">/ 5</span></p>
						<p className="text-sm text-secondary">Dari {total} ulasan</p>
					</div>
					<div id="venue-review-list">
						<ReviewList key={`${expanded}:${page}`} venueId={venue.id} page={page} expanded={expanded} />
					</div>
					{expanded && lastPage > 1 && (
						<nav className="flex flex-wrap items-center justify-between gap-2" aria-label="Halaman ulasan">
							<button type="button" className="btn btn-sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Sebelumnya</button>
							<span className="text-sm text-secondary" aria-live="polite">Halaman {page} dari {lastPage}</span>
							<button type="button" className="btn btn-sm" disabled={page === lastPage} onClick={() => setPage(page + 1)}>Berikutnya</button>
						</nav>
					)}
					{total > 2 && (
						<button type="button" className="btn btn-outline btn-accent w-full" aria-expanded={expanded} aria-controls="venue-review-list" onClick={() => { setPage(1); setExpanded(!expanded); }}>
							{expanded ? "Tampilkan ulasan terbaru saja" : `Lihat semua ${total} ulasan`}
						</button>
					)}
				</>
			) : <p className="text-sm text-secondary">Belum ada ulasan untuk venue ini.</p>}
		</section>
	);
};

export default VenueReviews;
