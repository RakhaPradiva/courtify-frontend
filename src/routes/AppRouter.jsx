import { Route, Routes } from "react-router-dom";
import { AdminLayout, AuthLayout, OwnerLayout, PublicLayout } from "../layouts";
import { ROLES } from "../lib/constants";
import { GuestRoute, ProtectedRoute, RoleRoute } from "./guards";
import { LoginPage, RegisterPage } from "../pages/auth";
import { CheckoutPage, BookingDetailPage, ProfilePage, TransactionHistoryPage, OwnerApplicationPage } from "../pages/customer";
import { DetailVenuePage, HomePage, NotFoundPage, PrivacyPage, TermsPage, VenuesPage } from "../pages/public";
import { ManageDetailVenuePage, BookingOwnerPage, ManageVenueOwnerPage, OwnerDashboardPage, CreateFirstVenuePage, OwnerProfilePage } from "../pages/owner";
import { AdminDashboardPage, ManageUserPage, ManageVenueAdminPage, VerifyApplicationPage } from "../pages/admin";

export const AppRouter = () => {
	return (
		<Routes>
			{/* Auth  */}
			<Route element={<GuestRoute />}>
				<Route element={<AuthLayout />}>
					<Route path="/login" element={<LoginPage />} />
					<Route path="/register" element={<RegisterPage />} />
				</Route>
			</Route>

			{/* Public & Customer */}
			<Route path="/" element={<PublicLayout />}>
				<Route index element={<HomePage />} />
				<Route path="venues" element={<VenuesPage />} />
				<Route path="venues/:id" element={<DetailVenuePage />} />
				<Route path="terms" element={<TermsPage />} />
				<Route path="privacy" element={<PrivacyPage />} />
				<Route element={<RoleRoute allowedRoles={[ROLES.CUSTOMER]} />}>
					<Route element={<ProtectedRoute />}>
						<Route path="profile" element={<ProfilePage />} />
						<Route path="apply-owner" element={<OwnerApplicationPage />} />
					</Route>
					<Route element={<RoleRoute allowedRoles={[ROLES.CUSTOMER]} />}>
						<Route path="book/:courtId" element={<CheckoutPage />} />
						<Route path="bookings/:code" element={<BookingDetailPage />} />
						<Route path="transaction-history" element={<TransactionHistoryPage />} />
					</Route>
				</Route>
			</Route>

			{/* Owner */}
			<Route element={<RoleRoute allowedRoles={[ROLES.OWNER]} />}>
				<Route path="/owner" element={<OwnerLayout />}>
					{/* Profil bisa diakses sebelum maupun sesudah venue pertama dibuat */}
					<Route path="profile" element={<OwnerProfilePage />} />
					{/* Owner baru wajib menyelesaikan wizard venue pertama */}
					<Route element={<RoleRoute allowedRoles={[ROLES.OWNER]} requireNoVenue />}>
						<Route path="venues/new" element={<CreateFirstVenuePage />} />
					</Route>
					{/* Dashboard owner baru aktif setelah venue pertama tersimpan */}
					<Route element={<RoleRoute allowedRoles={[ROLES.OWNER]} requireVenue />}>
						<Route index element={<OwnerDashboardPage />} />
						<Route path="venues" element={<ManageVenueOwnerPage />} />
						<Route path="venues/:id" element={<ManageDetailVenuePage />} />
						<Route path="bookings" element={<BookingOwnerPage />} />
					</Route>
				</Route>
			</Route>

			{/* Admin */}
			<Route element={<RoleRoute allowedRoles={[ROLES.ADMIN]} />}>
				<Route path="/admin" element={<AdminLayout />}>
					<Route index element={<AdminDashboardPage />} />
					<Route path="verify" element={<VerifyApplicationPage />} />
					<Route path="users" element={<ManageUserPage />} />
					<Route path="venues" element={<ManageVenueAdminPage />} />
				</Route>
			</Route>

			{/* Fallback: tampilkan halaman 404 di dalam layout publik */}
			<Route element={<PublicLayout />}>
				<Route path="*" element={<NotFoundPage />} />
			</Route>
		</Routes>
	);
};
