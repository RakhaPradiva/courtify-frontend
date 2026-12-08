import { useEffect, useRef } from "react";
import { FiAlertCircle, FiCheckCircle, FiExternalLink, FiFileText, FiX } from "react-icons/fi";
import { adminApi } from "../../api";
import { Alert } from "../common";
import { useApi } from "../../hooks";
import { APPLICATION_STATUSES, getApplicationStatusMeta } from "../../lib/constants";
import { formatDateIndo, formatDateTimeIndo } from "../../lib/format";

const DetailItem = ({ label, children }) => (
	<div className="space-y-1">
		<dt className="text-xs font-medium text-base-content/55">{label}</dt>
		<dd className="wrap-break-word text-sm font-medium text-base-content">{children}</dd>
	</div>
);

const DetailSkeleton = () => (
	<div className="space-y-4" role="status" aria-busy="true" aria-label="Memuat detail pengajuan">
		{Array.from({ length: 5 }, (_, index) => (
			<div key={index} className="space-y-2">
				<div className="skeleton h-3 w-28" />
				<div className="skeleton h-4 w-2/3" />
			</div>
		))}
	</div>
);

const ApplicationDetailDialog = ({ applicationId, onClose, onApprove, onReject }) => {
	const dialogRef = useRef(null);

	const { data, loading, error, refetch } = useApi(
		(signal) => adminApi.getOwnerApplicationDetail(applicationId, { signal }),
		[applicationId],
		{ enabled: Boolean(applicationId) },
	);

	const application = data?.application ?? null;
	const identityUrl = data?.identity_url ?? null;
	const statusMeta = application ? getApplicationStatusMeta(application.status) : null;
	const isPending = application?.status === APPLICATION_STATUSES.PENDING;

	useEffect(() => {
		const dialog = dialogRef.current;
		if (dialog && !dialog.open) dialog.showModal();
	}, []);

	return (
		<dialog
			ref={dialogRef}
			className="modal"
			aria-labelledby="application-detail-title"
			onClose={onClose}
			onClick={(event) => {
				if (event.target === dialogRef.current) dialogRef.current.close();
			}}
		>
			<div className="modal-box max-h-[90vh] w-full max-w-2xl overflow-y-auto p-0">
				<header className="flex items-start justify-between gap-4 border-b border-base-300 px-5 py-4 sm:px-6">
					<div className="min-w-0">
						<p className="text-xs font-medium text-base-content/55">Detail pengajuan</p>
						<h2 id="application-detail-title" className="mt-0.5 wrap-break-word text-lg font-bold">
							{application?.business_name ?? "Memuat pengajuan…"}
						</h2>
					</div>
					<button type="button" className="btn btn-ghost btn-sm btn-square shrink-0" aria-label="Tutup detail pengajuan" onClick={() => dialogRef.current?.close()}>
						<FiX aria-hidden="true" />
					</button>
				</header>

				<div className="space-y-6 px-5 py-5 sm:px-6">
					{loading && <DetailSkeleton />}

					{!loading && error && (
						<Alert className="alert-error text-sm">
							<FiAlertCircle className="shrink-0" aria-hidden="true" />
							<div className="flex-1">
								<p className="font-semibold">Gagal memuat detail pengajuan</p>
								<p className="mt-0.5">{error.message || "Terjadi kesalahan saat menghubungi server."}</p>
							</div>
							<button type="button" className="btn btn-ghost btn-xs" onClick={refetch}>
								Coba lagi
							</button>
						</Alert>
					)}

					{!loading && !error && application && (
						<>
							<div className="flex flex-wrap items-center gap-2">
								{statusMeta && <span className={`badge badge-soft font-medium ${statusMeta.badgeClass}`}>{statusMeta.label}</span>}
								<span className="text-xs text-base-content/55">Diajukan {formatDateIndo(application.created_at)}</span>
							</div>

							<dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
								<DetailItem label="Nama usaha">{application.business_name}</DetailItem>
								<DetailItem label="Nomor telepon">{application.phone || "Belum tersedia"}</DetailItem>
								<DetailItem label="Pemohon">
									{application.user?.name ?? "Pemohon"}
									<span className="block text-xs font-normal text-base-content/60">{application.user?.email ?? "Email belum tersedia"}</span>
								</DetailItem>
								<DetailItem label="Alamat calon venue">{application.venue_address || "Belum tersedia"}</DetailItem>
							</dl>

							<section aria-labelledby="application-detail-reason">
								<h3 id="application-detail-reason" className="text-xs font-medium text-base-content/55">
									Alasan pengajuan
								</h3>
								<p className="mt-1 wrap-break-word whitespace-pre-line text-sm text-base-content/80">{application.reason?.trim() || "Tidak ada alasan."}</p>
							</section>

							<section aria-labelledby="application-detail-identity">
								<h3 id="application-detail-identity" className="text-xs font-medium text-base-content/55">
									Berkas identitas
								</h3>
								{identityUrl ? (
									<a
										href={identityUrl}
										target="_blank"
										rel="noreferrer"
										className="mt-2 flex items-center justify-between gap-3 rounded-box border border-base-300 bg-base-200/60 px-4 py-3 text-sm font-semibold text-primary transition-colors hover:bg-base-200"
									>
										<span className="flex min-w-0 items-center gap-2">
											<FiFileText className="shrink-0" aria-hidden="true" />
											<span className="truncate">Buka berkas identitas</span>
										</span>
										<FiExternalLink className="shrink-0" aria-hidden="true" />
									</a>
								) : (
									<p className="mt-2 text-sm text-base-content/60">Tautan berkas belum tersedia.</p>
								)}
								<p className="mt-2 text-xs text-base-content/50">Tautan aktif selama 15 menit. Muat ulang detail bila sudah kedaluwarsa.</p>
							</section>

							{application.admin_note && (
								<section aria-labelledby="application-detail-note">
									<h3 id="application-detail-note" className="text-xs font-medium text-base-content/55">
										Catatan admin
									</h3>
									<Alert className={`mt-2 text-sm ${application.status === APPLICATION_STATUSES.REJECTED ? "alert-error" : "alert-warning"}`}>
										<span className="whitespace-pre-line">{application.admin_note}</span>
									</Alert>
								</section>
							)}

							{!isPending && application.reviewed_at && (
								<p className="flex items-center gap-2 text-xs text-base-content/55">
									<FiCheckCircle aria-hidden="true" />
									Ditinjau {formatDateTimeIndo(application.reviewed_at)}
								</p>
							)}
						</>
					)}
				</div>

				<footer className="flex flex-col-reverse gap-2 border-t border-base-300 px-5 py-3 sm:flex-row sm:justify-end sm:px-6">
					<button type="button" className="btn btn-sm" onClick={() => dialogRef.current?.close()}>
						Tutup
					</button>

					{isPending && (
						<>
							<button type="button" className="btn btn-soft btn-error btn-sm font-semibold" onClick={() => onReject(application)}>
								Tolak
							</button>
							<button type="button" className="btn btn-primary btn-sm font-semibold" onClick={() => onApprove(application)}>
								Setujui &amp; Jadikan Owner
							</button>
						</>
					)}
				</footer>
			</div>
		</dialog>
	);
};

export default ApplicationDetailDialog;