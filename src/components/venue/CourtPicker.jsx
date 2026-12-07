import { formatRupiah } from "../../lib/format";
import { Alert } from "../common";

const CourtPicker = ({ courts, selectedCourtId, onSelect }) => (
	<section className="mt-5" aria-labelledby="court-picker-heading">
		<h2 id="court-picker-heading" className="text-lg font-bold">
			Pilih Lapangan
		</h2>
		{!Array.isArray(courts) ? (
			<Alert className="alert-error">Daftar lapangan tidak dapat dimuat.</Alert>
		) : courts.length === 0 ? (
			<p className="mt-1 text-sm text-secondary">Belum ada lapangan aktif di venue ini.</p>
		) : (
			<>
				<fieldset className="mt-3 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
					<legend className="sr-only">Pilihan lapangan</legend>
					{courts.map((court) => {
						const selected = court.id === selectedCourtId;
						return (
							<label
								key={court.id}
								className={`flex min-w-0 cursor-pointer items-start gap-3 rounded-box border p-3 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent ${selected ? "border-primary bg-primary/10" : "border-base-300 bg-base-100 hover:border-primary"}`}
							>
								<input
									type="radio"
									className="radio radio-primary radio-sm mt-1 shrink-0"
									name="venue-court"
									value={court.id}
									checked={selected}
									onChange={() => onSelect(court.id)}
								/>
								<span className="min-w-0 flex-1">
									<span className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
										<strong className="min-w-0 wrap-break-word text-sm">{court.name}</strong>
										{selected && (
											<span className="badge badge-soft badge-success badge-sm text-accent" aria-hidden="true">
												Dipilih
											</span>
										)}
									</span>
									<span className="mt-1 block wrap-break-word text-xs text-secondary">
										{court.surface?.trim() || "Permukaan belum dicantumkan"} · {court.is_indoor ? "Indoor" : "Outdoor"}
									</span>
									{court.price_from == null ? (
										<span className="mt-1 block text-xs text-secondary">Harga belum tersedia</span>
									) : (
										<span className="mt-1 block text-xs font-semibold text-accent">Mulai {formatRupiah(court.price_from)} / jam</span>
									)}
								</span>
							</label>
						);
					})}
				</fieldset>
			</>
		)}
	</section>
);

export default CourtPicker;
