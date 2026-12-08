import { useState } from "react";
import { FiX } from "react-icons/fi";
import { ownerApi } from "../../api";
import { Alert } from "../../components/common";
import { BookingDetailDialog, BookingListTable } from "../../components/owner";
import { useApi } from "../../hooks";
import { BOOKING_STATUS_OPTIONS } from "../../lib/booking";

const BookingOwnerPage = () => {
	const [filters, setFilters] = useState({ status: "", date: "" });
	const [page, setPage] = useState(1);
	const [selectedBooking, setSelectedBooking] = useState(null);

	const { data: bookings, meta, loading, error, refetch } = useApi(
		(signal) =>
			ownerApi.getBookings(
				{
					status: filters.status || undefined,
					date: filters.date || undefined,
					page,
				},
				{ signal },
			),
		[filters.status, filters.date, page],
	);

	const hasFilters = Boolean(filters.status || filters.date);
	const summary = loading
		? "Memuat booking…"
		: hasFilters
			? `${meta?.total ?? 0} booking ditemukan`
			: `${meta?.total ?? 0} booking masuk`;

	const updateFilter = (key, value) => {
		setFilters((current) => ({ ...current, [key]: value }));
		setPage(1);
	};

	const resetFilters = () => {
		setFilters({ status: "", date: "" });
		setPage(1);
	};

	const handlePageChange = (nextPage) => {
		setPage(nextPage);
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	return (
		<section className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8" aria-labelledby="owner-bookings-heading">
			<header className="space-y-1">
				<h1 id="owner-bookings-heading" className="text-2xl font-bold tracking-tight text-base-content lg:text-3xl">
					Daftar Booking
				</h1>
				<p className="text-sm text-base-content/60">{summary}</p>
			</header>

			{error && (
				<Alert className="alert-error">
					<span>{error.message}</span>
					<button type="button" className="btn btn-sm" onClick={refetch}>
						Coba lagi
					</button>
				</Alert>
			)}

			<section aria-label="Filter booking" className="card card-border border-base-300 bg-base-100">
				<div className="card-body gap-4 p-4 sm:p-5">
					<div className="flex flex-col gap-4 sm:flex-row sm:items-end">
						<div className="flex w-full flex-col gap-1.5 sm:w-52">
							<label htmlFor="booking-status-filter" className="text-xs font-medium text-base-content/70">
								Status booking
							</label>
							<select
								id="booking-status-filter"
								value={filters.status}
								onChange={(event) => updateFilter("status", event.target.value)}
								className="select w-full border-base-300 bg-base-100 text-sm"
							>
								{BOOKING_STATUS_OPTIONS.map((option) => (
									<option key={option.value} value={option.value}>
										{option.label}
									</option>
								))}
							</select>
						</div>

						<div className="flex w-full flex-col gap-1.5 sm:w-56">
							<label htmlFor="booking-date-filter" className="text-xs font-medium text-base-content/70">
								Tanggal main
							</label>
							<input
								id="booking-date-filter"
								type="date"
								value={filters.date}
								onChange={(event) => updateFilter("date", event.target.value)}
								className="input w-full border-base-300 bg-base-100 text-sm"
							/>
						</div>

						{hasFilters && (
							<button type="button" className="btn btn-ghost btn-sm gap-1.5 self-start font-semibold sm:self-end" onClick={resetFilters}>
								<FiX aria-hidden="true" />
								Reset filter
							</button>
						)}
					</div>

					<p className="text-xs text-base-content/55">Kosongkan tanggal untuk menampilkan booking dari semua tanggal.</p>
				</div>
			</section>

			{!error && (
				<BookingListTable
					bookings={bookings}
					meta={meta}
					loading={loading}
					hasFilters={hasFilters}
					page={page}
					onPageChange={handlePageChange}
					onOpenDetail={setSelectedBooking}
					onResetFilters={resetFilters}
				/>
			)}

			{selectedBooking && <BookingDetailDialog booking={selectedBooking} onClose={() => setSelectedBooking(null)} />}
		</section>
	);
};

export default BookingOwnerPage;
