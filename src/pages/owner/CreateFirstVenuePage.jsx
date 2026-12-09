import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ownerApi } from "../../api";
import { OnboardingCourtStep, OnboardingStepper, OnboardingVenueStep } from "../../components/owner";
import { useAuth } from "../../contexts/AuthContext";
import { useMutation } from "../../hooks";
import { buildUniformPrices, getOperationalHours } from "../../lib/venue";

const CreateFirstVenuePage = () => {
	const navigate = useNavigate();
	const { refreshUser } = useAuth();
	const [step, setStep] = useState(1);
	const [venue, setVenue] = useState(null);

	const { run: createCourt, loading: savingCourt, error: courtError } = useMutation(ownerApi.createCourt);
	const { run: saveCourtPrices, loading: savingPrices } = useMutation(ownerApi.updateCourtPrices);

	const submitting = savingCourt || savingPrices;

	const handleVenueCompleted = (createdVenue) => {
		setVenue(createdVenue);
		setStep(2);
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	/**
	 * Venue sudah tersimpan tetapi langkah berikutnya gagal. Segarkan sesi agar guard
	 * `has_venue` konsisten, lalu arahkan owner ke halaman kelola venue untuk melanjutkan.
	 */
	const redirectToVenueDetail = async (venueId, message) => {
		await refreshUser();
		navigate(`/owner/venues/${venueId}`, { replace: true, state: { notice: message } });
	};

	const handleCourtSubmit = async (values) => {
		if (!venue) return { ok: false };

		const courtResult = await createCourt({
			venue_id: venue.id,
			name: values.name,
			surface: values.surface,
			is_indoor: values.court_type === "indoor",
			is_active: true,
		});

		if (!courtResult.ok) return courtResult;

		const hours = getOperationalHours(venue.open_time, venue.close_time);
		if (hours.length === 0) {
			await redirectToVenueDetail(
				venue.id,
				"Venue berhasil dibuat, tetapi jam operasional belum valid sehingga tarif belum tersimpan. Lengkapi tarif di halaman ini.",
			);
			return { ok: true };
		}

		const priceResult = await saveCourtPrices(courtResult.data.id, buildUniformPrices(hours, values.price));
		if (!priceResult.ok) {
			await redirectToVenueDetail(
				venue.id,
				"Venue dan lapangan berhasil dibuat, tetapi tarif belum tersimpan. Lengkapi tarif di halaman ini.",
			);
			return { ok: true };
		}

		await refreshUser();
		navigate("/owner", { replace: true });

		return { ok: true };
	};

	// Abaikan error validasi 422 karena pesan field sudah dipetakan ke input terkait
	const courtErrorMessage = courtError && (courtError.status !== 422 || !courtError.errors) ? courtError.message : "";

	return (
		<section className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-8 sm:py-8" aria-labelledby="create-first-venue-heading">
			<header className="space-y-1">
				<h1 id="create-first-venue-heading" className="text-2xl font-bold tracking-tight text-base-content lg:text-3xl">
					Buat Venue Pertama Anda
				</h1>
				<p className="text-sm text-base-content/60">
					Lengkapi informasi dasar venue untuk mulai menambahkan lapangan dan mengatur harga.
				</p>
			</header>

			<section aria-label="Progres pembuatan venue" className="card card-border border-base-300 bg-base-100">
				<div className="card-body p-4 sm:p-5">
					<OnboardingStepper currentStep={step} />
				</div>
			</section>

			{step === 1 ? (
				<OnboardingVenueStep onCompleted={handleVenueCompleted} />
			) : (
				<OnboardingCourtStep venue={venue} submitting={submitting} error={courtErrorMessage} onSubmit={handleCourtSubmit} />
			)}
		</section>
	);
};

export default CreateFirstVenuePage;
