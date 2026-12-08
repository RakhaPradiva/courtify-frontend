import { FiInfo, FiUsers } from "react-icons/fi";
import { Pagination } from "../common";
import { getUserRoleMeta, getUserStatusMeta, USER_STATUSES } from "../../lib/constants";

const COLUMN_COUNT = 5;

const UserRow = ({ user, currentUserId, onSelectStatus }) => {
	const statusMeta = getUserStatusMeta(user.status);
	const roleMeta = getUserRoleMeta(user.role);
	const isSelf = user.id === currentUserId;
	const isSuspended = user.status === USER_STATUSES.SUSPENDED;

	return (
		<tr className="border-b border-base-200 transition-colors hover:bg-base-200/40">
			<td className="py-3.5 pl-4 pr-3 sm:pl-6">
				<p className="font-semibold text-base-content">{user.name}</p>
				{user.phone ? <p className="text-xs text-base-content/60">{user.phone}</p> : null}
			</td>
			<td className="break-words px-3 py-3.5 text-base-content/80">{user.email}</td>
			<td className="px-3 py-3.5">
				<span className="text-base-content/80">{roleMeta.label}</span>
			</td>
			<td className="px-3 py-3.5">
				<span className={`badge badge-sm whitespace-nowrap font-medium ${statusMeta.badgeClass}`}>{statusMeta.label}</span>
			</td>
			<td className="whitespace-nowrap py-3.5 pl-3 pr-4 text-right sm:pr-6">
				{isSelf ? (
					<span className="inline-flex items-center gap-1.5 text-xs font-semibold text-base-content/45" title="Anda tidak dapat mengubah status akun sendiri">
						Akun Anda
					</span>
				) : (
					<button
						type="button"
						className={`btn btn-xs font-semibold ${isSuspended ? "btn-outline btn-primary" : "btn-outline btn-error"}`}
						aria-label={`${isSuspended ? "Aktifkan" : "Tangguhkan"} akun ${user.name}`}
						onClick={() => onSelectStatus(user)}
					>
						{isSuspended ? "Aktifkan" : "Tangguhkan"}
					</button>
				)}
			</td>
		</tr>
	);
};

const UserTableSkeleton = () => (
	<div className="overflow-x-auto" role="status" aria-busy="true" aria-label="Memuat daftar pengguna">
		<table className="table w-full">
			<tbody>
				{Array.from({ length: 5 }, (_, rowIndex) => (
					<tr key={rowIndex} aria-hidden="true">
						{Array.from({ length: COLUMN_COUNT }, (_, cellIndex) => (
							<td key={cellIndex} className="px-3 py-4 first:pl-4 sm:first:pl-6">
								<div className="skeleton h-4 w-24" />
							</td>
						))}
					</tr>
				))}
			</tbody>
		</table>
	</div>
);

const UserEmptyState = ({ hasFilters, onResetFilters }) => (
	<div className="flex flex-col items-center px-6 py-14 text-center">
		<span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
			<FiUsers size={22} aria-hidden="true" />
		</span>
		<h2 className="mt-4 text-base font-bold text-base-content">{hasFilters ? "Pengguna tidak ditemukan" : "Belum ada pengguna"}</h2>
		<p className="mt-1 max-w-md text-sm text-base-content/60">
			{hasFilters ? "Coba ubah kata kunci, peran, atau status untuk menemukan akun yang dimaksud." : "Akun yang mendaftar ke Courtify akan muncul di sini."}
		</p>
		{hasFilters && (
			<button type="button" className="btn btn-outline btn-sm mt-4" onClick={onResetFilters}>
				Reset filter
			</button>
		)}
	</div>
);

const UserListTable = ({ users, meta, loading, hasFilters, page, currentUserId, onPageChange, onSelectStatus, onResetFilters }) => {
	const userList = Array.isArray(users) ? users : [];

	if (loading && userList.length === 0) {
		return (
			<section className="card card-border overflow-hidden border-base-300 bg-base-100" aria-label="Daftar pengguna">
				<UserTableSkeleton />
			</section>
		);
	}

	if (!loading && userList.length === 0) {
		return (
			<section className="card card-border border-base-300 bg-base-100" aria-label="Daftar pengguna">
				<UserEmptyState hasFilters={hasFilters} onResetFilters={onResetFilters} />
			</section>
		);
	}

	return (
		<section className="card card-border overflow-hidden border-base-300 bg-base-100" aria-label="Daftar pengguna" aria-busy={loading}>
			<p className="border-b border-base-300 px-4 py-2 text-xs text-base-content/50 sm:hidden">Geser tabel ke samping untuk melihat kolom lainnya.</p>
			<div className="overflow-x-auto" role="region" aria-label="Tabel pengguna, dapat digeser horizontal" tabIndex={0}>
				<table className="table w-full">
					<caption className="sr-only">Daftar akun pengguna Courtify beserta peran dan status akses</caption>
					<thead>
						<tr className="border-b border-base-300 text-xs font-semibold text-base-content/60">
							<th scope="col" className="py-3 pl-4 pr-3 text-left font-semibold sm:pl-6">
								Pengguna
							</th>
							<th scope="col" className="px-3 py-3 text-left font-semibold">
								Email
							</th>
							<th scope="col" className="px-3 py-3 text-left font-semibold">
								Peran
							</th>
							<th scope="col" className="px-3 py-3 text-left font-semibold">
								Status
							</th>
							<th scope="col" className="py-3 pl-3 pr-4 text-right font-semibold sm:pr-6">
								<span className="sr-only">Aksi</span>
							</th>
						</tr>
					</thead>
					<tbody className="text-xs sm:text-[13px]">
						{userList.map((user) => (
							<UserRow key={user.id} user={user} currentUserId={currentUserId} onSelectStatus={onSelectStatus} />
						))}
					</tbody>
				</table>
			</div>

			<div className="flex flex-col gap-3 border-t border-base-300 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
				<p className="flex items-center gap-2 text-xs text-base-content/55" aria-live="polite">
					<FiInfo aria-hidden="true" />
					{loading ? "Memuat pengguna…" : `Menampilkan ${userList.length} dari ${meta?.total ?? userList.length} pengguna · akun ditangguhkan tidak dapat masuk`}
				</p>
				<Pagination currentPage={meta?.current_page ?? page} lastPage={meta?.last_page ?? 1} onPageChange={onPageChange} label="Navigasi halaman pengguna" />
			</div>
		</section>
	);
};

export default UserListTable;