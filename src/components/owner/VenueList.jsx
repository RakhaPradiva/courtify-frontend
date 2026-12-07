import { FiGrid, FiPlus } from "react-icons/fi";
import { Pagination } from "../common";
import VenueManageCard from "./VenueManageCard";

const SKELETON_COUNT = 3;

const VenueCardSkeleton = () => (
	<div className="card card-border border-base-300 bg-base-100" aria-hidden="true">
		<div className="card-body gap-4 p-6">
			<div className="skeleton h-4 w-2/3" />
			<div className="skeleton h-3 w-full" />
			<div className="space-y-2 pt-2">
				<div className="skeleton h-3 w-1/2" />
				<div className="skeleton h-3 w-3/4" />
			</div>
			<div className="skeleton h-6 w-20" />
			<div className="skeleton mt-2 h-9 w-full" />
		</div>
	</div>
);

const VenueEmptyState = ({ hasFilters, onCreate, onResetFilters }) => (
	<div className="flex flex-col items-center rounded-box border border-dashed border-base-300 bg-base-100 px-6 py-14 text-center">
		<span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
			<FiGrid size={22} aria-hidden="true" />
		</span>
		<h2 className="mt-4 text-base font-bold text-base-content">{hasFilters ? "Venue tidak ditemukan" : "Belum ada venue"}</h2>
		<p className="mt-1 max-w-md text-sm text-base-content/60">
			{hasFilters ? "Coba ubah kata kunci atau filter status untuk menemukan venue Anda." : "Tambahkan venue pertama Anda agar mulai menerima booking dari pelanggan."}
		</p>
		{hasFilters ? (
			<button type="button" className="btn btn-outline btn-sm mt-4" onClick={onResetFilters}>
				Reset filter
			</button>
		) : (
			<button type="button" className="btn btn-primary btn-sm mt-4 gap-2" onClick={onCreate}>
				<FiPlus aria-hidden="true" />
				Tambah Venue Baru
			</button>
		)}
	</div>
);

const VenueList = ({ venues, loading, hasFilters, meta, onCreate, onResetFilters, onPageChange }) => {
	return (
		<section aria-label="Daftar venue" aria-busy={loading} className="min-w-0">
			{loading ? (
				<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
					{Array.from({ length: SKELETON_COUNT }, (_, index) => (
						<VenueCardSkeleton key={index} />
					))}
				</div>
			) : venues?.length ? (
				<>
					<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
						{venues.map((venue) => (
							<VenueManageCard key={venue.id} venue={venue} />
						))}
					</div>

					<div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<p className="text-xs text-base-content/60" aria-live="polite">
							Menampilkan {venues.length} dari {meta?.total ?? venues.length} venue
						</p>
						<Pagination
							currentPage={meta?.current_page ?? 1}
							lastPage={meta?.last_page ?? 1}
							onPageChange={onPageChange}
							label="Navigasi halaman venue"
						/>
					</div>
				</>
			) : (
				<VenueEmptyState hasFilters={hasFilters} onCreate={onCreate} onResetFilters={onResetFilters} />
			)}
		</section>
	);
};

export default VenueList;
