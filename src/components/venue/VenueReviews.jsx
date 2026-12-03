import { useState } from "react";
import { IoStarSharp } from "react-icons/io5";
import VenueReviewList from "./VenueReviewList";

const formatRating = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

const VenueReviews = ({ venue }) => {
	const [expanded, setExpanded] = useState(false);
	const [page, setPage] = useState(1);
	const total = venue.total_reviews;
	const lastPage = Math.ceil(total / 10);

	return (
		<section className="card card-border gap-3 bg-base-100 p-4 sm:p-5" aria-labelledby="venue-reviews-heading">
			<h2 id="venue-reviews-heading" className="font-bold">
				Ulasan
			</h2>
			{total > 0 ? (
				<>
					<div>
						<p className="flex items-center gap-2 text-2xl font-bold">
							<IoStarSharp className="size-5 text-warning" aria-hidden="true" />
							<span className="sr-only">Rating venue: </span>
							{formatRating.format(venue.rating)}
							<span className="text-sm font-normal text-secondary">/ 5</span>
						</p>
						<p className="text-sm text-secondary">Dari {total} ulasan</p>
					</div>
					<div id="venue-review-list">
						<VenueReviewList key={`${expanded}:${page}`} venueId={venue.id} page={page} expanded={expanded} />
					</div>
					{expanded && lastPage > 1 && (
						<nav className="flex flex-wrap items-center justify-between gap-2" aria-label="Halaman ulasan">
							<button type="button" className="btn btn-sm" disabled={page === 1} onClick={() => setPage(page - 1)}>
								Sebelumnya
							</button>
							<span className="text-sm text-secondary" aria-live="polite">
								Halaman {page} dari {lastPage}
							</span>
							<button type="button" className="btn btn-sm" disabled={page === lastPage} onClick={() => setPage(page + 1)}>
								Berikutnya
							</button>
						</nav>
					)}
					{total > 2 && (
						<button
							type="button"
							className="btn btn-outline btn-accent w-full"
							aria-expanded={expanded}
							aria-controls="venue-review-list"
							onClick={() => {
								setPage(1);
								setExpanded(!expanded);
							}}
						>
							{expanded ? "Tampilkan ulasan terbaru saja" : `Lihat semua ${total} ulasan`}
						</button>
					)}
				</>
			) : (
				<p className="text-sm text-secondary">Belum ada ulasan untuk venue ini.</p>
			)}
		</section>
	);
};

export default VenueReviews;
