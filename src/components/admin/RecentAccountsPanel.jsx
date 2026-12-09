import { Link } from "react-router-dom";
import { FiUsers } from "react-icons/fi";
import { getUserRoleMeta, getUserStatusMeta } from "../../lib/constants";
import { formatDateIndo } from "../../lib/format";
import { Alert } from "../common";

const RecentAccountsPanel = ({ accounts, loading, error, onRetry }) => {
	return (
		<section className="card card-border border-base-300 bg-base-100" aria-labelledby="recent-accounts-heading" aria-busy={loading}>
			<div className="card-body gap-4 p-5 sm:p-6">
				<div>
					<h2 id="recent-accounts-heading" className="text-lg font-bold">
						Akun Terbaru
					</h2>
					<p className="mt-1 text-sm text-base-content/60">Pendaftar terakhir di platform.</p>
				</div>

				{error ? (
					<Alert className="alert-error text-sm">
						<span>{error.message || "Akun gagal dimuat."}</span>
						<button type="button" className="btn btn-sm" onClick={onRetry}>
							Coba lagi
						</button>
					</Alert>
				) : loading ? (
					<div className="divide-y divide-base-200" role="status" aria-label="Memuat akun terbaru">
						{Array.from({ length: 4 }, (_, index) => (
							<div key={index} className="flex items-center justify-between gap-3 py-3.5" aria-hidden="true">
								<div className="min-w-0 flex-1 space-y-2">
									<div className="skeleton h-4 w-32" />
									<div className="skeleton h-3 w-44" />
								</div>
								<div className="skeleton h-5 w-16 shrink-0" />
							</div>
						))}
					</div>
				) : accounts.length === 0 ? (
					<div className="flex flex-col items-center px-4 py-8 text-center">
						<span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
							<FiUsers size={22} aria-hidden="true" />
						</span>
						<h3 className="mt-4 text-base font-bold">Belum ada akun</h3>
						<p className="mt-1 max-w-xs text-sm text-base-content/60">Akun yang mendaftar ke Courtify akan muncul di sini.</p>
					</div>
				) : (
					<ul className="divide-y divide-base-200 border-t border-base-200">
						{accounts.map((account) => {
							const roleMeta = getUserRoleMeta(account.role);
							const statusMeta = getUserStatusMeta(account.status);
							const displayName = account.name || account.email || "Pengguna";

							return (
								<li key={account.id} className="flex items-start justify-between gap-3 py-3.5">
									<div className="min-w-0">
										<p className="wrap-break-word font-semibold">{displayName}</p>
										<p className="mt-0.5 break-all text-xs text-base-content/60">{account.email}</p>
										<p className="mt-1 text-xs text-base-content/50">Terdaftar {formatDateIndo(account.created_at)}</p>
									</div>
									<div className="flex shrink-0 flex-col items-end gap-1">
										<span className="badge badge-soft badge-primary badge-sm font-medium">{roleMeta.label}</span>
										<span className={`badge badge-sm font-medium ${statusMeta.badgeClass}`}>{statusMeta.label}</span>
									</div>
								</li>
							);
						})}
					</ul>
				)}

				{!error && (
					<Link to="/admin/users" className="btn btn-outline btn-sm w-full">
						Kelola Pengguna
					</Link>
				)}
			</div>
		</section>
	);
};

export default RecentAccountsPanel;
