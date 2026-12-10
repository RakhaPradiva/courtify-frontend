import { FiMapPin } from "react-icons/fi";
import { Link } from "react-router-dom";
import { catalogApi } from "../../api";
import { useApi } from "../../hooks";
import { STORAGE_URL } from "../../lib/constants";
import { EmptyState, ErrorState } from "../common";
import { VenueCard, VenueCardSkeleton } from "../venue";

const SKELETON_COUNT = 3;

const FeaturedVenues = () => {
	const {
		data: venues,
		loading,
		error,
		refetch,
	} = useApi(async (signal) => {
		const response = await catalogApi.getVenues({ per_page: 3 }, { signal });
		if (!Array.isArray(response?.data)) {
			throw new Error("Respons daftar venue tidak valid.");
		}
		return response;
	});

	return (
		<section className="mb-5 lg:mb-10">
			<div className="flex flex-col gap-3 mb-5">
				<p className="uppercase text-sm text-primary font-semibold">PILIH VENUE, MULAI MAIN</p>
				<h2 className="font-bold text-4xl">Venue favorit untuk tim.</h2>
			</div>
			{loading ? (
				<div
					className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
					role="status"
					aria-busy="true"
					aria-label="Memuat venue favorit"
				>
					{Array.from({ length: SKELETON_COUNT }, (_, index) => (
						<VenueCardSkeleton key={index} />
					))}
				</div>
			) : error ? (
				<ErrorState error={error} onRetry={refetch} />
			) : venues?.length ? (
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{venues.map((venue) => (
						<VenueCard
							key={venue.id}
							name={venue.name}
							city={venue.city}
							address={venue.address}
							openTime={venue.open_time}
							closeTime={venue.close_time}
							image={STORAGE_URL + venue.venue_photo}
							detailsUrl={`/venues/${venue.id}`}
							price={venue.price_from}
							rating={venue.rating}
						/>
					))}
				</div>
			) : (
				<EmptyState
					icon={FiMapPin}
					title="Belum ada venue"
					description="Venue yang bekerja sama dengan Courtify tampil di sini."
					action={
						<Link to="/venues" className="btn btn-primary btn-sm">
							Jelajahi venue
						</Link>
					}
					compact
					bordered
				/>
			)}
		</section>
	);
};

export default FeaturedVenues;
