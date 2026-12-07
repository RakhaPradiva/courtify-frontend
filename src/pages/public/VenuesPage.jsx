import { useEffect, useState } from "react";
import { catalogApi } from "../../api";
import { useApi } from "../../hooks";
import { STORAGE_URL } from "../../lib/constants";
import { Pagination, Alert } from "../../components/common";
import { VenueCard } from "../../components/venue";

const VenuesPage = () => {
	const [searchInput, setSearchInput] = useState("");
	const [search, setSearch] = useState("");
	const [currentPage, setCurrentPage] = useState(1);

	useEffect(() => {
		const timeoutId = window.setTimeout(() => {
			setSearch(searchInput.trim());
			setCurrentPage(1);
		}, 300);

		return () => window.clearTimeout(timeoutId);
	}, [searchInput]);

	const {
		data: venues,
		meta,
		loading,
		error,
		refetch,
	} = useApi(
		async (signal) => {
			const response = await catalogApi.getVenues({ q: search || undefined, page: currentPage }, { signal });
			if (!Array.isArray(response?.data)) {
				throw new Error("Respons daftar venue tidak valid.");
			}
			return response;
		},
		[search, currentPage],
	);

	return (
		<section className="px-8 md:px-12 lg:px-20 w-full">
			<div className="mt-8 mb-4">
				<h2 className="text-4xl font-bold mb-5">Temukan venue terbaik untuk permainanmu</h2>
				<p className="font-medium text-neutral">Pilih lapangan favorit, cek jadwal, dan mulai pertandingan bersama tim kamu.</p>
			</div>

			<div className="my-6 max-w-screen">
				<label htmlFor="venue-search" className="mb-4 text-xl block font-semibold">
					Cari venue
				</label>
				<input
					id="venue-search"
					type="search"
					className="input input-bordered w-full"
					placeholder="Nama venue, kota, atau lokasi"
					value={searchInput}
					onChange={(event) => setSearchInput(event.target.value)}
				/>
			</div>

			{meta?.last_page > 1 && (
				<div className="mb-5 flex justify-end">
					<Pagination currentPage={meta.current_page} lastPage={meta.last_page} onPageChange={setCurrentPage} />
				</div>
			)}

			{loading ? (
				<p className="text-center text-gray-500">Memuat venue...</p>
			) : error ? (
				<Alert className="items-start alert-error">
					<p className="font-semibold">{error.message}</p>
					<button type="button" className="btn btn-primary btn-sm mt-2" onClick={refetch}>
						Coba lagi
					</button>
				</Alert>
			) : venues?.length ? (
				<>
					<div className="grid grid-cols-1 gap-5 lg:gap-8 sm:grid-cols-2 lg:grid-cols-3 my-5">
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
					{meta?.last_page > 1 && (
						<div className="mb-8 flex justify-end">
							<Pagination currentPage={meta.current_page} lastPage={meta.last_page} onPageChange={setCurrentPage} />
						</div>
					)}
				</>
			) : (
				<Alert className="alert-info">Tidak ada venue yang ditemukan.</Alert>
			)}
		</section>
	);
};

export default VenuesPage;
