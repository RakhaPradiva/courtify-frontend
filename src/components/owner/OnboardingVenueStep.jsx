import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FiAlertCircle, FiUploadCloud } from "react-icons/fi";
import { ownerApi } from "../../api";
import { Alert } from "../common";
import { mapServerErrorsToForm, useMutation } from "../../hooks";
import { createVenueSchema } from "../../lib/schemas";
import { parseFacilities, toTimeValue } from "../../lib/venue";

const getVenueFormDefaults = () => ({
	name: "",
	address: "",
	city: "",
	description: "",
	phone: "",
	facilities: [],
	open_time: "08:00:00",
	close_time: "22:00:00",
	venue_photo: null,
});

const OnboardingVenueStep = ({ onCompleted }) => {
	const [photoPreview, setPhotoPreview] = useState("");
	const [facilitiesInput, setFacilitiesInput] = useState("");
	const previewUrlRef = useRef("");
	const photoInputRef = useRef(null);
	const { run: createVenue, loading: submitting, error: submitError, resetError } = useMutation(ownerApi.createVenue);

	const {
		register,
		handleSubmit,
		setValue,
		setError,
		clearErrors,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(createVenueSchema),
		defaultValues: getVenueFormDefaults(),
	});

	useEffect(() => {
		return () => {
			if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
		};
	}, []);

	const clearPhoto = () => {
		if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
		previewUrlRef.current = "";
		setPhotoPreview("");
		setValue("venue_photo", null, { shouldDirty: true });
		if (photoInputRef.current) photoInputRef.current.value = "";
	};

	const handlePhotoChange = (event) => {
		const file = event.target.files?.[0];
		if (!file) return;

		clearErrors("venue_photo");

		if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
		const previewUrl = URL.createObjectURL(file);
		previewUrlRef.current = previewUrl;
		setPhotoPreview(previewUrl);
		setValue("venue_photo", file, { shouldValidate: true, shouldDirty: true });
	};

	const onSubmit = async (values) => {
		resetError();

		const result = await createVenue({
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

		onCompleted(result.data);
	};

	return (
		<form onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={submitting} className="card card-border border-base-300 bg-base-100">
			<div className="card-body gap-5 p-5 sm:p-6">
				<header className="space-y-1">
					<h2 className="text-lg font-bold text-base-content">Informasi utama</h2>
					<p className="text-sm text-base-content/60">Data ini akan tampil pada katalog publik Courtify.</p>
				</header>

				{submitError && (submitError.status !== 422 || !submitError.errors) && (
					<Alert className="alert-error text-sm">
						<FiAlertCircle className="shrink-0" aria-hidden="true" />
						<span>{submitError.message}</span>
					</Alert>
				)}

				<div className="space-y-2">
					<span id="venue-photo-label" className="block text-sm font-semibold text-base-content">
						Foto venue <span className="text-error" aria-hidden="true">*</span>
					</span>
					<div className="flex flex-col gap-3 rounded-box border border-dashed border-base-300 bg-base-200/70 p-4 sm:flex-row sm:items-center">
						{photoPreview ? (
							<img src={photoPreview} alt="Pratinjau foto venue" className="h-20 w-32 shrink-0 rounded-field border border-base-300 object-cover" />
						) : (
							<span className="grid h-20 w-32 shrink-0 place-items-center rounded-field border border-base-300 bg-base-100 text-base-content/40">
								<FiUploadCloud size={22} aria-hidden="true" />
							</span>
						)}
						<div className="min-w-0 flex-1 space-y-2">
							<p id="venue-photo-help" className="text-xs text-base-content/60">
								JPG atau PNG, maksimal 2 MB. Rasio lanskap disarankan.
							</p>
							<div className="flex flex-wrap gap-2">
								<button type="button" className="btn btn-outline btn-sm" disabled={submitting} onClick={() => photoInputRef.current?.click()}>
									{photoPreview ? "Ganti foto" : "Pilih foto"}
								</button>
								{photoPreview && (
									<button type="button" className="btn btn-ghost btn-sm text-error" disabled={submitting} onClick={clearPhoto}>
										Hapus
									</button>
								)}
							</div>
						</div>
					</div>
					<input
						ref={photoInputRef}
						id="onboarding-venue-photo"
						type="file"
						accept=".jpg,.jpeg,.png"
						className="sr-only"
						disabled={submitting}
						aria-labelledby="venue-photo-label"
						aria-describedby="venue-photo-help"
						onChange={handlePhotoChange}
					/>
					{errors.venue_photo && (
						<p role="alert" className="text-xs font-medium text-error">{errors.venue_photo.message}</p>
					)}
				</div>

				<div className="grid gap-4 sm:grid-cols-2">
					<fieldset className="fieldset min-w-0" disabled={submitting}>
						<legend className="fieldset-legend">
							Nama venue <span className="text-error" aria-hidden="true">*</span>
						</legend>
						<input
							id="onboarding-venue-name"
							type="text"
							className={`input w-full ${errors.name ? "input-error" : ""}`}
							placeholder="Contoh: Futsal Arena Cempaka"
							maxLength={150}
							aria-invalid={Boolean(errors.name)}
							{...register("name")}
						/>
						{errors.name && <p role="alert" className="text-xs font-medium text-error">{errors.name.message}</p>}
					</fieldset>

					<fieldset className="fieldset min-w-0" disabled={submitting}>
						<legend className="fieldset-legend">
							Kota <span className="text-error" aria-hidden="true">*</span>
						</legend>
						<input
							id="onboarding-venue-city"
							type="text"
							className={`input w-full ${errors.city ? "input-error" : ""}`}
							placeholder="Contoh: Bandung"
							maxLength={100}
							aria-invalid={Boolean(errors.city)}
							{...register("city")}
						/>
						{errors.city && <p role="alert" className="text-xs font-medium text-error">{errors.city.message}</p>}
					</fieldset>
				</div>

				<fieldset className="fieldset" disabled={submitting}>
					<legend className="fieldset-legend">
						Alamat lengkap <span className="text-error" aria-hidden="true">*</span>
					</legend>
					<textarea
						id="onboarding-venue-address"
						className={`textarea min-h-20 w-full ${errors.address ? "textarea-error" : ""}`}
						placeholder="Nama jalan, nomor, kecamatan, dan patokan"
						maxLength={255}
						aria-invalid={Boolean(errors.address)}
						{...register("address")}
					/>
					{errors.address && <p role="alert" className="text-xs font-medium text-error">{errors.address.message}</p>}
				</fieldset>

				<div className="grid gap-4 sm:grid-cols-2">
					<fieldset className="fieldset min-w-0" disabled={submitting}>
						<legend className="fieldset-legend">Nomor telepon</legend>
						<input
							id="onboarding-venue-phone"
							type="tel"
							inputMode="numeric"
							className={`input w-full ${errors.phone ? "input-error" : ""}`}
							placeholder="081234567890"
							aria-invalid={Boolean(errors.phone)}
							{...register("phone")}
						/>
						{errors.phone ? (
							<p role="alert" className="text-xs font-medium text-error">{errors.phone.message}</p>
						) : (
							<p className="label">Diawali 08, 10–13 digit.</p>
						)}
					</fieldset>

					<fieldset className="fieldset min-w-0" disabled={submitting}>
						<legend className="fieldset-legend">Fasilitas</legend>
						<input
							id="onboarding-venue-facilities"
							type="text"
							className="input w-full"
							placeholder="Parkir, Toilet, Kantin"
							value={facilitiesInput}
							onChange={(event) => setFacilitiesInput(event.target.value)}
						/>
						<p className="label">Pisahkan dengan koma.</p>
					</fieldset>
				</div>

				<div className="grid gap-4 sm:grid-cols-2">
					<fieldset className="fieldset min-w-0" disabled={submitting}>
						<legend className="fieldset-legend">
							Jam buka <span className="text-error" aria-hidden="true">*</span>
						</legend>
						<input
							id="onboarding-venue-open-time"
							type="time"
							step="1"
							className={`input w-full ${errors.open_time ? "input-error" : ""}`}
							aria-invalid={Boolean(errors.open_time)}
							{...register("open_time")}
						/>
						{errors.open_time && <p role="alert" className="text-xs font-medium text-error">{errors.open_time.message}</p>}
					</fieldset>

					<fieldset className="fieldset min-w-0" disabled={submitting}>
						<legend className="fieldset-legend">
							Jam tutup <span className="text-error" aria-hidden="true">*</span>
						</legend>
						<input
							id="onboarding-venue-close-time"
							type="time"
							step="1"
							className={`input w-full ${errors.close_time ? "input-error" : ""}`}
							aria-invalid={Boolean(errors.close_time)}
							{...register("close_time")}
						/>
						{errors.close_time && <p role="alert" className="text-xs font-medium text-error">{errors.close_time.message}</p>}
					</fieldset>
				</div>

				<fieldset className="fieldset" disabled={submitting}>
					<legend className="fieldset-legend">Deskripsi venue · Opsional</legend>
					<textarea
						id="onboarding-venue-description"
						className="textarea min-h-20 w-full"
						placeholder="Ceritakan keunggulan dan kondisi venue Anda"
						maxLength={1000}
						{...register("description")}
					/>
					<p className="label">Maksimal 1000 karakter.</p>
				</fieldset>
			</div>

			<div className="flex flex-col-reverse gap-2 border-t border-base-300 bg-base-200/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
				<p className="text-xs text-base-content/55">
					<span className="text-error" aria-hidden="true">*</span> Wajib diisi
				</p>
				<button type="submit" className="btn btn-primary font-semibold" disabled={submitting}>
					{submitting ? (
						<>
							<span className="loading loading-spinner loading-xs" aria-hidden="true" />
							Menyimpan...
						</>
					) : (
						"Simpan & Lanjutkan"
					)}
				</button>
			</div>
		</form>
	);
};

export default OnboardingVenueStep;
