import { FiGrid, FiPlus } from "react-icons/fi";
import { EmptyState, Pagination, Skeleton } from "../common";
import VenueManageCard from "./VenueManageCard";

const SKELETON_COUNT = 3;

const VenueCardSkeleton = () => (
	<div className="card card-border border-base-300 bg-base-100" aria-hidden="true">
		<div className="card-body gap-4 p-6">
			<Skeleton className="h-4 w-2/3 rounded-field" />
			<Skeleton className="h-3 w-full rounded-field" />
			<div className="space-y-2 pt-2">
				<Skeleton className="h-3 w-1/2 rounded-field" />
				<Skeleton className="h-3 w-3/4 rounded-field" />
			</div>
			<Skeleton className="h-6 w-20 rounded-field" />
			<Skeleton className="mt-2 h-9 w-full rounded-field" />
		</div>
	</div>
);

const VenueEmptyState = ({ hasFilters, onCreate, onResetFilters }) => (
	<EmptyState
		icon={FiGrid}
		title={hasFilters ? "Venue tidak ditemukan" : "Belum ada venue"}
		description={
			hasFilters ? "Ubah kata kunci atau filter status untuk menemukan venue." : "Tambah venue pertama agar mulai menerima booking dari pelanggan."
		}
		action={
			hasFilters ? (
				<button type="button" className="btn btn-outline btn-sm" onClick={onResetFilters}>
					Reset filter
				</button>
			) : (
				<button type="button" className="btn btn-primary btn-sm gap-2" onClick={onCreate}>
					<FiPlus aria-hidden="true" />
					Tambah venue
				</button>
			)
		}
		bordered
	/>
);

const VenueList = ({ venues, loading, hasFilters, meta, onCreate, onResetFilters, onPageChange }) => {
	return (
		<section aria-label="Daftar venue" aria-busy={loading} className="min-w-0">
			{loading ? (
				<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3" role="status" aria-busy="true" aria-label="Memuat daftar venue">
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
