import { useState } from "react";
import { FiCheckCircle, FiSearch, FiX } from "react-icons/fi";
import { adminApi } from "../../api";
import { Alert } from "../../components/common";
import { AccountSummary, StatusChangeDialog, UserListTable } from "../../components/admin";
import { useAuth } from "../../contexts/AuthContext";
import { useApi, useMutation } from "../../hooks";
import { getUserStatusMeta, ROLES, USER_STATUSES } from "../../lib/constants";

const ROLE_TABS = [
	{ value: "", label: "Semua" },
	{ value: ROLES.CUSTOMER, label: "Customer" },
	{ value: ROLES.OWNER, label: "Owner" },
	{ value: ROLES.ADMIN, label: "Admin" },
];

const STATUS_FILTERS = [
	{ value: "", label: "Semua status" },
	...Object.values(USER_STATUSES).map((status) => ({
		value: status,
		label: getUserStatusMeta(status).label,
	})),
];

const ManageUserPage = () => {
	const { user: currentUser } = useAuth();
	const [searchInput, setSearchInput] = useState("");
	const [search, setSearch] = useState("");
	const [role, setRole] = useState("");
	const [status, setStatus] = useState("");
	const [page, setPage] = useState(1);
	const [notice, setNotice] = useState("");
	const [confirmTarget, setConfirmTarget] = useState(null);

	const {
		data: users,
		meta,
		loading,
		error,
		refetch,
	} = useApi(
		(signal) =>
			adminApi.getUsers(
				{
					q: search || undefined,
					role: role || undefined,
					status: status || undefined,
					page,
				},
				{ signal },
			),
		[search, role, status, page],
	);

	const { run: updateUserStatus, loading: submitting, error: submitError, resetError: resetSubmitError } = useMutation(adminApi.updateUserStatus);

	const summary = meta?.account_summary;
	const hasFilters = Boolean(search || role || status);
	const summaryText = loading ? "Memuat pengguna…" : hasFilters ? `${meta?.total ?? 0} pengguna ditemukan` : `${meta?.total ?? 0} pengguna terdaftar`;

	const submitSearch = (event) => {
		event.preventDefault();
		setSearch(searchInput.trim());
		setPage(1);
	};

	const selectRole = (nextRole) => {
		setRole(nextRole);
		setPage(1);
	};

	const selectStatus = (nextStatus) => {
		setStatus(nextStatus);
		setPage(1);
	};

	const resetFilters = () => {
		setSearchInput("");
		setSearch("");
		setRole("");
		setStatus("");
		setPage(1);
	};

	const handlePageChange = (nextPage) => {
		setPage(nextPage);
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	const requestStatusChange = (targetUser) => {
		resetSubmitError();
		setConfirmTarget({
			user: targetUser,
			nextStatus: targetUser.status === USER_STATUSES.SUSPENDED ? USER_STATUSES.ACTIVE : USER_STATUSES.SUSPENDED,
		});
	};

	const handleStatusConfirm = async () => {
		if (!confirmTarget) return;

		const result = await updateUserStatus(confirmTarget.user.id, confirmTarget.nextStatus);
		if (!result.ok) return;

		setConfirmTarget(null);
		setNotice(result.response?.message || "Status user diperbarui.");
		refetch();
	};

	return (
		<section className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8" aria-labelledby="manage-user-heading">
			<header className="space-y-1">
				<h1 id="manage-user-heading" className="text-2xl font-bold tracking-tight text-base-content lg:text-3xl">
					Kelola Pengguna
				</h1>
				<p className="text-sm text-base-content/60">{summaryText}</p>
			</header>

			<AccountSummary summary={summary} loading={loading} />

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

			<section aria-label="Filter dan pencarian pengguna" className="card card-border border-base-300 bg-base-100">
				<div className="card-body gap-4 p-4 sm:p-5">
					<div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
						<div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter peran pengguna">
							{ROLE_TABS.map((option) => {
								const isActive = role === option.value;

								return (
									<button
										key={option.value || "all"}
										type="button"
										aria-pressed={isActive}
										className={`btn btn-sm font-semibold ${isActive ? "btn-primary" : "border-base-300 bg-base-100 text-base-content hover:bg-base-200"}`}
										onClick={() => selectRole(option.value)}
									>
										{option.label}
									</button>
								);
							})}
						</div>

						<div className="flex w-full flex-col gap-3 sm:flex-row sm:items-end lg:w-auto">
							<div className="flex w-full flex-col gap-1.5 sm:w-48">
								<label htmlFor="user-status-filter" className="text-xs font-medium text-base-content/70">
									Status akun
								</label>
								<select id="user-status-filter" value={status} onChange={(event) => selectStatus(event.target.value)} className="select w-full border-base-300 bg-base-100 text-sm">
									{STATUS_FILTERS.map((option) => (
										<option key={option.value || "all"} value={option.value}>
											{option.label}
										</option>
									))}
								</select>
							</div>

							<form onSubmit={submitSearch} role="search" className="flex w-full items-end gap-2 sm:w-auto">
								<div className="flex w-full flex-col gap-1.5 sm:w-64">
									<label htmlFor="user-search" className="text-xs font-medium text-base-content/70">
										Cari pengguna
									</label>
									<div className="input flex w-full items-center gap-2.5 border-base-300 bg-base-100">
										<FiSearch className="size-4 shrink-0 text-base-content/40" aria-hidden="true" />
										<input
											id="user-search"
											type="search"
											value={searchInput}
											onChange={(event) => setSearchInput(event.target.value)}
											placeholder="Nama atau email"
											className="grow text-sm placeholder:text-base-content/40"
										/>
									</div>
								</div>
							</form>
						</div>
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
				<UserListTable
					users={users}
					meta={meta}
					loading={loading}
					hasFilters={hasFilters}
					page={page}
					currentUserId={currentUser?.id}
					onPageChange={handlePageChange}
					onSelectStatus={requestStatusChange}
					onResetFilters={resetFilters}
				/>
			)}

			{confirmTarget && (
				<StatusChangeDialog
					user={confirmTarget.user}
					nextStatus={confirmTarget.nextStatus}
					submitting={submitting}
					error={submitError?.message}
					onConfirm={handleStatusConfirm}
					onCancel={() => {
						if (submitting) return;
						setConfirmTarget(null);
					}}
				/>
			)}
		</section>
	);
};

export default ManageUserPage;
