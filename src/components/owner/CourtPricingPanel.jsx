import { useMemo, useState } from "react";
import { FiAlertCircle, FiEdit2 } from "react-icons/fi";
import { ownerApi } from "../../api";
import { Alert } from "../common";
import { useApi } from "../../hooks";
import { formatRupiah, formatSlotRange } from "../../lib/format";
import CourtPriceDrawer from "./CourtPriceDrawer";

const formatHour = (hour) => `${String(hour).padStart(2, "0")}.00`;

const getHour = (time) => {
	const match = typeof time === "string" ? /^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.exec(time) : null;
	return match ? Number(match[1]) : null;
};

const getOperationalHours = (openTime, closeTime) => {
	const openHour = getHour(openTime);
	const closeHour = getHour(closeTime);

	if (openHour === null || closeHour === null || closeHour <= openHour) return null;

	return Array.from({ length: closeHour - openHour }, (_, index) => openHour + index);
};

const CourtPricingPanelContent = ({ venue, court, onPricesSaved }) => {
	const [isDrawerOpen, setIsDrawerOpen] = useState(false);
	const hours = useMemo(() => getOperationalHours(venue.open_time, venue.close_time), [venue.open_time, venue.close_time]);
	const {
		data: priceData,
		loading,
		error,
		refetch,
	} = useApi(
		async (signal) => {
			const response = await ownerApi.getCourtPrices(court.id, { signal });
			if (!Array.isArray(response?.data)) throw new Error("Respons daftar harga tidak valid.");
			return response;
		},
		[court?.id],
		{ enabled: Boolean(court?.id) },
	);
	const prices = Array.isArray(priceData) ? priceData : [];
	const priceByHour = new Map(prices.map((item) => [item.hour, item.price]));

	const handlePricesSaved = async (message) => {
		await refetch();
		onPricesSaved(message);
	};

	return (
		<section className="card card-border min-w-0 border-base-300 bg-base-100" aria-labelledby="court-prices-heading">
			<div className="card-body gap-5 p-5 sm:p-6">
				<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<div>
						<h2 id="court-prices-heading" className="text-base font-bold">
							Matriks Harga · {court.name}
						</h2>
						<p className="mt-1 text-xs text-base-content/60">
							Jam operasional: {formatSlotRange(venue.open_time, venue.close_time)}
						</p>
					</div>
					<button
						type="button"
						className="btn btn-sm self-start gap-1.5 border-base-300 bg-base-100 font-semibold text-primary hover:bg-base-200 sm:self-auto"
						disabled={loading || error || !hours?.length}
						onClick={() => setIsDrawerOpen(true)}
					>
						<FiEdit2 aria-hidden="true" />
						Edit Semua Harga
					</button>
				</div>

				{hours === null && (
					<Alert className="alert-warning text-sm">
						Jam operasional venue tidak valid. Periksa informasi jam buka dan tutup sebelum mengatur harga.
					</Alert>
				)}

				{loading && (
					<div className="space-y-2" role="status" aria-busy="true" aria-label="Memuat harga lapangan">
						{[0, 1, 2].map((item) => (
							<div key={item} className="skeleton h-10" />
						))}
					</div>
				)}

				{error && (
					<Alert className="alert-error text-sm">
						<FiAlertCircle className="shrink-0" aria-hidden="true" />
						<span>{error.message}</span>
						<button type="button" className="btn btn-sm" onClick={refetch}>
							Coba lagi
						</button>
					</Alert>
				)}

				{!loading && !error && hours?.length > 0 && (
					<div className="max-h-96 overflow-auto rounded-box border border-base-200">
						<table className="table table-sm w-full">
							<thead className="sticky top-0 z-10 bg-base-200 text-xs text-base-content/70">
								<tr>
									<th scope="col" className="px-4 py-3">
										Jam (WIB)
									</th>
									<th scope="col" className="px-4 py-3 text-right">
										Harga / jam
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-base-200 text-xs">
								{hours.map((hour) => (
									<tr key={hour} className="hover:bg-base-200/40">
										<th scope="row" className="px-4 py-3 font-normal tabular-nums text-base-content/80">
											{formatHour(hour)} – {formatHour(hour + 1)}
										</th>
										<td className="px-4 py-3 text-right font-medium tabular-nums">
											{priceByHour.has(hour) ? formatRupiah(priceByHour.get(hour)) : <span className="text-base-content/50">Belum diatur</span>}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}

				{!loading && !error && hours?.length === 0 && (
					<p className="text-sm text-base-content/60">Tidak ada jam operasional yang dapat diatur.</p>
				)}

				<CourtPriceDrawer
					isOpen={isDrawerOpen}
					onClose={() => setIsDrawerOpen(false)}
					court={court}
					venue={venue}
					hours={hours ?? []}
					prices={prices}
					onSaved={handlePricesSaved}
				/>
			</div>
		</section>
	);
};

const CourtPricingPanel = ({ venue, court, onPricesSaved }) => {
	if (!court?.id) {
		return (
			<section className="card card-border min-w-0 border-base-300 bg-base-100" aria-labelledby="court-prices-heading">
				<div className="card-body grid min-h-56 place-items-center p-5 text-center sm:p-6">
					<div>
						<h2 id="court-prices-heading" className="text-base font-bold">
							Harga lapangan
						</h2>
						<p className="mt-2 text-sm text-base-content/60">Pilih atau tambahkan lapangan untuk melihat dan mengatur harga.</p>
					</div>
				</div>
			</section>
		);
	}

	return <CourtPricingPanelContent venue={venue} court={court} onPricesSaved={onPricesSaved} />;
};

export default CourtPricingPanel;
