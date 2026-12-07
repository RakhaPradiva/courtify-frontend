import { catalogApi } from "../../api";
import { useApi } from "../../hooks";
import { STORAGE_URL } from "../../lib/constants";
import { Alert } from "../common";
import { VenueCard } from "../venue";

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
				<p className="uppercase text-sm text-primary font-semibold">PILIH VENUE, MULAI PERMAINAN</p>
				<h2 className="font-bold text-4xl">Venue favorit untuk tim kamu.</h2>
			</div>
			{loading ? (
				<p className="text-center text-gray-500">Memuat venue...</p>
			) : error ? (
				<Alert className="alert-error">
					<p className="font-semibold">{error.message}</p>
					<button type="button" className="btn btn-primary btn-sm mt-2" onClick={refetch}>
						Coba lagi
					</button>
				</Alert>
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
				<Alert className="alert-info">Tidak ada venue yang ditemukan.</Alert>
			)}
		</section>
	);
};

export default FeaturedVenues;
