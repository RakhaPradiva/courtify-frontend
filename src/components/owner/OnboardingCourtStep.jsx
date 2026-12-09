import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FiAlertCircle, FiInfo } from "react-icons/fi";
import { Alert } from "../common";
import { mapServerErrorsToForm } from "../../hooks";
import { onboardingCourtSchema } from "../../lib/schemas";
import { formatRupiah, formatSlotRange, formatThousands } from "../../lib/format";
import { getOperationalHours } from "../../lib/venue";

const COURT_TYPES = [
	{ value: "indoor", label: "Indoor" },
	{ value: "outdoor", label: "Outdoor" },
];

const OnboardingCourtStep = ({ venue, submitting, error, onSubmit }) => {
	const hours = getOperationalHours(venue?.open_time, venue?.close_time);

	const {
		register,
		handleSubmit,
		setValue,
		setError,
		clearErrors,
		control,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(onboardingCourtSchema),
		defaultValues: {
			name: "",
			surface: "",
			court_type: "indoor",
			price: "",
		},
	});

	const priceValue = useWatch({ control, name: "price" }) ?? "";

	const submitForm = async (values) => {
		const result = await onSubmit(values);

		if (result && !result.ok && result.error?.status === 422 && result.error?.errors) {
			mapServerErrorsToForm(result.error.errors, setError);
		}
	};

	return (
		<form onSubmit={handleSubmit(submitForm)} noValidate aria-busy={submitting} className="space-y-5">
			<div className="rounded-box border border-primary/20 bg-primary/5 px-4 py-3 text-xs font-semibold text-primary">
				<span>{venue?.name}</span>
				{venue?.open_time && venue?.close_time ? <span className="text-primary/80"> • {formatSlotRange(venue.open_time, venue.close_time)}</span> : null}
			</div>

			{error && (
				<Alert className="alert-error text-sm">
					<FiAlertCircle className="shrink-0" aria-hidden="true" />
					<span>{error}</span>
				</Alert>
			)}

			<section className="card card-border border-base-300 bg-base-100" aria-labelledby="onboarding-court-heading">
				<div className="card-body gap-5 p-5 sm:p-6">
					<header className="space-y-1">
						<h2 id="onboarding-court-heading" className="text-lg font-bold text-base-content">Detail lapangan</h2>
						<p className="text-sm text-base-content/60">Tambahkan lapangan pertama Anda. Lapangan lain dapat ditambahkan setelah venue tersimpan.</p>
					</header>

					<div className="grid gap-4 sm:grid-cols-2">
						<fieldset className="fieldset min-w-0" disabled={submitting}>
							<legend className="fieldset-legend">
								Nama lapangan <span className="text-error" aria-hidden="true">*</span>
							</legend>
							<input
								id="onboarding-court-name"
								type="text"
								maxLength={100}
								className={`input w-full ${errors.name ? "input-error" : ""}`}
								placeholder="Contoh: Lapangan A"
								aria-invalid={Boolean(errors.name)}
								{...register("name")}
							/>
							{errors.name && <p role="alert" className="text-xs font-medium text-error">{errors.name.message}</p>}
						</fieldset>

						<fieldset className="fieldset min-w-0" disabled={submitting}>
							<legend className="fieldset-legend">Jenis permukaan</legend>
							<input
								id="onboarding-court-surface"
								type="text"
								maxLength={50}
								className={`input w-full ${errors.surface ? "input-error" : ""}`}
								placeholder="Contoh: Rumput sintetis"
								aria-invalid={Boolean(errors.surface)}
								{...register("surface")}
							/>
							{errors.surface && <p role="alert" className="text-xs font-medium text-error">{errors.surface.message}</p>}
						</fieldset>
					</div>

					<fieldset className="fieldset" disabled={submitting}>
						<legend className="fieldset-legend">
							Tipe lapangan <span className="text-error" aria-hidden="true">*</span>
						</legend>
						<div className="grid grid-cols-2 gap-3">
							{COURT_TYPES.map((option) => (
								<label key={option.value} className="flex cursor-pointer items-center gap-2.5 rounded-field border border-base-300 bg-base-100 px-3 py-2.5 text-sm has-checked:border-primary has-checked:bg-primary/5">
									<input type="radio" className="radio radio-primary radio-sm" value={option.value} {...register("court_type")} />
									<span>{option.label}</span>
								</label>
							))}
						</div>
					</fieldset>
				</div>
			</section>

			<section className="card card-border border-base-300 bg-base-100" aria-labelledby="onboarding-price-heading">
				<div className="card-body gap-5 p-5 sm:p-6">
					<header className="space-y-1">
						<h2 id="onboarding-price-heading" className="text-lg font-bold text-base-content">Tarif per jam</h2>
						<p className="text-sm text-base-content/60">
							{hours.length > 0
								? `Tarif ini diterapkan pada ${hours.length} slot per hari sesuai jam operasional venue.`
								: "Jam operasional venue belum valid, tarif tidak dapat dihitung."}
						</p>
					</header>

					<fieldset className="fieldset max-w-xs" disabled={submitting}>
						<legend className="fieldset-legend">
							Harga per jam <span className="text-error" aria-hidden="true">*</span>
						</legend>
						<div className={`input flex w-full items-center gap-2 border-base-300 bg-base-100 ${errors.price ? "input-error" : ""}`}>
							<span aria-hidden="true" className="text-sm text-base-content/50">Rp</span>
							<input
								id="onboarding-court-price"
								type="text"
								inputMode="numeric"
								placeholder="100.000"
								value={formatThousands(priceValue)}
								aria-invalid={Boolean(errors.price)}
								className="grow text-sm font-semibold tabular-nums placeholder:font-normal placeholder:text-base-content/40"
								onChange={(event) => {
									const digits = event.target.value.replace(/\D/g, "");
									setValue("price", digits === "" ? "" : digits.replace(/^0+(?=\d)/, ""), { shouldDirty: true });
									clearErrors("price");
								}}
							/>
						</div>
						{errors.price ? (
							<p role="alert" className="text-xs font-medium text-error">{errors.price.message}</p>
						) : priceValue !== "" && hours.length > 0 ? (
							<p className="label">{formatRupiah(Number(priceValue))} per jam</p>
						) : null}
					</fieldset>

					<div className="flex items-start gap-2 rounded-box border border-base-300 bg-base-200/60 px-4 py-3 text-xs text-base-content/70">
						<FiInfo className="mt-0.5 shrink-0" aria-hidden="true" />
						<p>Tarif dapat disesuaikan per jam nanti di halaman kelola venue setelah venue aktif.</p>
					</div>
				</div>
			</section>

			<div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
				<button type="submit" className="btn btn-primary font-semibold" disabled={submitting || hours.length === 0}>
					{submitting ? (
						<>
							<span className="loading loading-spinner loading-xs" aria-hidden="true" />
							Menyimpan...
						</>
					) : (
						"Simpan & Buka Dashboard"
					)}
				</button>
			</div>
		</form>
	);
};

export default OnboardingCourtStep;
