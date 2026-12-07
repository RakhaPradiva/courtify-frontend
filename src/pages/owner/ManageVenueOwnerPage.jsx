import { useEffect, useState } from "react";
import { FiCheckCircle, FiPlus, FiSearch, FiX } from "react-icons/fi";
import { ownerApi } from "../../api";
import { Alert } from "../../components/common";
import { CreateVenueDialog, VenueList } from "../../components/owner";
import { useApi } from "../../hooks";

const SEARCH_DEBOUNCE_MS = 300;
const VENUE_STATUS_FILTERS = [
	{ value: "", label: "Semua status" },
	{ value: "active", label: "Aktif" },
	{ value: "inactive", label: "Nonaktif" },
];

const ManageVenueOwnerPage = () => {
	const [searchInput, setSearchInput] = useState("");
	const [search, setSearch] = useState("");
	const [status, setStatus] = useState("");
	const [page, setPage] = useState(1);
	const [notice, setNotice] = useState("");
	const [isCreateOpen, setIsCreateOpen] = useState(false);

	useEffect(() => {
		const timeoutId = window.setTimeout(() => {
			setSearch(searchInput.trim());
			setPage(1);
		}, SEARCH_DEBOUNCE_MS);

		return () => window.clearTimeout(timeoutId);
	}, [searchInput]);

	const { data: venues, meta, loading, error, refetch } = useApi(
		(signal) =>
			ownerApi.getVenues({
				signal,
				params: {
					q: search || undefined,
					status: status || undefined,
					page,
				},
			}),
		[search, status, page],
	);

	const hasFilters = Boolean(search || status);

	const openCreateDialog = () => setIsCreateOpen(true);
	const closeCreateDialog = () => setIsCreateOpen(false);

	const handleResetFilters = () => {
		setSearchInput("");
		setSearch("");
		setStatus("");
		setPage(1);
	};

	const handlePageChange = (nextPage) => {
		setPage(nextPage);
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	const handleVenueCreated = (message) => {
		setNotice(message);
		setSearchInput("");
		setSearch("");
		setStatus("");
		setPage(1);
		refetch();
	};

	const summary = loading
		? "Memuat data venue…"
		: hasFilters
			? `${meta?.total ?? 0} venue ditemukan`
			: `${meta?.total ?? 0} venue terdaftar`;

	return (
		<section className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8" aria-labelledby="manage-venue-heading">
			<header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
				<div className="space-y-1">
					<h1 id="manage-venue-heading" className="text-2xl font-bold tracking-tight text-base-content lg:text-3xl">
						Kelola Venue
					</h1>
					<p className="text-sm text-base-content/60">{summary}</p>
				</div>

				<button type="button" className="btn btn-primary w-full gap-2 font-semibold sm:w-auto" onClick={openCreateDialog}>
					<FiPlus aria-hidden="true" />
					Tambah Venue Baru
				</button>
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

			<section aria-label="Pencarian dan filter venue" className="flex flex-col gap-4 md:flex-row md:items-end">
				<div className="flex flex-1 flex-col gap-1.5">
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
							placeholder="Cari berdasarkan nama atau kota"
							className="grow text-sm placeholder:text-base-content/40"
						/>
					</div>
				</div>

				<div className="flex w-full flex-col gap-1.5 md:w-48">
					<label htmlFor="venue-status-filter" className="text-xs font-medium text-base-content/70">
						Status venue
					</label>
					<select
						id="venue-status-filter"
						value={status}
						onChange={(event) => {
							setStatus(event.target.value);
							setPage(1);
						}}
						className="select w-full border-base-300 bg-base-100 text-sm"
					>
						{VENUE_STATUS_FILTERS.map((option) => (
							<option key={option.value} value={option.value}>
								{option.label}
							</option>
						))}
					</select>
				</div>
			</section>

			<VenueList
				venues={venues}
				meta={meta}
				loading={loading}
				hasFilters={hasFilters}
				onCreate={openCreateDialog}
				onResetFilters={handleResetFilters}
				onPageChange={handlePageChange}
			/>

			<CreateVenueDialog isOpen={isCreateOpen} onClose={closeCreateDialog} onCreated={handleVenueCreated} />
		</section>
	);
};

export default ManageVenueOwnerPage;
