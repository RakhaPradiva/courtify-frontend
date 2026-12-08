import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FiX } from "react-icons/fi";
import { adminApi } from "../../api";
import { mapServerErrorsToForm, useMutation } from "../../hooks";
import { rejectApplicationSchema } from "../../lib/schemas";

const RejectApplicationDialog = ({ application, onRejected, onCancel }) => {
	const dialogRef = useRef(null);
	const { run: rejectApplication, loading: submitting, error: submitError, resetError } = useMutation(adminApi.rejectOwnerApplication);

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(rejectApplicationSchema),
		defaultValues: { admin_note: "" },
	});

	useEffect(() => {
		const dialog = dialogRef.current;
		if (dialog && !dialog.open) dialog.showModal();
	}, []);

	const closeDialog = () => {
		if (submitting) return;
		dialogRef.current?.close();
	};

	const onSubmit = async (values) => {
		resetError();
		const result = await rejectApplication(application.id, values.admin_note);

		if (!result.ok) {
			if (result.error?.status === 422 && result.error?.errors) {
				mapServerErrorsToForm(result.error.errors, setError);
			}
			return;
		}

		// Parent melepas dialog ini dari pohon komponen setelah status pengajuan berubah.
		onRejected(result.response?.message || "Pengajuan ditolak.");
	};

	return (
		<dialog
			ref={dialogRef}
			className="modal"
			aria-labelledby="reject-application-title"
			onCancel={(event) => {
				event.preventDefault();
				closeDialog();
			}}
			onClick={(event) => {
				if (event.target === dialogRef.current) closeDialog();
			}}
			onClose={onCancel}
		>
			<div className="modal-box max-w-lg">
				<form onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={submitting} className="space-y-4">
					<div className="flex items-start justify-between gap-3">
						<div>
							<h2 id="reject-application-title" className="text-lg font-bold">
								Tolak pengajuan
							</h2>
							<p className="mt-1 text-sm text-base-content/65">{application?.business_name}</p>
						</div>
						<button type="button" className="btn btn-ghost btn-sm btn-square shrink-0" aria-label="Tutup form penolakan" disabled={submitting} onClick={closeDialog}>
							<FiX aria-hidden="true" />
						</button>
					</div>

					<fieldset className="fieldset" disabled={submitting}>
						<legend className="fieldset-legend">
							Catatan admin{" "}
							<span className="text-error" aria-hidden="true">
								*
							</span>
						</legend>
						<textarea
							id="reject-admin-note"
							rows={4}
							className={`textarea w-full ${errors.admin_note ? "textarea-error" : ""}`}
							placeholder="Tulis alasan penolakan agar pemohon dapat memperbaiki pengajuannya."
							aria-invalid={Boolean(errors.admin_note)}
							{...register("admin_note")}
						/>
						{errors.admin_note ? (
							<p role="alert" className="text-xs font-medium text-error">
								{errors.admin_note.message}
							</p>
						) : (
							<p className="label">Catatan ini akan ditampilkan ke pemohon pada halaman status pengajuan.</p>
						)}
					</fieldset>

					{submitError && submitError.status !== 422 && (
						<p role="alert" className="text-sm font-medium text-error">
							{submitError.message || "Gagal menolak pengajuan. Silakan coba lagi."}
						</p>
					)}

					<div className="modal-action">
						<button type="button" className="btn btn-sm" disabled={submitting} onClick={closeDialog}>
							Batal
						</button>
						<button type="submit" className="btn btn-error btn-sm font-semibold" disabled={submitting}>
							{submitting ? (
								<>
									<span className="loading loading-spinner loading-xs" aria-hidden="true" />
									Memproses...
								</>
							) : (
								"Tolak pengajuan"
							)}
						</button>
					</div>
				</form>
			</div>
		</dialog>
	);
};

export default RejectApplicationDialog;