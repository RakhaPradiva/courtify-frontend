import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FiAlertCircle, FiX } from "react-icons/fi";
import { ownerApi } from "../../api";
import { Alert } from "../common";
import { mapServerErrorsToForm, useMutation } from "../../hooks";
import { courtSchema } from "../../lib/schemas";

const getCourtDefaults = (venueId, court) => ({
	venue_id: Number(venueId),
	name: court?.name ?? "",
	surface: court?.surface ?? "",
	is_indoor: court?.is_indoor ?? true,
	is_active: court?.is_active ?? true,
});

const CourtFormDialog = ({ onClose, venueId, court, onSaved }) => {
	const dialogRef = useRef(null);
	const mutator = (values) => {
		const { venue_id, ...payload } = values;
		payload.surface = (payload.surface ?? "").trim();
		return court ? ownerApi.updateCourt(court.id, payload) : ownerApi.createCourt({ ...payload, venue_id });
	};
	const { run: saveCourt, loading: submitting, error: submitError, resetError } = useMutation(mutator);

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(courtSchema),
		defaultValues: getCourtDefaults(venueId, court),
	});

	// Dialog di-mount hanya saat dibuka, sehingga nilai awal form sudah benar
	// tanpa perlu reset() setelah field terdaftar (reset di effect membuat
	// react-hook-form kehilangan referensi field).
	useEffect(() => {
		const dialog = dialogRef.current;
		if (dialog && !dialog.open) dialog.showModal();
	}, []);

	const onSubmit = async (values) => {
		resetError();
		const result = await saveCourt(values);

		if (!result.ok) {
			if (result.error?.status === 422 && result.error?.errors) {
				mapServerErrorsToForm(result.error.errors, setError);
			}
			return;
		}

		onSaved(result.data, result.response?.message || `Lapangan berhasil ${court ? "diperbarui" : "ditambahkan"}.`);
		onClose();
	};

	return (
		<dialog
			ref={dialogRef}
			className="modal"
			aria-labelledby="court-form-title"
			onClose={onClose}
			onCancel={(event) => {
				if (submitting) event.preventDefault();
			}}
			onClick={(event) => {
				if (event.target === dialogRef.current && !submitting) dialogRef.current.close();
			}}
		>
			<div className="modal-box max-h-[90vh] w-full max-w-xl overflow-y-auto p-0">
				<div className="flex items-start justify-between gap-4 border-b border-base-300 px-5 py-4 sm:px-6">
					<div>
						<h2 id="court-form-title" className="text-lg font-bold">
							{court ? "Ubah Lapangan" : "Tambah Lapangan"}
						</h2>
						<p className="mt-1 text-xs text-base-content/60">Atur identitas dan status lapangan.</p>
					</div>
					<button type="button" className="btn btn-ghost btn-sm btn-square" aria-label="Tutup dialog" disabled={submitting} onClick={() => dialogRef.current?.close()}>
						<FiX aria-hidden="true" />
					</button>
				</div>

				<form onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={submitting}>
					<div className="space-y-4 px-5 py-5 sm:px-6">
						{submitError && (
							<Alert className="alert-error text-sm">
								<FiAlertCircle className="shrink-0" aria-hidden="true" />
								<span>{submitError.message}</span>
							</Alert>
						)}

						<fieldset className="fieldset" disabled={submitting}>
							<legend className="fieldset-legend">Nama lapangan</legend>
							<input
								id="court-name"
								type="text"
								maxLength={100}
								autoFocus
								className={`input w-full ${errors.name ? "input-error" : ""}`}
								aria-invalid={Boolean(errors.name)}
								aria-describedby={errors.name ? "court-name-error" : undefined}
								{...register("name")}
							/>
							{errors.name && (
								<p id="court-name-error" role="alert" className="text-xs font-medium text-error">
									{errors.name.message}
								</p>
							)}
						</fieldset>

						<fieldset className="fieldset" disabled={submitting}>
							<legend className="fieldset-legend">Jenis permukaan</legend>
							<input
								id="court-surface"
								type="text"
								maxLength={50}
								placeholder="Contoh: Rumput sintetis"
								className={`input w-full ${errors.surface ? "input-error" : ""}`}
								aria-invalid={Boolean(errors.surface)}
								aria-describedby={errors.surface ? "court-surface-error" : undefined}
								{...register("surface")}
							/>
							{errors.surface && (
								<p id="court-surface-error" role="alert" className="text-xs font-medium text-error">
									{errors.surface.message}
								</p>
							)}
						</fieldset>

						<div className="grid gap-3 sm:grid-cols-2">
							<label className="flex items-center gap-3 rounded-box border border-base-300 p-3 text-sm">
								<input type="checkbox" className="toggle toggle-primary" disabled={submitting} {...register("is_indoor")} />
								<span>Lapangan indoor</span>
							</label>
							<label className="flex items-center gap-3 rounded-box border border-base-300 p-3 text-sm">
								<input type="checkbox" className="toggle toggle-primary" disabled={submitting} {...register("is_active")} />
								<span>Lapangan aktif</span>
							</label>
						</div>
					</div>

					<div className="flex flex-col-reverse gap-2 border-t border-base-300 bg-base-200/60 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
						<button type="button" className="btn btn-ghost" disabled={submitting} onClick={() => dialogRef.current?.close()}>
							Batal
						</button>
						<button type="submit" className="btn btn-primary font-semibold" disabled={submitting}>
							{submitting ? (
								<>
									<span className="loading loading-spinner loading-xs" aria-hidden="true" />
									Menyimpan...
								</>
							) : court ? (
								"Simpan Perubahan"
							) : (
								"Simpan Lapangan"
							)}
						</button>
					</div>
				</form>
			</div>
			<form method="dialog" className="modal-backdrop">
				<button aria-label="Tutup dialog" disabled={submitting}>
					Tutup
				</button>
			</form>
		</dialog>
	);
};

export default CourtFormDialog;
