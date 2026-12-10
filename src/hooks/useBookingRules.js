import { useEffect, useState } from "react";
import { getStoredAuth, healthApi } from "../api";
import { BOOKING_RULES } from "../lib/constants";

/**
 * Nilai cadangan bila API belum sempat dihubungi. Nilai final selalu
 * diambil dari endpoint `/health` atau `/me` agar tidak menyalin angka.
 */
const FALLBACK_RULES = {
	MAX_PENDING_BOOKINGS: BOOKING_RULES.MAX_PENDING_BOOKINGS,
	LOCK_MINUTES: BOOKING_RULES.LOCK_MINUTES,
};

const normalize = (rules) => {
	if (!rules) return null;

	const maxPending = Number(rules.max_pending);
	const lockMinutes = Number(rules.lock_minutes);

	return {
		MAX_PENDING_BOOKINGS: Number.isInteger(maxPending) && maxPending > 0 ? maxPending : FALLBACK_RULES.MAX_PENDING_BOOKINGS,
		LOCK_MINUTES: Number.isInteger(lockMinutes) && lockMinutes > 0 ? lockMinutes : FALLBACK_RULES.LOCK_MINUTES,
	};
};

let cachedRules = null;
let inFlight = null;

const loadRules = () => {
	if (cachedRules) return Promise.resolve(cachedRules);

	if (!inFlight) {
		inFlight = healthApi
			.get()
			.then((response) => {
				cachedRules = normalize(response?.data?.booking_rules) ?? FALLBACK_RULES;
				return cachedRules;
			})
			.catch(() => FALLBACK_RULES)
			.finally(() => {
				inFlight = null;
			});
	}

	return inFlight;
};

/**
 * Aturan booking dari server (`/me` saat login, `/health` untuk publik).
 */
export const useBookingRules = () => {
	const [rules, setRules] = useState(() => normalize(getStoredAuth()?.user?.booking_rules) ?? FALLBACK_RULES);

	useEffect(() => {
		let active = true;

		loadRules().then((fresh) => {
			if (active) setRules(fresh);
		});

		return () => {
			active = false;
		};
	}, []);

	return rules;
};
