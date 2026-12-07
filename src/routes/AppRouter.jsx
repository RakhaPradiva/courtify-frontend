import { Route, Routes } from "react-router-dom";
import { AuthLayout, OwnerLayout, PublicLayout } from "../layouts";
import { ROLES } from "../lib/constants";
import { GuestRoute, ProtectedRoute, RoleRoute } from "./guards";
import { LoginPage, RegisterPage } from "../pages/auth";
import { CheckoutPage, BookingDetailPage, ProfilePage, TransactionHistoryPage, OwnerApplicationPage } from "../pages/customer";
import { DetailVenuePage, HomePage, VenuesPage } from "../pages/public";
import OwnerDashboardPage from "../pages/owner/OwnerDashboardPage";
import ManageVenueOwnerPage from "../pages/owner/ManageVenueOwnerPage";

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

			<Route path="/" element={<PublicLayout />}>
				<Route index element={<HomePage />} />
				<Route path="/venues" element={<VenuesPage />} />
				<Route path="/venues/:id" element={<DetailVenuePage />} />
				<Route path="/about" element={<p>About</p>} />
				<Route element={<ProtectedRoute />}>
					<Route path="/profile" element={<ProfilePage />} />
					<Route path="/apply-owner" element={<OwnerApplicationPage />} />
				</Route>
				<Route element={<RoleRoute allowedRoles={[ROLES.CUSTOMER]} />}>
					<Route path="book/:courtId" element={<CheckoutPage />} />
					<Route path="bookings/:code" element={<BookingDetailPage />} />
					<Route path="transaction-history" element={<TransactionHistoryPage />} />
				</Route>
			</Route>

			<Route element={<RoleRoute allowedRoles={[ROLES.OWNER]} />}>
				<Route path="/owner" element={<OwnerLayout />}>
					<Route index element={<OwnerDashboardPage />} />
					<Route path="venues" element={<ManageVenueOwnerPage />} />
					<Route path="venues/:id" element={<p className="p-8">Detail venue segera hadir.</p>} />
					<Route path="bookings" element={<p>Owner Booking</p>} />
				</Route>
			</Route>
		</Routes>
	);
};
