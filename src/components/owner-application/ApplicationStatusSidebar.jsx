import { FiAlertCircle, FiCheck, FiCheckCircle, FiClock, FiFileText, FiRefreshCw, FiShield, FiXCircle } from "react-icons/fi";
import { APPLICATION_STATUSES, getApplicationStatusMeta } from "../../lib/constants";
import { formatDateIndo } from "../../lib/format";
import { Alert } from "../common";

const VERIFICATION_CHECKLIST = [
	"Foto atau pindaian KTP, NPWP, atau NIB terlihat utuh dan tidak buram.",
	"Nomor telepon aktif untuk konfirmasi tim Courtify.",
	"Informasi usaha sesuai dengan dokumen resmi yang diajukan.",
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
					<p className="font-semibold text-base-content">Pengajuan Terkirim</p>
					<p className="text-secondary">Berkas diterima oleh sistem</p>
				</div>
			</li>

			<li className={`step ${isReviewed ? "step-primary" : "step-warning"}`}>
				<span className="step-icon">{isReviewed ? <FiCheck aria-hidden="true" /> : <FiClock aria-hidden="true" />}</span>
				<div className="text-left">
					<p className={`font-semibold ${isReviewed ? "text-base-content" : "text-warning"}`}>Peninjauan Admin</p>
					<p className="text-secondary">{isReviewed ? "Selesai diperiksa admin" : "Estimasi 1–2 hari kerja"}</p>
				</div>
			</li>

			<li className={`step ${isApproved ? "step-success" : isRejected ? "step-error" : ""}`}>
				<span className="step-icon">{isRejected ? <FiXCircle aria-hidden="true" /> : <FiCheckCircle aria-hidden="true" />}</span>
				<div className="text-left">
					<p className={`font-semibold ${isApproved ? "text-success" : isRejected ? "text-error" : "text-secondary"}`}>
						{isApproved ? "Pengajuan Disetujui" : isRejected ? "Pengajuan Ditolak" : "Keputusan & Aktivasi"}
					</p>
					<p className="text-secondary">
						{isApproved ? "Akun Anda telah aktif sebagai mitra Owner" : isRejected ? "Perbaiki data dan ajukan ulang" : "Akses dashboard owner dibuka"}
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
								Status Pengajuan Terakhir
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
							<div className="h-4 w-2/3 animate-pulse rounded bg-base-300" />
							<div className="h-16 w-full animate-pulse rounded-box bg-base-200" />
							<div className="h-12 w-full animate-pulse rounded-box bg-base-200" />
						</div>
					)}

					{!loading && error && (
						<Alert className="alert-error text-xs">
							<FiAlertCircle className="shrink-0" aria-hidden="true" />
							<div className="flex-1">
								<p className="font-semibold">Gagal memuat status pengajuan</p>
								<p className="mt-0.5">{error.message || "Terjadi kesalahan saat menghubungi server."}</p>
							</div>
							{onRetry && (
								<button type="button" className="btn btn-ghost btn-xs" onClick={onRetry}>
									<FiRefreshCw aria-hidden="true" />
									Coba lagi
								</button>
							)}
						</Alert>
					)}

					{!loading && !error && !application && (
						<div className="rounded-box border border-dashed border-base-300 bg-base-200/60 p-4 text-center">
							<FiFileText className="mx-auto size-7 text-secondary" aria-hidden="true" />
							<p className="mt-2 text-sm font-semibold">Belum ada pengajuan</p>
							<p className="mt-1 text-xs text-secondary">Isi formulir untuk mengajukan diri sebagai mitra Owner Courtify.</p>
						</div>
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
								<Alert className={`text-xs ${application.status === APPLICATION_STATUSES.REJECTED ? "alert-error" : "alert-warning"}`}>
									<div>
										<p className="font-semibold">Catatan admin</p>
										<p className="mt-0.5 text-base-content">{application.admin_note}</p>
									</div>
								</Alert>
							) : (
								application.status === APPLICATION_STATUSES.PENDING && (
									<Alert className="alert-warning text-xs">
										<div>
											<p className="font-semibold">Sedang ditinjau</p>
											<p className="mt-0.5 text-base-content">Pengajuan Anda sedang diperiksa tim Courtify. Estimasi verifikasi 1–2 hari kerja.</p>
										</div>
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
						Panduan Verifikasi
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
