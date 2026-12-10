import { useEffect, useRef, useState } from "react";
import { FiMapPin } from "react-icons/fi";
import { Link, useLocation, useParams } from "react-router-dom";
import { ownerApi } from "../../api";
import { EmptyState, ErrorState, Skeleton } from "../../components/common";
import { CourtFormDialog, CourtManagementPanel, CourtPricingPanel, EditVenueDialog, VenueDetailHeader, VenueReviewsPanel } from "../../components/owner";
import { useToast } from "../../contexts";
import { useApi, useMutation } from "../../hooks";

const venueDetailTabs = [
	{ id: "management", label: "Lapangan & harga" },
	{ id: "reviews", label: "Ulasan" },
];

const tabNavigationKeys = ["ArrowLeft", "ArrowRight", "Home", "End"];

const getNextTabIndex = (currentIndex, key, tabCount) => {
	if (key === "Home") return 0;
	if (key === "End") return tabCount - 1;
	if (key === "ArrowRight") return (currentIndex + 1) % tabCount;
	if (key === "ArrowLeft") return (currentIndex - 1 + tabCount) % tabCount;
	return currentIndex;
};

const upsertCourt = (courts, court) => (courts.some((item) => item.id === court.id) ? courts.map((item) => (item.id === court.id ? court : item)) : [...courts, court]);

const VenueBreadcrumb = ({ venue }) => (
	<nav aria-label="Breadcrumb" className="text-xs font-medium text-base-content/60">
		<ol className="flex flex-wrap items-center gap-1.5">
			<li>
				<Link to="/owner/venues" className="transition-colors hover:text-base-content">
					Kelola Venue
				</Link>
			</li>
			{venue && (
				<>
					<li aria-hidden="true">/</li>
					<li aria-current="page" className="text-base-content/70">
						{venue.name}
					</li>
				</>
			)}
		</ol>
	</nav>
);

const VenueDetailTabs = ({ tabs, activeTabId, onChange }) => {
	const tabRefs = useRef([]);

	const handleKeyDown = (event, currentIndex) => {
		if (!tabNavigationKeys.includes(event.key)) return;

		event.preventDefault();
		const nextIndex = getNextTabIndex(currentIndex, event.key, tabs.length);
		tabRefs.current[nextIndex]?.focus();
		onChange(tabs[nextIndex].id);
	};

	return (
		<div role="tablist" aria-label="Menu kelola venue" className="tabs tabs-border border-b border-base-300">
			{tabs.map((tab, index) => {
				const isActive = activeTabId === tab.id;

				return (
					<button
						key={tab.id}
						ref={(element) => {
							tabRefs.current[index] = element;
						}}
						id={`venue-detail-tab-${tab.id}`}
						type="button"
						role="tab"
						aria-selected={isActive}
						aria-controls={`venue-detail-panel-${tab.id}`}
						tabIndex={isActive ? 0 : -1}
						className={`tab ${isActive ? "tab-active text-primary font-semibold" : "text-base-content/60 font-medium hover:text-base-content"}`}
						onClick={() => onChange(tab.id)}
						onKeyDown={(event) => handleKeyDown(event, index)}
					>
						{tab.label}
					</button>
				);
			})}
		</div>
	);
};

