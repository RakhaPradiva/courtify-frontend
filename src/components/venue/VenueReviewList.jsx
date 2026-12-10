import { IoStarSharp } from "react-icons/io5";
import { catalogApi } from "../../api";
import { useApi } from "../../hooks";
import { formatDateIndo } from "../../lib/format";
import { ErrorState, SkeletonList } from "../common";

const VenueReviewList = ({ venueId, page, expanded }) => {
	const {
		data: reviews,
		loading,
		error,
		refetch,
	} = useApi(
		async (signal) => {
			const response = await catalogApi.getVenueReviews(venueId, { page, per_page: expanded ? 10 : 2 }, { signal });
			if (!Array.isArray(response?.data)) throw new Error("Respons ulasan tidak valid.");
			return response;
		},
		[venueId, page, expanded],
	);

	if (loading) return <SkeletonList rows={expanded ? 4 : 2} label="Memuat ulasan" itemClassName="h-16" className="border-t border-base-300 pt-3" />;
	if (error)
		return (
			<ErrorState
				error={error}
				onRetry={refetch}
				size="sm"
				title="Ulasan gagal dimuat"
				description="Ulasan pelanggan belum bisa ditampilkan."
			/>
		);
	if (reviews.length === 0) return <p className="py-3 text-sm text-secondary">Tidak ada ulasan di halaman ini.</p>;

	return (
		<ul role="list" className="divide-y divide-base-300 border-t border-base-300">
			{reviews.map((review) => {
				const name = review.user_name?.trim() || "Pengguna Courtify";
				const initials = name
					.split(/\s+/)
					.slice(0, 2)
					.map((word) => Array.from(word)[0])
					.join("")
					.toUpperCase();
				return (
					<li key={review.id} className="flex min-w-0 gap-3 py-3">
						<span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-accent" aria-hidden="true">
							{initials}
						</span>
						<div className="min-w-0 flex-1">
							<div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
								<h3 className="min-w-0 wrap-break-word text-sm font-semibold">{name}</h3>
								<span className="inline-flex items-center gap-1 text-sm font-semibold">
									<IoStarSharp className="text-warning" aria-hidden="true" />
									<span className="sr-only">Rating: </span>
									{review.rating}/5
								</span>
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

export default VenueReviewList;
