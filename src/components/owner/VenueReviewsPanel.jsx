import { IoStarOutline, IoStarSharp } from "react-icons/io5";
import { formatDateIndo } from "../../lib/format";
import { Alert, Pagination } from "../common";

const ratingFormatter = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const starValues = [1, 2, 3, 4, 5];
const distributionStars = [5, 4, 3, 2, 1];

const RatingStars = ({ rating, className = "size-4" }) => {
	const filled = Math.round(Number(rating) || 0);

	return (
		<span className="inline-flex items-center gap-0.5 text-warning" aria-hidden="true">
			{starValues.map((star) =>
				star <= filled ? <IoStarSharp key={star} className={className} /> : <IoStarOutline key={star} className={className} />,
			)}
		</span>
	);
};

const VenueReviewSummary = ({ summary }) => {
	const average = summary?.average_rating;
	const total = summary?.total_reviews ?? 0;

	return (
		<div className="space-y-6 md:border-r md:border-base-300 md:pr-8">
			<h2 className="text-base font-bold">Ulasan Pelanggan</h2>

			<div>
				<p className="flex items-baseline gap-1 text-4xl font-bold tracking-tight tabular-nums">
					{average === null || average === undefined ? "—" : ratingFormatter.format(average)}
					<span className="text-base font-medium text-base-content/50">/ 5</span>
				</p>
				<div className="mt-1 flex items-center gap-2">
					<RatingStars rating={average ?? 0} className="size-5" />
					<span className="sr-only">
						{average === null || average === undefined ? "Rating rata-rata belum tersedia" : `Rating rata-rata ${ratingFormatter.format(average)} dari 5`}
					</span>
				</div>
				<p className="mt-2 text-sm text-base-content/60">Dari {total} ulasan terverifikasi</p>
			</div>

			<div>
				<h3 className="text-sm font-bold">Distribusi rating</h3>
				<ul role="list" className="mt-3 space-y-2 text-sm tabular-nums">
					{distributionStars.map((star) => (
						<li key={star} className="flex items-center justify-between gap-4">
							<span className="text-base-content/70">{star} bintang</span>
							<span className="text-base-content/70">{summary?.distribution?.[star] ?? 0} ulasan</span>
						</li>
					))}
				</ul>
			</div>
		</div>
	);
};

const VenueReviewItem = ({ review }) => {
	const name = review.user_name?.trim() || "Pengguna Courtify";
	const rating = Number(review.rating) || 0;

	return (
		<li className="rounded-box border border-base-300 p-5">
			<h3 className="wrap-break-word text-sm font-semibold text-base-content">{name}</h3>
			<div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-base-content/60">
				<RatingStars rating={rating} />
				<span className="sr-only">Rating {rating} dari 5</span>
				<span aria-hidden="true">·</span>
				<span>{formatDateIndo(review.created_at)}</span>
			</div>
			{review.comment?.trim() && <p className="mt-3 wrap-break-word whitespace-pre-line text-sm leading-relaxed text-base-content/80">{review.comment}</p>}
		</li>
	);
};

const ReviewsSkeleton = () => (
	<div className="card card-border border-base-300 bg-base-100" role="status" aria-busy="true" aria-label="Memuat ulasan venue">
		<div className="card-body grid gap-6 p-5 sm:p-6 md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] md:gap-8 lg:p-8">
			<div className="space-y-4 md:border-r md:border-base-300 md:pr-8">
				<span className="skeleton block h-5 w-40" />
				<span className="skeleton block h-12 w-24" />
				<div className="space-y-2">
					{distributionStars.map((star) => (
						<span key={star} className="skeleton block h-4 w-full max-w-52" />
					))}
				</div>
			</div>
			<div className="space-y-4">
				<span className="skeleton block h-5 w-32" />
				<span className="skeleton block h-36 rounded-box" />
				<span className="skeleton block h-36 rounded-box" />
			</div>
		</div>
	</div>
);

const ReviewsEmptyState = () => (
	<div className="card card-border border-base-300 bg-base-100">
		<div className="card-body grid min-h-56 place-items-center p-6 text-center">
			<div>
				<span className="mx-auto grid size-12 place-items-center rounded-full bg-base-200 text-base-content/50">
					<IoStarOutline className="size-6" aria-hidden="true" />
				</span>
				<h2 className="mt-3 text-base font-bold">Belum ada ulasan</h2>
				<p className="mt-1 text-sm text-base-content/60">Ulasan pelanggan akan muncul di sini setelah booking selesai dan diulas.</p>
			</div>
		</div>
	</div>
);

const VenueReviewsPanel = ({ summary, reviews = [], loading, error, page, lastPage, onPageChange, onRetry }) => {
	if (loading && reviews.length === 0) return <ReviewsSkeleton />;

	if (error) {
		return (
			<div className="card card-border border-base-300 bg-base-100">
				<div className="card-body">
					<Alert className="alert-error text-sm">
						<span>{error.message}</span>
						<button type="button" className="btn btn-sm" onClick={onRetry}>
							Coba lagi
						</button>
					</Alert>
				</div>
			</div>
		);
	}

	if (!summary || summary.total_reviews === 0) return <ReviewsEmptyState />;

	return (
		<div className="card card-border border-base-300 bg-base-100" aria-busy={loading}>
			<div className="card-body grid gap-6 p-5 sm:p-6 md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] md:gap-8 lg:p-8">
				<VenueReviewSummary summary={summary} />

				<div className="min-w-0 space-y-4">
					<h2 className="text-base font-bold">Ulasan terbaru</h2>

					<ul role="list" className={`space-y-4 transition-opacity ${loading ? "opacity-60" : ""}`}>
						{reviews.map((review) => (
							<VenueReviewItem key={review.id} review={review} />
						))}
					</ul>

					{reviews.length === 0 && <p className="text-sm text-base-content/60">Tidak ada ulasan pada halaman ini.</p>}

					{lastPage > 1 && (
						<div className="flex justify-end">
							<Pagination currentPage={page} lastPage={lastPage} onPageChange={onPageChange} label="Navigasi halaman ulasan venue" />
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default VenueReviewsPanel;