const ManageDetailVenueContent = ({ venueId }) => {
	const location = useLocation();
	const toast = useToast();
	const [selectedCourtId, setSelectedCourtId] = useState(null);
	const [activeTabId, setActiveTabId] = useState(venueDetailTabs[0].id);
	const [isCourtDialogOpen, setIsCourtDialogOpen] = useState(false);
	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
	const [editingCourt, setEditingCourt] = useState(null);
	const initialNoticeRef = useRef(location.state?.notice ?? "");
	const initialNoticeShownRef = useRef(false);
	const [deleteError, setDeleteError] = useState("");
	const [deletingCourtId, setDeletingCourtId] = useState(null);
	const [reviewsPage, setReviewsPage] = useState(1);

	useEffect(() => {
		if (!initialNoticeRef.current || initialNoticeShownRef.current) return;
		initialNoticeShownRef.current = true;
		toast.warning(initialNoticeRef.current);
	}, [toast]);

	const { data: venue, loading, error, refetch, setData: setVenueData } = useApi((signal) => ownerApi.getVenue(venueId, { signal }), [venueId], { enabled: Boolean(venueId) });

	const {
		data: courtData,
		loading: courtsLoading,
		error: courtsError,
		refetch: refetchCourts,
		setData: setCourtData,
	} = useApi(
		async (signal) => {
			const response = await ownerApi.getVenueCourts(venueId, { signal });
			if (!Array.isArray(response?.data)) throw new Error("Respons daftar lapangan tidak valid.");
			return response;
		},
		[venueId],
		{ enabled: Boolean(venueId) },
	);

	const { run: deleteCourt } = useMutation(ownerApi.deleteCourt);
	const courts = Array.isArray(courtData) ? courtData : [];
	const selectedCourt = courts.find((court) => court.id === selectedCourtId) ?? courts[0] ?? null;

	const {
		data: reviewData,
		meta: reviewMeta,
		loading: reviewsLoading,
		error: reviewsError,
		refetch: refetchReviews,
	} = useApi(
		async (signal) => {
			const response = await ownerApi.getVenueReviews(venueId, { page: reviewsPage, per_page: 10 }, { signal });
			if (!Array.isArray(response?.data)) throw new Error("Respons ulasan venue tidak valid.");
			return response;
		},
		[venueId, reviewsPage],
		{ enabled: Boolean(venueId) },
	);

	const reviews = Array.isArray(reviewData) ? reviewData : [];
	const reviewSummary = reviewMeta?.summary ?? null;
	const tabs = venueDetailTabs.map((tab) => (tab.id === "reviews" && reviewSummary ? { ...tab, label: `Ulasan (${reviewSummary.total_reviews})` } : tab));

	const openCourtDialog = (court = null) => {
		setEditingCourt(court);
		setIsCourtDialogOpen(true);
	};

	const closeCourtDialog = () => setIsCourtDialogOpen(false);

	const handleCourtSaved = async (court, message) => {
		toast.success(message || "Data lapangan berhasil disimpan.");
		setDeleteError("");

		if (court?.id) {
			setSelectedCourtId(court.id);
			setCourtData((current) => upsertCourt(Array.isArray(current) ? current : [], court));
		}

		await refetchCourts();
	};

	const handleDeleteCourt = async (court) => {
		setDeleteError("");
		setDeletingCourtId(court.id);

		try {
			const result = await deleteCourt(court.id);

			if (!result.ok) {
				setDeleteError(result.error?.message || "Lapangan gagal dihapus.");
				return;
			}

			const remainingCourts = courts.filter((item) => item.id !== court.id);
			setCourtData(remainingCourts);
			if (selectedCourt?.id === court.id) {
				setSelectedCourtId(remainingCourts[0]?.id ?? null);
			}

			await refetchCourts();
			toast.success(result.response?.message || "Lapangan berhasil dihapus.");
		} finally {
			setDeletingCourtId(null);
		}
	};

	const handleVenueSaved = (updatedVenue, message) => {
		if (updatedVenue) {
			setVenueData((current) => (current ? { ...current, ...updatedVenue } : updatedVenue));
		}

		toast.success(message || "Info venue berhasil diperbarui.");
		setIsEditDialogOpen(false);
		refetch();
	};

	return (
		<section className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-8 sm:py-8" aria-label="Detail kelola venue">
			<VenueBreadcrumb venue={venue} />

			{loading && (
				<div className="card card-border border-base-300 bg-base-100" role="status" aria-busy="true" aria-label="Memuat detail venue">
					<div className="card-body gap-4 p-6 lg:p-8">
						<Skeleton className="h-7 w-56" />
						<Skeleton className="h-4 w-72 max-w-full" />
						<Skeleton className="h-6 w-48" />
					</div>
				</div>
			)}

			{error && <ErrorState error={error} onRetry={refetch} title="Detail venue gagal dimuat" />}

			{!loading && !error && !venue && (
				<EmptyState
					icon={FiMapPin}
					tone="warning"
					title={venueId ? "Venue tidak ditemukan" : "ID venue tidak valid"}
					description={venueId ? "Venue ini tidak tersedia atau bukan milik akun ini." : "Periksa kembali tautan yang dibuka."}
					action={
						<Link to="/owner/venues" className="btn btn-primary btn-sm">
							Kembali ke daftar venue
						</Link>
					}
					bordered
				/>
			)}

			{venue && (
				<>
					<VenueDetailHeader venue={venue} onEdit={() => setIsEditDialogOpen(true)} />

					<VenueDetailTabs tabs={tabs} activeTabId={activeTabId} onChange={setActiveTabId} />

					<section id="venue-detail-panel-management" role="tabpanel" aria-labelledby="venue-detail-tab-management" hidden={activeTabId !== "management"}>
						<div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
							<div className="min-w-0 lg:col-span-5 xl:col-span-4">
								<CourtManagementPanel
									courts={courts}
									selectedCourtId={selectedCourt?.id ?? null}
									loading={courtsLoading}
									error={courtsError}
									mutationError={deleteError}
									deleting={Boolean(deletingCourtId)}
									deletingCourtId={deletingCourtId}
									onRetry={refetchCourts}
									onSelect={setSelectedCourtId}
									onAdd={() => openCourtDialog()}
									onEdit={openCourtDialog}
									onDelete={handleDeleteCourt}
								/>
							</div>
							<div className="min-w-0 lg:col-span-7 xl:col-span-8">
								<CourtPricingPanel
									key={selectedCourt?.id ?? "empty"}
									venue={venue}
									court={selectedCourt}
									onPricesSaved={(message) => toast.success(message || "Harga lapangan berhasil disimpan.")}
								/>
							</div>
						</div>

						{isCourtDialogOpen && <CourtFormDialog key={editingCourt?.id ?? "new"} onClose={closeCourtDialog} venueId={venueId} court={editingCourt} onSaved={handleCourtSaved} />}
					</section>

					<section id="venue-detail-panel-reviews" role="tabpanel" aria-labelledby="venue-detail-tab-reviews" tabIndex={0} hidden={activeTabId !== "reviews"}>
						<VenueReviewsPanel
							summary={reviewSummary}
							reviews={reviews}
							loading={reviewsLoading}
							error={reviewsError}
							page={reviewMeta?.current_page ?? 1}
							lastPage={reviewMeta?.last_page ?? 1}
							onPageChange={setReviewsPage}
							onRetry={refetchReviews}
						/>
					</section>

					{isEditDialogOpen && <EditVenueDialog key={venue.id} venue={venue} onClose={() => setIsEditDialogOpen(false)} onSaved={handleVenueSaved} />}
				</>
			)}
		</section>
	);
};

const ManageDetailVenuePage = () => {
	const { id } = useParams();
	return <ManageDetailVenueContent key={id} venueId={id} />;
};

export default ManageDetailVenuePage;
