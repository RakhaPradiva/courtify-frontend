import { useEffect, useId, useRef, useState } from "react";
import { FiAlertCircle, FiX } from "react-icons/fi";
import { ownerApi } from "../../api";
import { Alert } from "../common";
import { useMutation } from "../../hooks";
import { formatSlotRange, formatThousands } from "../../lib/format";
import { updateCourtPricesSchema } from "../../lib/schemas";

const formatHour = (hour) => `${String(hour).padStart(2, "0")}.00`;

const getPriceValues = (hours, prices) => {
	const priceByHour = new Map(prices.map((item) => [item.hour, String(item.price)]));
	return Object.fromEntries(hours.map((hour) => [hour, priceByHour.get(hour) ?? ""]));
};

const CourtPriceDrawer = ({ isOpen, onClose, court, venue, hours, prices, onSaved }) => {
	const drawerId = useId();
	const titleId = useId();
	const closeButtonRef = useRef(null);
	const [draftPrices, setDraftPrices] = useState(null);
	const [fieldErrors, setFieldErrors] = useState({});
	const [formError, setFormError] = useState("");
	const { run: savePrices, loading: submitting, error: submitError } = useMutation(ownerApi.updateCourtPrices);

	const priceValues = draftPrices ?? getPriceValues(hours, prices);

	const closeDrawer = () => {
		setDraftPrices(null);
		setFieldErrors({});
		setFormError("");
		onClose();
	};

	useEffect(() => {
		if (isOpen) {
			closeButtonRef.current?.focus({ preventScroll: true });
		}
	}, [isOpen]);

	useEffect(() => {
		if (!isOpen) return undefined;

		const handleKeyDown = (event) => {
			if (event.key === "Escape" && !submitting) {
				event.preventDefault();
				setDraftPrices(null);
				setFieldErrors({});
				setFormError("");
				onClose();
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [isOpen, submitting, onClose]);

	const handleToggleChange = (event) => {
		if (!event.target.checked && !submitting) {
			closeDrawer();
		}
	};

	const handleSubmit = async (event) => {
		event.preventDefault();
		if (submitting) return;

		const pricesToSave = hours.flatMap((hour) => {
			const value = priceValues[hour]?.trim() ?? "";
			return value === "" ? [] : [{ hour, price: Number(value) }];
		});
		const validation = updateCourtPricesSchema.safeParse({ prices: pricesToSave });

		if (!validation.success) {
			const nextFieldErrors = {};
			const generalErrors = [];
			validation.error.issues.forEach((issue) => {
				const priceIndex = issue.path[0] === "prices" && typeof issue.path[1] === "number" ? issue.path[1] : null;
				const hour = priceIndex === null ? undefined : pricesToSave[priceIndex]?.hour;
				if (hour !== undefined) nextFieldErrors[hour] = issue.message;
				else generalErrors.push(issue.message);
			});
			setFieldErrors(nextFieldErrors);
			setFormError(generalErrors.join(" "));
			return;
		}

		const result = await savePrices(court.id, validation.data.prices);
		if (!result.ok) return;

		onSaved(result.response?.message || "Harga lapangan berhasil diperbarui.");
		closeDrawer();
	};

	return (
		<div className="drawer-end w-fit">
			<input id={drawerId} type="checkbox" className="drawer-toggle" checked={isOpen} onChange={handleToggleChange} aria-hidden="true" />

			<div className="drawer-side z-50">
				<label htmlFor={drawerId} aria-label="Tutup drawer harga" className="drawer-overlay" />

				<div role="dialog" aria-modal={isOpen} aria-labelledby={titleId} className="flex h-full w-full max-w-164 flex-col border-l border-base-300 bg-base-100 shadow-2xl">
					<header className="flex items-start justify-between gap-4 px-6 pt-6 pb-5 sm:px-7">
						<div className="min-w-0">
							<h2 id={titleId} className="text-xl font-bold sm:text-[22px]">
								Matriks Harga Per Jam
							</h2>
							<p className="mt-1 text-[13px] text-base-content/60">
								{court.name} · {hours.length} slot tarif, berlaku setiap hari
							</p>
						</div>
						<button
							ref={closeButtonRef}
							type="button"
							className="grid size-9 shrink-0 place-items-center rounded-full bg-base-300 text-lg text-base-content/80 transition-colors hover:bg-base-200"
							aria-label="Tutup drawer harga"
							disabled={submitting}
							onClick={closeDrawer}
						>
							<FiX aria-hidden="true" />
						</button>
					</header>

					<div className="mx-6 border-t border-base-300 sm:mx-7" />

					<form onSubmit={handleSubmit} noValidate aria-busy={submitting} className="flex min-h-0 flex-1 flex-col">
						<div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5 sm:px-7">
							<div className="space-y-1">
								<p className="text-[13px] font-bold text-base-content/80">Jam operasional {formatSlotRange(venue.open_time, venue.close_time)}</p>
								<p className="text-xs text-base-content/60">Pilih tarif untuk setiap interval satu jam. Jam yang dikosongkan tidak memiliki harga.</p>
							</div>

							<Alert className="alert-warning text-xs">Menyimpan akan mengganti seluruh konfigurasi harga. Harga pada slot yang sudah terbentuk tidak otomatis berubah.</Alert>

							{formError && (
								<Alert className="alert-error text-sm">
									<FiAlertCircle className="shrink-0" aria-hidden="true" />
									<span>{formError}</span>
								</Alert>
							)}

							{submitError && (
								<Alert className="alert-error text-sm">
									<FiAlertCircle className="shrink-0" aria-hidden="true" />
									<span>{submitError.message}</span>
								</Alert>
							)}

							<div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
								{hours.map((hour) => {
									const inputId = `court-price-${hour}`;
									const errorId = `${inputId}-error`;
									const fieldError = fieldErrors[hour];

									return (
										<div
											key={hour}
											className={`rounded-lg border bg-base-100 px-3 py-2.5 transition-colors focus-within:border-primary ${fieldError ? "border-error" : "border-base-300"}`}
										>
											<label htmlFor={inputId} className="block text-xs font-medium text-base-content/70 tabular-nums">
												{formatHour(hour)} – {formatHour(hour + 1)}
											</label>
											<div className="mt-1 flex items-center gap-1.5">
												<span aria-hidden="true" className="text-xs text-base-content/50">
													Rp
												</span>
												<input
													id={inputId}
													type="text"
													inputMode="numeric"
													value={formatThousands(priceValues[hour] ?? "")}
													placeholder="Belum diatur"
													aria-invalid={Boolean(fieldError)}
													aria-describedby={fieldError ? errorId : undefined}
													className="w-full min-w-0 bg-transparent p-0 text-sm font-semibold text-base-content tabular-nums outline-none placeholder:font-normal placeholder:text-base-content/40"
													disabled={submitting}
													onChange={(event) => {
														const digits = event.target.value.replace(/\D/g, "");
														const normalized = digits === "" ? "" : digits.replace(/^0+(?=\d)/, "");
														setDraftPrices((current) => ({
															...(current ?? getPriceValues(hours, prices)),
															[hour]: normalized,
														}));
														setFieldErrors((current) => {
															const next = { ...current };
															delete next[hour];
															return next;
														});
														setFormError("");
													}}
												/>
											</div>
											{fieldError && (
												<p id={errorId} role="alert" className="mt-1 text-[11px] font-medium text-error">
													{fieldError}
												</p>
											)}
										</div>
									);
								})}
							</div>
						</div>

						<footer className="flex flex-col-reverse gap-2 border-t border-base-300 bg-base-200/60 px-6 py-4 sm:flex-row sm:justify-end sm:px-7">
							<button type="button" className="btn border-base-300 bg-base-100 font-semibold text-base-content" disabled={submitting} onClick={closeDrawer}>
								Batal
							</button>
							<button type="submit" className="btn btn-primary font-semibold" disabled={submitting}>
								{submitting ? (
									<>
										<span className="loading loading-spinner loading-xs" aria-hidden="true" />
										Menyimpan...
									</>
								) : (
									"Simpan Harga"
								)}
							</button>
						</footer>
					</form>
				</div>
			</div>
		</div>
	);
};

export default CourtPriceDrawer;
