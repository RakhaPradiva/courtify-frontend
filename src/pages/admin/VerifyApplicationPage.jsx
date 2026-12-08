import { useState } from "react";
import { FiCheckCircle, FiSearch, FiX } from "react-icons/fi";
import { adminApi } from "../../api";
import { Alert } from "../../components/common";
import { ApplicationDetailDialog, ApplicationListTable, ApproveApplicationDialog, RejectApplicationDialog, StatusSummary } from "../../components/admin";
import { useApi, useMutation } from "../../hooks";
import { APPLICATION_STATUSES, getApplicationStatusMeta } from "../../lib/constants";

const STATUS_FILTERS = [
	{ value: "", label: "Semua" },
	...Object.values(APPLICATION_STATUSES).map((status) => ({
		value: status,
		label: getApplicationStatusMeta(status).label,
	})),
];

const VerifyApplicationPage = () => {
	const [searchInput, setSearchInput] = useState("");
	const [search, setSearch] = useState("");
	const [status, setStatus] = useState("");
	const [page, setPage] = useState(1);
	const [notice, setNotice] = useState("");
	const [selectedId, setSelectedId] = useState(null);
	const [approveTarget, setApproveTarget] = useState(null);
	const [rejectTarget, setRejectTarget] = useState(null);

	const {
		data: applications,
		meta,
		loading,
		error,
		refetch,
	} = useApi(
		(signal) =>
			adminApi.getOwnerApplications(
				{
					q: search || undefined,
					status: status || undefined,
					page,
				},
				{ signal },
			),
		[search, status, page],
	);

	const { run: approveApplication, loading: approving, error: approveError, resetError: resetApproveError } = useMutation(adminApi.approveOwnerApplication);

	const hasFilters = Boolean(search || status);
	const counts = meta?.status_counts;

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

	const openApproveConfirmation = (application) => {
		resetApproveError();
		setSelectedId(null);
		setApproveTarget(application);
	};

	const openRejectForm = (application) => {
		setSelectedId(null);
		setRejectTarget(application);
	};

	const handleApproveConfirm = async () => {
		if (!approveTarget) return;

		const result = await approveApplication(approveTarget.id);
		if (!result.ok) return;

		setApproveTarget(null);
		setNotice(result.response?.message || "Pengajuan disetujui.");
		refetch();
	};

	const handleRejected = (message) => {
		setRejectTarget(null);
		setNotice(message);
		refetch();
	};

	return (
		<section className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8" aria-labelledby="verify-application-heading">
			<header className="space-y-1">
				<h1 id="verify-application-heading" className="text-2xl font-bold tracking-tight text-base-content lg:text-3xl">
					Verifikasi Pengajuan Owner
				</h1>
				<p className="text-sm text-base-content/60">
					{loading ? "Memuat pengajuan…" : hasFilters ? `${meta?.total ?? 0} pengajuan ditemukan` : `${meta?.total ?? 0} pengajuan masuk`}
				</p>
			</header>

			<StatusSummary counts={counts} loading={loading} />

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

			<section aria-label="Filter dan pencarian pengajuan" className="card card-border border-base-300 bg-base-100">
				<div className="card-body gap-4 p-4 sm:p-5">
					<div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
						<div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter status pengajuan">
							{STATUS_FILTERS.map((option) => {
								const isActive = status === option.value;
								const count = option.value ? counts?.[option.value] : undefined;

								return (
									<button
										key={option.value || "all"}
										type="button"
										aria-pressed={isActive}
										className={`btn btn-sm font-semibold ${isActive ? "btn-primary" : "border-base-300 bg-base-100 text-base-content hover:bg-base-200"}`}
										onClick={() => selectStatus(option.value)}
									>
										{option.label}
										{typeof count === "number" && <span className="tabular-nums opacity-70">({count})</span>}
									</button>
								);
							})}
						</div>

						<form onSubmit={submitSearch} role="search" className="flex w-full items-end gap-2 lg:w-auto">
							<div className="flex w-full flex-col gap-1.5 lg:w-72">
								<label htmlFor="application-search" className="text-xs font-medium text-base-content/70">
									Cari pengajuan
								</label>
								<div className="input flex w-full items-center gap-2.5 border-base-300 bg-base-100">
									<FiSearch className="size-4 shrink-0 text-base-content/40" aria-hidden="true" />
									<input
										id="application-search"
										type="search"
										value={searchInput}
										onChange={(event) => setSearchInput(event.target.value)}
										placeholder="Nama usaha, pemohon, atau email"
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
				<ApplicationListTable
					applications={applications}
					meta={meta}
					loading={loading}
					hasFilters={hasFilters}
					page={page}
					onPageChange={handlePageChange}
					onOpenDetail={(application) => setSelectedId(application.id)}
					onResetFilters={resetFilters}
				/>
			)}

			{selectedId !== null && (
				<ApplicationDetailDialog applicationId={selectedId} onClose={() => setSelectedId(null)} onApprove={openApproveConfirmation} onReject={openRejectForm} />
			)}

			{approveTarget && (
				<ApproveApplicationDialog
					application={approveTarget}
					submitting={approving}
					error={approveError?.message}
					onConfirm={handleApproveConfirm}
					onCancel={() => {
						if (approving) return;
						setApproveTarget(null);
					}}
				/>
			)}

			{rejectTarget && <RejectApplicationDialog application={rejectTarget} onRejected={handleRejected} onCancel={() => setRejectTarget(null)} />}
		</section>
	);
};

export default VerifyApplicationPage;
