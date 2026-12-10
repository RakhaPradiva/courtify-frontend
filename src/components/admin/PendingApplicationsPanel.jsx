import { Link } from "react-router-dom";
import { FiInbox } from "react-icons/fi";
import { getApplicationStatusMeta } from "../../lib/constants";
import { formatDateIndo, formatThousands } from "../../lib/format";
import { EmptyState, ErrorState, Skeleton } from "../common";

const PendingApplicationsPanel = ({ applications, pendingCount, loading, error, onRetry }) => {
	return (
		<section className="card card-border border-base-300 bg-base-100 lg:col-span-3" aria-labelledby="pending-applications-heading" aria-busy={loading}>
			<div className="card-body gap-4 p-5 sm:p-6">
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div>
						<h2 id="pending-applications-heading" className="text-lg font-bold sm:text-xl">
							Perlu ditinjau
						</h2>
						<p className="mt-1 text-sm text-base-content/60">Pengajuan owner yang menunggu verifikasi admin.</p>
					</div>
					{!loading && !error && pendingCount > 0 && <span className="badge badge-soft badge-warning font-medium">{formatThousands(pendingCount)} menunggu</span>}
				</div>

				{error ? (
					<ErrorState
						error={error}
						onRetry={onRetry}
						size="sm"
						title="Pengajuan gagal dimuat"
						description={error.message || "Pengajuan menunggu belum bisa ditampilkan."}
					/>
				) : loading ? (
					<div className="divide-y divide-base-200" role="status" aria-busy="true" aria-label="Memuat pengajuan menunggu">
						{Array.from({ length: 4 }, (_, index) => (
							<div key={index} className="flex items-center justify-between gap-4 py-3.5" aria-hidden="true">
								<div className="min-w-0 flex-1 space-y-2">
									<Skeleton className="h-4 w-40 rounded-field" />
									<Skeleton className="h-3 w-56 rounded-field" />
								</div>
								<Skeleton className="h-5 w-24 shrink-0 rounded-field" />
							</div>
						))}
					</div>
				) : applications.length === 0 ? (
					<EmptyState
						icon={FiInbox}
						title="Tidak ada pengajuan menunggu"
						description="Pengajuan owner yang masuk muncul di sini untuk ditinjau."
						compact
					/>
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
										<span className="text-xs text-base-content/60">{formatDateIndo(application.created_at)}</span>
									</div>
								</li>
							);
						})}
					</ul>
				)}

				{!error && (
					<Link to="/admin/verify" className="btn btn-outline btn-sm w-full sm:w-auto sm:self-start">
						Buka verifikasi owner
					</Link>
				)}
			</div>
		</section>
	);
};

export default PendingApplicationsPanel;
