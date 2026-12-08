import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FiAlertCircle, FiUploadCloud, FiX } from "react-icons/fi";
import { ownerApi } from "../../api";
import { Alert } from "../common";
import { mapServerErrorsToForm, useMutation } from "../../hooks";
import { updateVenueSchema } from "../../lib/schemas";
import { STORAGE_URL, UPLOAD_LIMITS } from "../../lib/constants";

const parseFacilities = (value) =>
	value
		.split(",")
		.map((item) => item.trim())
		.filter(Boolean);

const toTimeValue = (value) => {
	if (typeof value !== "string") return "";
	const trimmed = value.trim();
	if (!trimmed) return "";
	return trimmed.length === 5 ? `${trimmed}:00` : trimmed;
};

const getVenueFormDefaults = (venue) => ({
	name: venue?.name ?? "",
	address: venue?.address ?? "",
	city: venue?.city ?? "",
	description: venue?.description ?? "",
	phone: venue?.phone ?? "",
	facilities: [],
	open_time: toTimeValue(venue?.open_time) || "08:00:00",
	close_time: toTimeValue(venue?.close_time) || "22:00:00",
	venue_photo: null,
});

const EditVenueDialog = ({ venue, onClose, onSaved }) => {
	const [selectedPhotoUrl, setSelectedPhotoUrl] = useState("");
	const [facilitiesInput, setFacilitiesInput] = useState(() =>
		Array.isArray(venue?.facilities) ? venue.facilities.join(", ") : "",
	);
	const [uploadError, setUploadError] = useState("");
	const dialogRef = useRef(null);
	const previewUrlRef = useRef("");
	const photoInputRef = useRef(null);

	const { run: updateVenue, loading: submitting, error: submitError, resetError } = useMutation((values) =>
		ownerApi.updateVenue(venue.id, values),
	);

	const {
		register,
		handleSubmit,
		setValue,
		setError,
		clearErrors,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(updateVenueSchema),
		defaultValues: getVenueFormDefaults(venue),
	});

	useEffect(() => {
		const dialog = dialogRef.current;
		if (dialog && !dialog.open) dialog.showModal();
	}, []);

	useEffect(() => {
		return () => {
			if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
		};
	}, []);

	const existingPhotoUrl =
		STORAGE_URL && venue?.venue_photo ? `${STORAGE_URL.replace(/\/$/, "")}/${venue.venue_photo}` : "";
	const photoPreview = selectedPhotoUrl || existingPhotoUrl;

	const clearSelectedPhoto = () => {
		if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
		previewUrlRef.current = "";
		setSelectedPhotoUrl("");
		setUploadError("");
		setValue("venue_photo", null, { shouldDirty: true });
		if (photoInputRef.current) photoInputRef.current.value = "";
	};

	const handlePhotoChange = (event) => {
		const file = event.target.files?.[0];
		if (!file) return;

		setUploadError("");
		clearErrors("venue_photo");

		const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
		const isAllowedType =
			UPLOAD_LIMITS.VENUE_PHOTO_MIME_TYPES.includes(file.type) || ["jpg", "jpeg", "png"].includes(extension);

		if (!isAllowedType) {
			setUploadError("Format foto harus JPG, JPEG, atau PNG.");
			event.target.value = "";
			return;
		}

		if (file.size > UPLOAD_LIMITS.MAX_FILE_SIZE_BYTES) {
			setUploadError("Ukuran foto maksimal 2 MB.");
			event.target.value = "";
			return;
		}

		if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
		const previewUrl = URL.createObjectURL(file);
		previewUrlRef.current = previewUrl;
		setSelectedPhotoUrl(previewUrl);
		setValue("venue_photo", file, { shouldValidate: true, shouldDirty: true });
	};

	const handleClose = () => {
		if (submitting) return;
		resetError();
		onClose();
	};

	const onSubmit = async (values) => {
		resetError();

		const result = await updateVenue({
			...values,
			open_time: toTimeValue(values.open_time),
			close_time: toTimeValue(values.close_time),
			facilities: parseFacilities(facilitiesInput),
		});

		if (!result.ok) {
			if (result.error?.status === 422 && result.error?.errors) {
				mapServerErrorsToForm(result.error.errors, setError);
			}
			return;
		}

		onSaved(result.data, result.response?.message || "Venue berhasil diperbarui.");
		onClose();
	};

	return (
		<dialog
			ref={dialogRef}
			className="modal"
			aria-labelledby="edit-venue-title"
			onClose={onClose}
			onCancel={(event) => {
				if (submitting) event.preventDefault();
			}}
			onClick={(event) => {
				if (event.target === dialogRef.current && !submitting) onClose();
			}}
		>
			<div className="modal-box flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden p-0">
				<div className="flex items-start justify-between gap-4 border-b border-base-300 px-5 py-4 sm:px-6">
					<div>
						<h2 id="edit-venue-title" className="text-lg font-bold text-base-content">
							Ubah Info Venue
						</h2>
						<p className="mt-1 text-xs text-base-content/60">Perbarui informasi venue. Perubahan tampil di katalog pelanggan.</p>
					</div>
					<button type="button" className="btn btn-ghost btn-sm btn-square" aria-label="Tutup dialog" disabled={submitting} onClick={handleClose}>
						<FiX aria-hidden="true" />
					</button>
				</div>

				<form onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={submitting} className="flex min-h-0 flex-1 flex-col">
					<div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
						{submitError && (submitError.status !== 422 || !submitError.errors) && (
							<Alert className="alert-error text-sm">
								<FiAlertCircle className="shrink-0" aria-hidden="true" />
								<span>{submitError.message}</span>
							</Alert>
						)}

						<div className="space-y-2">
							<label htmlFor="edit-venue-photo" className="block text-xs font-semibold text-base-content">
								Foto venue
							</label>
							<div className="flex flex-col gap-3 rounded-box border border-dashed border-base-300 bg-base-200/70 p-4 sm:flex-row sm:items-center">
								{photoPreview ? (
									<img src={photoPreview} alt="Pratinjau foto venue" className="h-20 w-32 shrink-0 rounded-field border border-base-300 object-cover" />
								) : (
									<span className="grid h-20 w-32 shrink-0 place-items-center rounded-field border border-base-300 bg-base-100 text-base-content/40">
										<FiUploadCloud size={22} aria-hidden="true" />
									</span>
								)}
								<div className="min-w-0 flex-1 space-y-2">
									<p className="text-xs text-base-content/60">JPG atau PNG, maksimal 2 MB. Pilih foto baru hanya jika ingin mengganti foto saat ini.</p>
									<div className="flex flex-wrap gap-2">
										<button type="button" className="btn btn-outline btn-sm" disabled={submitting} onClick={() => photoInputRef.current?.click()}>
											{photoPreview ? "Ganti foto" : "Pilih foto"}
										</button>
										{selectedPhotoUrl && (
											<button
												type="button"
												className="btn btn-ghost btn-sm text-error"
												disabled={submitting}
												onClick={clearSelectedPhoto}
											>
												Batalkan
											</button>
										)}
									</div>
								</div>
							</div>
							<input ref={photoInputRef} id="edit-venue-photo" type="file" accept=".jpg,.jpeg,.png" className="sr-only" disabled={submitting} onChange={handlePhotoChange} />
							{(uploadError || errors.venue_photo) && (
								<p role="alert" className="text-xs font-medium text-error">
									{uploadError || errors.venue_photo.message}
								</p>
							)}
						</div>

						<div className="grid gap-4 sm:grid-cols-2">
							<fieldset className="fieldset min-w-0" disabled={submitting}>
								<legend className="fieldset-legend">
									Nama venue{" "}
									<span className="text-error" aria-hidden="true">
										*
									</span>
								</legend>
								<input
									id="edit-venue-name"
									type="text"
									className={`input w-full ${errors.name ? "input-error" : ""}`}
									placeholder="Contoh: Futsal Arena Cempaka"
									maxLength={150}
									autoFocus
									aria-invalid={Boolean(errors.name)}
									{...register("name")}
								/>
								{errors.name && (
									<p role="alert" className="text-xs font-medium text-error">
										{errors.name.message}
									</p>
								)}
							</fieldset>

							<fieldset className="fieldset min-w-0" disabled={submitting}>
								<legend className="fieldset-legend">
									Kota{" "}
									<span className="text-error" aria-hidden="true">
										*
									</span>
								</legend>
								<input
									id="edit-venue-city"
									type="text"
									className={`input w-full ${errors.city ? "input-error" : ""}`}
									placeholder="Contoh: Bandung"
									maxLength={100}
									aria-invalid={Boolean(errors.city)}
									{...register("city")}
								/>
								{errors.city && (
									<p role="alert" className="text-xs font-medium text-error">
										{errors.city.message}
									</p>
								)}
							</fieldset>
						</div>

						<fieldset className="fieldset" disabled={submitting}>
							<legend className="fieldset-legend">
								Alamat{" "}
								<span className="text-error" aria-hidden="true">
									*
								</span>
							</legend>
							<textarea
								id="edit-venue-address"
								className={`textarea min-h-20 w-full ${errors.address ? "textarea-error" : ""}`}
								placeholder="Nama jalan, nomor, kecamatan"
								maxLength={255}
								aria-invalid={Boolean(errors.address)}
								{...register("address")}
							/>
							{errors.address && (
								<p role="alert" className="text-xs font-medium text-error">
									{errors.address.message}
								</p>
							)}
						</fieldset>

						<div className="grid gap-4 sm:grid-cols-2">
							<fieldset className="fieldset min-w-0" disabled={submitting}>
								<legend className="fieldset-legend">Nomor telepon</legend>
								<input
									id="edit-venue-phone"
									type="tel"
									inputMode="numeric"
									className={`input w-full ${errors.phone ? "input-error" : ""}`}
									placeholder="081234567890"
									aria-invalid={Boolean(errors.phone)}
									{...register("phone")}
								/>
								{errors.phone ? (
									<p role="alert" className="text-xs font-medium text-error">
										{errors.phone.message}
									</p>
								) : (
									<p className="label">Diawali 08, 10–13 digit.</p>
								)}
							</fieldset>

							<fieldset className="fieldset min-w-0" disabled={submitting}>
								<legend className="fieldset-legend">Fasilitas</legend>
								<input
									id="edit-venue-facilities"
									type="text"
									className="input w-full"
									placeholder="Parkir, Toilet, Kantin"
									value={facilitiesInput}
									onChange={(event) => setFacilitiesInput(event.target.value)}
								/>
								<p className="label">Pisahkan dengan koma.</p>
							</fieldset>
						</div>

						<fieldset className="fieldset" disabled={submitting}>
							<legend className="fieldset-legend">Deskripsi</legend>
							<textarea
								id="edit-venue-description"
								className="textarea min-h-20 w-full"
								placeholder="Ceritakan keunggulan venue Anda"
								maxLength={1000}
								{...register("description")}
							/>
							<p className="label">Maksimal 1000 karakter.</p>
						</fieldset>

						<div className="grid gap-4 sm:grid-cols-2">
							<fieldset className="fieldset min-w-0" disabled={submitting}>
								<legend className="fieldset-legend">
									Jam buka{" "}
									<span className="text-error" aria-hidden="true">
										*
									</span>
								</legend>
								<input
									id="edit-venue-open-time"
									type="time"
									step="1"
									className={`input w-full ${errors.open_time ? "input-error" : ""}`}
									aria-invalid={Boolean(errors.open_time)}
									{...register("open_time")}
								/>
								{errors.open_time && (
									<p role="alert" className="text-xs font-medium text-error">
										{errors.open_time.message}
									</p>
								)}
							</fieldset>

							<fieldset className="fieldset min-w-0" disabled={submitting}>
								<legend className="fieldset-legend">
									Jam tutup{" "}
									<span className="text-error" aria-hidden="true">
										*
									</span>
								</legend>
								<input
									id="edit-venue-close-time"
									type="time"
									step="1"
									className={`input w-full ${errors.close_time ? "input-error" : ""}`}
									aria-invalid={Boolean(errors.close_time)}
									{...register("close_time")}
								/>
								{errors.close_time && (
									<p role="alert" className="text-xs font-medium text-error">
										{errors.close_time.message}
									</p>
								)}
							</fieldset>
						</div>
					</div>

					<div className="flex flex-col-reverse gap-2 border-t border-base-300 bg-base-200/60 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
						<button type="button" className="btn btn-ghost" disabled={submitting} onClick={handleClose}>
							Batal
						</button>
						<button type="submit" className="btn btn-primary font-semibold" disabled={submitting}>
							{submitting ? (
								<>
									<span className="loading loading-spinner loading-xs" aria-hidden="true" />
									Menyimpan...
								</>
							) : (
								"Simpan Perubahan"
							)}
						</button>
					</div>
				</form>
			</div>
		</dialog>
	);
};

export default EditVenueDialog;
