import { useEffect, useState } from "react";
import { FiSearch } from "react-icons/fi";
import { catalogApi } from "../../api";
import { useApi } from "../../hooks";
import { STORAGE_URL } from "../../lib/constants";
import { EmptyState, ErrorState, Pagination } from "../../components/common";
import { VenueCard, VenueCardSkeleton } from "../../components/venue";

const SKELETON_COUNT = 6;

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
				<h2 className="text-4xl font-bold mb-5">Temukan venue terbaik untuk main</h2>
				<p className="font-medium text-neutral">Pilih lapangan favorit, cek jadwal, lalu mulai pertandingan bersama tim.</p>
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
				<div
					className="my-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8"
					role="status"
					aria-busy="true"
					aria-label="Memuat daftar venue"
				>
					{Array.from({ length: SKELETON_COUNT }, (_, index) => (
						<VenueCardSkeleton key={index} />
					))}
				</div>
			) : error ? (
				<ErrorState error={error} onRetry={refetch} />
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
				<EmptyState
					icon={FiSearch}
					title={search ? "Venue tidak ditemukan" : "Belum ada venue"}
					description={
						search
							? `Tidak ada venue yang cocok dengan "${search}". Coba kata kunci lain atau reset pencarian.`
							: "Venue muncul di sini setelah pemilik menambahkannya ke katalog."
					}
					action={
						search ? (
							<button
								type="button"
								className="btn btn-primary btn-sm"
								onClick={() => {
									setSearchInput("");
									setSearch("");
									setCurrentPage(1);
								}}
							>
								Reset pencarian
							</button>
						) : null
					}
					bordered
				/>
			)}
		</section>
	);
};

export default VenuesPage;
