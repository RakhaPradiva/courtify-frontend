import { AuthProvider } from "./AuthContext";
import { BookingProvider } from "./BookingContext";
import { ToastProvider } from "./ToastContext";

export const AppProviders = ({ children }) => {
	return (
		<AuthProvider>
			<ToastProvider>
				<BookingProvider>{children}</BookingProvider>
			</ToastProvider>
		</AuthProvider>
	);
};
