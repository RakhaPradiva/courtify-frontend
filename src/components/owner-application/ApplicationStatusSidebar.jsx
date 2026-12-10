import { FiCheck, FiCheckCircle, FiClock, FiFileText, FiShield, FiXCircle } from "react-icons/fi";
import { APPLICATION_STATUSES, getApplicationStatusMeta } from "../../lib/constants";
import { formatDateIndo } from "../../lib/format";
import { Alert, EmptyState, ErrorState, Skeleton } from "../common";

const VERIFICATION_CHECKLIST = [
	"Foto atau pindaian KTP, NPWP, atau NIB terlihat utuh dan tidak buram.",
	"Nomor telepon aktif untuk konfirmasi tim Courtify.",
	"Info usaha sesuai dokumen resmi yang diajukan.",
];

const StatusSteps = ({ status }) => {
	const isApproved = status === APPLICATION_STATUSES.APPROVED;
	const isRejected = status === APPLICATION_STATUSES.REJECTED;
	const isReviewed = isApproved || isRejected;

	return (
		<ul className="steps steps-vertical text-xs" aria-label="Tahapan pengajuan">
			<li className="step step-primary">
				<span className="step-icon">
					<FiCheck aria-hidden="true" />
				</span>
				<div className="text-left">
					<p className="font-semibold text-base-content">Pengajuan terkirim</p>
					<p className="text-secondary">Berkas diterima sistem</p>
				</div>
			</li>

			<li className={`step ${isReviewed ? "step-primary" : "step-warning"}`}>
				<span className="step-icon">{isReviewed ? <FiCheck aria-hidden="true" /> : <FiClock aria-hidden="true" />}</span>
				<div className="text-left">
					<p className={`font-semibold ${isReviewed ? "text-base-content" : "text-warning"}`}>Peninjauan admin</p>
					<p className="text-secondary">{isReviewed ? "Selesai diperiksa admin" : "Estimasi 1–2 hari kerja"}</p>
				</div>
			</li>

			<li className={`step ${isApproved ? "step-success" : isRejected ? "step-error" : ""}`}>
				<span className="step-icon">{isRejected ? <FiXCircle aria-hidden="true" /> : <FiCheckCircle aria-hidden="true" />}</span>
				<div className="text-left">
					<p className={`font-semibold ${isApproved ? "text-success" : isRejected ? "text-error" : "text-secondary"}`}>
						{isApproved ? "Pengajuan disetujui" : isRejected ? "Pengajuan ditolak" : "Keputusan & aktivasi"}
					</p>
					<p className="text-secondary">
						{isApproved ? "Akun sudah aktif sebagai mitra owner" : isRejected ? "Perbaiki data dan ajukan ulang" : "Akses dashboard owner dibuka"}
					</p>
				</div>
			</li>
		</ul>
	);
};

const ApplicationStatusSidebar = ({ application, loading, error, onRetry }) => {
	const statusMeta = application ? getApplicationStatusMeta(application.status) : null;

	return (
		<aside className="min-w-0 space-y-4 lg:sticky lg:top-6 lg:col-span-4" aria-label="Informasi pengajuan">
			<section className="card card-border border-base-300 bg-base-100" aria-labelledby="application-status-heading">
				<div className="card-body gap-4 p-5">
					<div className="flex items-start justify-between gap-3">
						<div>
							<h2 id="application-status-heading" className="text-base font-bold">
								Status pengajuan terakhir
							</h2>
							{application && !loading && (
								<p className="mt-1 text-xs text-secondary">
									ID #{application.id} · {formatDateIndo(application.created_at)}
								</p>
							)}
						</div>
						{statusMeta && !loading && <span className={`badge shrink-0 ${statusMeta.badgeClass}`}>{statusMeta.label}</span>}
					</div>

					{loading && (
						<div className="space-y-3" role="status" aria-busy="true" aria-label="Memuat status pengajuan">
							<Skeleton className="h-4 w-2/3 rounded-field" />
							<Skeleton className="h-16 w-full rounded-box" />
							<Skeleton className="h-12 w-full rounded-box" />
						</div>
					)}

					{!loading && error && (
						<ErrorState
							error={error}
							onRetry={onRetry}
							size="xs"
							title="Status pengajuan gagal dimuat"
							description={error.message || "Terjadi kesalahan saat menghubungi server."}
						/>
					)}

					{!loading && !error && !application && (
						<EmptyState
							icon={FiFileText}
							title="Belum ada pengajuan"
							description="Isi formulir untuk mendaftar sebagai mitra owner Courtify."
							compact
						/>
					)}

					{!loading && !error && application && (
						<>
							<StatusSteps status={application.status} />

							{application.business_name && (
								<div className="rounded-box border border-base-300 bg-base-200/60 p-3 text-xs">
									<p className="text-secondary">Nama usaha diajukan</p>
									<p className="mt-0.5 font-semibold text-base-content">{application.business_name}</p>
								</div>
							)}

							{application.admin_note ? (
								<Alert
									variant={application.status === APPLICATION_STATUSES.REJECTED ? "error" : "warning"}
									size="xs"
									title="Catatan admin"
								>
									{application.admin_note}
								</Alert>
							) : (
								application.status === APPLICATION_STATUSES.PENDING && (
									<Alert variant="warning" size="xs" title="Sedang ditinjau">
										Pengajuan sedang diperiksa tim Courtify. Estimasi verifikasi 1–2 hari kerja.
									</Alert>
								)
							)}
						</>
					)}
				</div>
			</section>

			<section className="card card-border border-base-300 bg-base-200/70" aria-labelledby="verification-guide-heading">
				<div className="card-body gap-3 p-5">
					<h2 id="verification-guide-heading" className="flex items-center gap-2 text-sm font-bold">
						<FiShield className="text-primary" aria-hidden="true" />
						Panduan verifikasi
					</h2>
					<ul className="space-y-2 text-xs text-secondary">
						{VERIFICATION_CHECKLIST.map((tip) => (
							<li key={tip} className="flex items-start gap-2">
								<FiCheck className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
								<span>{tip}</span>
							</li>
						))}
					</ul>
				</div>
			</section>
		</aside>
	);
};

export default ApplicationStatusSidebar;
