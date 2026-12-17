/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-refresh/only-export-components */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AUTH_EXPIRED_EVENT, authApi, clearStoredAuth, getStoredAuth, setStoredAuth } from "../api";
import { ROLES } from "../lib/constants";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
	// Baca localStorage secara sinkron untuk menghindari reload UI saat boot
	const [authState, setAuthState] = useState(() => getStoredAuth());
	const [isSyncing, setIsSyncing] = useState(() => Boolean(getStoredAuth().token));
	const [sessionExpired, setSessionExpired] = useState(false);

	const persistSession = useCallback((token, user) => {
		setStoredAuth({ token, user });
		setAuthState({ token, user });
		setSessionExpired(false);
	}, []);

	const clearSession = useCallback((expired = false) => {
		clearStoredAuth();
		setAuthState({ token: null, user: null });
		setSessionExpired(expired);
	}, []);

	const refreshUser = useCallback(async () => {
		const current = getStoredAuth();
		if (!current.token) {
			setIsSyncing(false);
			return null;
		}

		setIsSyncing(true);
		try {
			const response = await authApi.me();
			const freshUser = response?.data ?? null;
			if (freshUser) {
				persistSession(current.token, freshUser);
			}
			return freshUser;
		} catch (err) {
			if (err?.status === 401) {
				clearSession(true);
			}
			return null;
		} finally {
			setIsSyncing(false);
		}
	}, [clearSession, persistSession]);

	// Sinkronisasi latar belakang ke GET /api/me saat aplikasi pertama dimuat
	useEffect(() => {
		if (authState.token) {
			refreshUser();
		}
	}, []);

	// Dengarkan event 401 global dari interceptor Axios
	useEffect(() => {
		const handleExpired = () => {
			clearSession(true);
		};

		window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
		return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
	}, [clearSession]);

	const login = useCallback(
		async (credentials) => {
			const response = await authApi.login(credentials);
			const { token, user } = response.data;
			persistSession(token, user);
			return user;
		},
		[persistSession],
	);

	const register = useCallback(
		async (payload) => {
			const response = await authApi.register(payload);
			const { token, user } = response.data;
			persistSession(token, user);
			return user;
		},
		[persistSession],
	);

	const updateProfile = useCallback(
		async (payload) => {
			const response = await authApi.updateProfile(payload);
			const updatedUser = response?.data ?? null;
			if (updatedUser) {
				// PUT /me tidak mengirim has_venue; gabungkan agar flag onboarding owner tidak hilang
				const current = getStoredAuth();
				persistSession(current.token, { ...current.user, ...updatedUser });
			}
			return updatedUser;
		},
		[persistSession],
	);

	const logout = useCallback(
		async (redirectTo = "/") => {
			try {
				if (getStoredAuth().token) {
					await authApi.logout();
				}
			} catch {
				// Tetap bersihkan sesi lokal meskipun token di server sudah kedaluwarsa
			}

			if (redirectTo) {
				
				clearStoredAuth();
				window.location.replace(redirectTo);
				return;
			}

			clearSession(false);
		},
		[clearSession],
	);

	const value = useMemo(() => {
		const user = authState.user;
		const token = authState.token;

		return {
			user,
			token,
			isAuthenticated: Boolean(token && user),
			isSyncing,
			sessionExpired,
			isCustomer: user?.role === ROLES.CUSTOMER,
			isOwner: user?.role === ROLES.OWNER,
			isAdmin: user?.role === ROLES.ADMIN,
			hasVenue: Boolean(user?.has_venue),
			login,
			register,
			logout,
			refreshUser,
			updateProfile,
			clearSession,
		};
	}, [authState, isSyncing, sessionExpired, login, register, logout, refreshUser, updateProfile, clearSession]);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error("useAuth harus digunakan di dalam AuthProvider.");
	}
	return context;
};
