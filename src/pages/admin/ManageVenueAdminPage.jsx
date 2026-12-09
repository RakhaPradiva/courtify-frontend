import { useState } from "react";
import { FiCheckCircle, FiSearch, FiX } from "react-icons/fi";
import { adminApi } from "../../api";
import { Alert } from "../../components/common";
import { VenueDirectoryTable, VenueVisibilityDialog } from "../../components/admin";
import { useApi, useMutation } from "../../hooks";
import { VENUE_STATUSES } from "../../lib/constants";

const STATUS_TABS = [
	{ value: "", label: "Semua" },
	{ value: VENUE_STATUSES.ACTIVE, label: "Aktif" },
	{ value: VENUE_STATUSES.INACTIVE, label: "Nonaktif" },
];

const ManageVenueAdminPage = () => {
	const [searchInput, setSearchInput] = useState("");
	const [search, setSearch] = useState("");
	const [status, setStatus] = useState("");
	const [page, setPage] = useState(1);
	const [notice, setNotice] = useState("");
	const [confirmTarget, setConfirmTarget] = useState(null);

	const {
		data: venues,
		meta,
		loading,
		error,
		refetch,
	} = useApi((signal) => adminApi.getVenues({ q: search || undefined, status: status || undefined, page }, { signal }), [search, status, page]);
	const { run: toggleVenue, loading: submitting, error: submitError, resetError: resetSubmitError } = useMutation(adminApi.toggleVenueActive);
	const hasFilters = Boolean(search || status);
	const summaryText = loading ? "Memuat venue…" : hasFilters ? `${meta?.total ?? 0} venue ditemukan` : `${meta?.total ?? 0} venue terdaftar`;

	const submitSearch = (event) => {
		event.preventDefault();
		setSearch(searchInput.trim());
		setPage(1);
	};

	const selectStatus = (nextStatus) => {
		setStatus(nextStatus);
		setPage(1);
	};

	const resetFilters = () => {
		setSearchInput("");
		setSearch("");
		setStatus("");
		setPage(1);
	};

	const handlePageChange = (nextPage) => {
		setPage(nextPage);
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	const requestStatusChange = (venue) => {
		resetSubmitError();
		setConfirmTarget({ venue, nextActive: !venue.is_active });
	};

	const handleStatusConfirm = async () => {
		if (!confirmTarget) return;

		const result = await toggleVenue(confirmTarget.venue.id, { is_active: confirmTarget.nextActive });
		if (!result.ok) return;

		setConfirmTarget(null);
		setNotice(result.response?.message || `Visibilitas ${confirmTarget.venue.name} diperbarui.`);
		refetch();
	};

	return (
		<section className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8" aria-labelledby="manage-venue-heading">
			<header className="space-y-1">
				<h1 id="manage-venue-heading" className="text-2xl font-bold tracking-tight text-base-content lg:text-3xl">
					Kelola Venue
				</h1>
				<p className="text-sm text-base-content/60">{summaryText}</p>
			</header>

			{notice && (
				<Alert className="alert-success text-sm">
					<FiCheckCircle className="shrink-0" aria-hidden="true" />
					<span>{notice}</span>
					<button type="button" className="btn btn-ghost btn-xs" aria-label="Tutup notifikasi" onClick={() => setNotice("")}>
						<FiX aria-hidden="true" />
					</button>
				</Alert>
			)}
			{error && (
				<Alert className="alert-error">
					<span>{error.message}</span>
					<button type="button" className="btn btn-sm" onClick={refetch}>
						Coba lagi
					</button>
				</Alert>
			)}

			<section aria-label="Filter dan pencarian venue" className="card card-border border-base-300 bg-base-100">
				<div className="card-body gap-4 p-4 sm:p-5">
					<div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
						<div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter status katalog">
							{STATUS_TABS.map((option) => {
								const isActive = status === option.value;
								return (
									<button
										key={option.value || "all"}
										type="button"
										aria-pressed={isActive}
										className={`btn btn-sm font-semibold ${isActive ? "btn-primary" : "border-base-300 bg-base-100 text-base-content hover:bg-base-200"}`}
										onClick={() => selectStatus(option.value)}
									>
										{option.label}
									</button>
								);
							})}
						</div>
						<form onSubmit={submitSearch} role="search" className="flex w-full items-end gap-2 lg:w-auto">
							<div className="flex w-full flex-col gap-1.5 sm:w-72">
								<label htmlFor="venue-search" className="text-xs font-medium text-base-content/70">
									Cari venue
								</label>
								<div className="input flex w-full items-center gap-2.5 border-base-300 bg-base-100">
									<FiSearch className="size-4 shrink-0 text-base-content/40" aria-hidden="true" />
									<input
										id="venue-search"
										type="search"
										value={searchInput}
										onChange={(event) => setSearchInput(event.target.value)}
										placeholder="Nama, kota, atau pemilik"
										className="grow text-sm placeholder:text-base-content/40"
									/>
								</div>
							</div>
						</form>
					</div>
					{hasFilters && (
						<button type="button" className="btn btn-ghost btn-sm w-fit gap-1.5 font-semibold" onClick={resetFilters}>
							<FiX aria-hidden="true" />
							Reset filter
						</button>
					)}
				</div>
			</section>

			{!error && (
				<VenueDirectoryTable
					venues={venues}
					meta={meta}
					loading={loading}
					hasFilters={hasFilters}
					page={page}
					onPageChange={handlePageChange}
					onSelectStatus={requestStatusChange}
					onResetFilters={resetFilters}
				/>
			)}

			{confirmTarget && (
				<VenueVisibilityDialog
					venue={confirmTarget.venue}
					nextActive={confirmTarget.nextActive}
					submitting={submitting}
					error={submitError?.message}
					onConfirm={handleStatusConfirm}
					onCancel={() => {
						if (!submitting) setConfirmTarget(null);
					}}
				/>
			)}
		</section>
	);
};

export default ManageVenueAdminPage;
