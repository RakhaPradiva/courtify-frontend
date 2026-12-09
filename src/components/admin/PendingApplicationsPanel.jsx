import { Link } from "react-router-dom";
import { FiInbox } from "react-icons/fi";
import { getApplicationStatusMeta } from "../../lib/constants";
import { formatDateIndo, formatThousands } from "../../lib/format";
import { Alert } from "../common";

const PendingApplicationsPanel = ({ applications, pendingCount, loading, error, onRetry }) => {
	return (
		<section className="card card-border border-base-300 bg-base-100 lg:col-span-3" aria-labelledby="pending-applications-heading" aria-busy={loading}>
			<div className="card-body gap-4 p-5 sm:p-6">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div>
						<h2 id="pending-applications-heading" className="text-lg font-bold sm:text-xl">
							Perlu Ditinjau
						</h2>
						<p className="mt-1 text-sm text-base-content/60">Pengajuan owner yang menunggu verifikasi admin.</p>
					</div>
					{!loading && !error && pendingCount > 0 && <span className="badge badge-soft badge-warning font-medium">{formatThousands(pendingCount)} menunggu</span>}
				</div>

				{error ? (
					<Alert className="alert-error text-sm">
						<span>{error.message || "Pengajuan gagal dimuat."}</span>
						<button type="button" className="btn btn-sm" onClick={onRetry}>
							Coba lagi
						</button>
					</Alert>
				) : loading ? (
					<div className="divide-y divide-base-200" role="status" aria-label="Memuat pengajuan pending">
						{Array.from({ length: 4 }, (_, index) => (
							<div key={index} className="flex items-center justify-between gap-4 py-3.5" aria-hidden="true">
								<div className="min-w-0 flex-1 space-y-2">
									<div className="skeleton h-4 w-40" />
									<div className="skeleton h-3 w-56" />
								</div>
								<div className="skeleton h-5 w-24 shrink-0" />
							</div>
						))}
					</div>
				) : applications.length === 0 ? (
					<div className="flex flex-col items-center px-4 py-10 text-center">
						<span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
							<FiInbox size={22} aria-hidden="true" />
						</span>
						<h3 className="mt-4 text-base font-bold">Tidak ada pengajuan menunggu</h3>
						<p className="mt-1 max-w-sm text-sm text-base-content/60">Pengajuan owner yang masuk akan muncul di sini untuk ditinjau.</p>
					</div>
				) : (
					<ul className="divide-y divide-base-200 border-t border-base-200">
						{applications.map((application) => {
							const applicant = application.user ?? {};
							const statusMeta = getApplicationStatusMeta(application.status);

							return (
								<li key={application.id} className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
									<div className="min-w-0">
										<p className="wrap-break-word font-semibold">{application.business_name}</p>
										<p className="mt-0.5 wrap-break-word text-xs text-base-content/60">
											{applicant.name ?? "Pemohon"} · {applicant.email ?? "Email belum tersedia"}
										</p>
									</div>
									<div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
										<span className={`badge badge-sm ${statusMeta.badgeClass}`}>{statusMeta.label}</span>
										<span className="text-xs text-base-content/55">{formatDateIndo(application.created_at)}</span>
									</div>
								</li>
							);
						})}
					</ul>
				)}

				{!error && (
					<Link to="/admin/verify" className="btn btn-outline btn-sm w-full sm:w-auto sm:self-start">
						Buka Verifikasi Owner
					</Link>
				)}
			</div>
		</section>
	);
};

export default PendingApplicationsPanel;
