import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FiAlertCircle, FiArrowRight, FiCheckCircle, FiChevronLeft, FiClock } from "react-icons/fi";
import { ownerApplicationsApi } from "../../api";
import { Alert } from "../../components/common";
import { ApplicationStatusSidebar, DocumentUploadZone } from "../../components/owner-application";
import { mapServerErrorsToForm, useApi, useMutation } from "../../hooks";
import { ownerApplicationSchema } from "../../lib/schemas";
import { APPLICATION_STATUSES } from "../../lib/constants";

const MAX_REASON_LENGTH = 1000;
const MIN_REASON_LENGTH = 20;

const SectionHeading = ({ id, number, title, description }) => (
	<div className="flex items-start gap-3">
		<span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-content">{number}</span>
		<div>
			<h2 id={id} className="text-sm font-bold sm:text-base">
				{title}
			</h2>
			{description && <p className="text-xs text-secondary">{description}</p>}
		</div>
	</div>
);

const OwnerApplicationPage = () => {
	const navigate = useNavigate();
	const filesRef = useRef([]);
	const [uploadedFiles, setUploadedFiles] = useState([]);
	const [uploadError, setUploadError] = useState("");
	const [submitSuccess, setSubmitSuccess] = useState("");

	const {
		data: latestApplication,
		loading: loadingStatus,
		error: statusError,
		refetch: refetchStatus,
	} = useApi((signal) => ownerApplicationsApi.getMyLatestApplication({ signal }));

	const { run: submitApplication, loading: submitting, error: submitError, resetError } = useMutation(ownerApplicationsApi.submitApplication);

	const {
		register,
		control,
		handleSubmit,
		setValue,
		setError,
		clearErrors,
		reset,
		formState: { errors, isSubmitted },
	} = useForm({
		resolver: zodResolver(ownerApplicationSchema),
		defaultValues: {
			business_name: "",
			phone: "",
			venue_address: "",
			identity: null,
			reason: "",
		},
	});

	const reasonValue = useWatch({ control, name: "reason", defaultValue: "" });
	const reasonLength = reasonValue.length;

	const hasPendingApplication = latestApplication?.status === APPLICATION_STATUSES.PENDING;
	const hasApprovedApplication = latestApplication?.status === APPLICATION_STATUSES.APPROVED;
	const isFormLocked = hasPendingApplication || hasApprovedApplication;

	useEffect(() => {
		filesRef.current = uploadedFiles;
	}, [uploadedFiles]);

	useEffect(() => {
		return () => {
			filesRef.current.forEach((item) => {
				if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
			});
		};
	}, []);

	const handleFilesChange = (nextFiles) => {
		setUploadedFiles(nextFiles);
		setSubmitSuccess("");
		resetError();
		clearErrors("identity");
		setValue("identity", nextFiles[0]?.file ?? null, {
			shouldValidate: isSubmitted,
			shouldDirty: true,
		});
	};

	const onSubmit = async (values) => {
		setSubmitSuccess("");
		resetError();

		const result = await submitApplication(values);
		if (!result.ok) {
			if (result.error?.status === 422 && result.error?.errors) {
				mapServerErrorsToForm(result.error.errors, setError);
			}
			return;
		}

		uploadedFiles.forEach((item) => {
			if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
		});
		setUploadedFiles([]);
		setUploadError("");
		reset();
		navigate("/profile", {
			replace: true,
			state: {
				ownerApplicationNotice: result.response?.message || "Pengajuan mitra Owner berhasil dikirim dan sedang menunggu verifikasi admin.",
			},
		});
	};

	const onInvalid = (formErrors) => {
		if (formErrors.identity) {
			document.getElementById("owner-identity-upload-btn")?.focus();
		}
	};

	return (
		<section className="mx-auto w-full max-w-7xl px-4 pb-12 pt-4 sm:px-8 lg:px-12" aria-labelledby="owner-application-heading">
			<nav className="breadcrumbs mb-2 text-sm text-secondary" aria-label="Jejak navigasi">
				<ul>
					<li>
						<Link to="/profile" className="inline-flex items-center gap-1">
							<FiChevronLeft aria-hidden="true" />
							Kembali ke Profil Saya
						</Link>
					</li>
					<li>
						<span aria-current="page">Pengajuan Mitra Owner</span>
					</li>
				</ul>
			</nav>

			<header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-base-300 pb-5">
				<div className="max-w-2xl space-y-1.5">
					<h1 id="owner-application-heading" className="text-2xl font-bold sm:text-3xl">
						Pengajuan Mitra Owner Courtify
					</h1>
					<p className="text-sm text-secondary">Lengkapi informasi usaha dan berkas identitas untuk diverifikasi admin sebelum mendaftarkan venue Anda di Courtify.</p>
				</div>
				<span className="badge badge-primary badge-soft">Verifikasi 1–2 hari kerja</span>
			</header>

			<div className="grid items-start gap-6 lg:grid-cols-12">
				<form
					onSubmit={handleSubmit(onSubmit, onInvalid)}
					noValidate
					aria-busy={submitting}
					className="min-w-0 rounded-box border border-base-300 bg-base-100 p-5 sm:p-7 lg:col-span-8"
				>
					{hasPendingApplication && (
						<Alert className="alert-warning mb-6 text-sm">
							<FiClock className="shrink-0" aria-hidden="true" />
							<span>Anda sudah memiliki pengajuan yang sedang ditinjau. Anda dapat mengajukan kembali jika pengajuan sebelumnya ditolak.</span>
						</Alert>
					)}

					{hasApprovedApplication && (
						<Alert className="alert-success mb-6 text-sm">
							<FiCheckCircle className="shrink-0" aria-hidden="true" />
							<span>Pengajuan mitra Owner Anda telah disetujui. Silakan akses dashboard Owner untuk mengelola venue.</span>
						</Alert>
					)}

					{submitSuccess && (
						<Alert className="alert-success mb-6 text-sm">
							<FiCheckCircle className="shrink-0" aria-hidden="true" />
							<span>{submitSuccess}</span>
						</Alert>
					)}

					{submitError && submitError.status !== 422 && (
						<Alert className="alert-error mb-6 text-sm">
							<FiAlertCircle className="shrink-0" aria-hidden="true" />
							<span>{submitError.message || "Gagal mengirim pengajuan. Silakan coba lagi."}</span>
						</Alert>
					)}

					{submitError?.status === 422 && !submitError?.errors && (
						<Alert className="alert-error mb-6 text-sm">
							<FiAlertCircle className="shrink-0" aria-hidden="true" />
							<span>{submitError.message}</span>
						</Alert>
					)}

					<div className="space-y-8">
						<section className="space-y-4" aria-labelledby="section-business-heading">
							<SectionHeading
								id="section-business-heading"
								number={1}
								title="Informasi Usaha & Kontak"
								description="Data usaha dan nomor aktif untuk keperluan verifikasi mitra."
							/>

							<div className="grid gap-4 sm:grid-cols-2">
								<fieldset className="fieldset min-w-0" disabled={isFormLocked || submitting}>
									<legend className="fieldset-legend">
										Nama usaha{" "}
										<span className="text-error" aria-hidden="true">
											*
										</span>
									</legend>
									<input
										id="owner-business-name"
										className={`input w-full ${errors.business_name ? "input-error" : ""}`}
										type="text"
										placeholder="Contoh: Arena Futsal Cempaka"
										autoComplete="organization"
										aria-invalid={Boolean(errors.business_name)}
										{...register("business_name")}
									/>
									{errors.business_name ? (
										<p role="alert" className="text-xs font-medium text-error">
											{errors.business_name.message}
										</p>
									) : (
										<p className="label">Gunakan nama resmi usaha atau venue utama.</p>
									)}
								</fieldset>

								<fieldset className="fieldset min-w-0" disabled={isFormLocked || submitting}>
									<legend className="fieldset-legend">
										Nomor telepon
										<span className="text-error" aria-hidden="true">
											*
										</span>
									</legend>
									<input
										id="owner-phone"
										className={`input w-full ${errors.phone ? "input-error" : ""}`}
										type="tel"
										inputMode="numeric"
										placeholder="081234567890"
										autoComplete="tel"
										aria-invalid={Boolean(errors.phone)}
										{...register("phone")}
									/>
									{errors.phone ? (
										<p role="alert" className="text-xs font-medium text-error">
											{errors.phone.message}
										</p>
									) : (
										<p className="label">Masukkan 10–13 digit angka tanpa spasi atau tanda hubung.</p>
									)}
								</fieldset>
							</div>

							<fieldset className="fieldset" disabled={isFormLocked || submitting}>
								<legend className="fieldset-legend">
									Alamat calon venue{" "}
									<span className="text-error" aria-hidden="true">
										*
									</span>
								</legend>
								<textarea
									id="owner-venue-address"
									className={`textarea min-h-22 w-full ${errors.venue_address ? "textarea-error" : ""}`}
									placeholder="Masukkan alamat lengkap: nama jalan, kecamatan, kota, dan kode pos"
									autoComplete="street-address"
									aria-invalid={Boolean(errors.venue_address)}
									{...register("venue_address")}
								/>
								{errors.venue_address && (
									<p role="alert" className="text-xs font-medium text-error">
										{errors.venue_address.message}
									</p>
								)}
							</fieldset>
						</section>

						<div className="divider my-0" />

						<section className="space-y-4" aria-labelledby="section-document-heading">
							<SectionHeading
								id="section-document-heading"
								number={2}
								title="Berkas Identitas Pemilik"
								description="Unggah 1 berkas KTP, NPWP, atau NIB yang jelas untuk proses verifikasi."
							/>
							<DocumentUploadZone
								files={uploadedFiles}
								onFilesChange={handleFilesChange}
								error={uploadError || errors.identity?.message || ""}
								onErrorChange={setUploadError}
								disabled={isFormLocked || submitting}
							/>
						</section>

						<div className="divider my-0" />

						<section className="space-y-4" aria-labelledby="section-reason-heading">
							<SectionHeading
								id="section-reason-heading"
								number={3}
								title="Profil & Alasan Pengajuan"
								description="Ceritakan fasilitas venue dan kebutuhan operasional Anda."
							/>
							<fieldset className="fieldset" disabled={isFormLocked || submitting}>
								<legend className="fieldset-legend">
									Alasan bergabung sebagai mitra Owner{" "}
									<span className="text-error" aria-hidden="true">
										*
									</span>
								</legend>
								<textarea
									id="owner-application-reason"
									className={`textarea min-h-28 w-full ${errors.reason ? "textarea-error" : ""}`}
									placeholder="Ceritakan tentang venue Anda dan alasan bergabung dengan Courtify"
									maxLength={MAX_REASON_LENGTH}
									aria-invalid={Boolean(errors.reason)}
									aria-describedby="owner-reason-help owner-reason-count"
									{...register("reason")}
								/>
								{errors.reason && (
									<p role="alert" className="text-xs font-medium text-error">
										{errors.reason.message}
									</p>
								)}
								<div className="flex items-center justify-between gap-2 pt-1 text-xs text-secondary">
									<span id="owner-reason-help">
										Minimal {MIN_REASON_LENGTH} karakter {reasonLength >= MIN_REASON_LENGTH ? "· Terpenuhi" : ""}
									</span>
									<span id="owner-reason-count" className="tabular-nums" aria-live="polite">
										{reasonLength} / {MAX_REASON_LENGTH}
									</span>
								</div>
							</fieldset>
						</section>
					</div>

					<div className="mt-8 flex flex-col gap-3 border-t border-base-300 pt-5 sm:flex-row sm:items-center sm:justify-between">
						<p className="text-xs text-secondary">Pastikan data usaha dan berkas identitas sudah benar sebelum mengirim.</p>
						<button type="submit" className="btn btn-accent w-full sm:w-auto" disabled={isFormLocked || submitting}>
							{submitting ? (
								<>
									<span className="loading loading-spinner loading-xs" aria-hidden="true" />
									Mengirim...
								</>
							) : (
								<>
									Kirim Pengajuan <FiArrowRight aria-hidden="true" />
								</>
							)}
						</button>
					</div>
				</form>

				<ApplicationStatusSidebar application={latestApplication} loading={loadingStatus} error={statusError} onRetry={refetchStatus} />
			</div>
		</section>
	);
};

export default OwnerApplicationPage;
