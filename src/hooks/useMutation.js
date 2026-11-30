/* eslint-disable react-hooks/refs */
import { useCallback, useRef, useState } from "react";

/**
 * Memetakan objek errors dari Laravel (422) ke React Hook Form setError().
 * Contoh payload errors: { email: ["Email sudah terdaftar."] }
 */
export const mapServerErrorsToForm = (errors, setError) => {
	if (!errors || typeof errors !== "object" || typeof setError !== "function") {
		return;
	}

	Object.entries(errors).forEach(([field, messages]) => {
		const firstMessage = Array.isArray(messages) ? messages[0] : String(messages);
		setError(field, {
			type: "server",
			message: firstMessage,
		});
	});
};

/**
 * Hook generik untuk menjalankan mutasi API tanpa retry otomatis.
 *
 * @param {(...args: any[]) => Promise<any>} mutator
 * @param {{ onSuccess?: (res: any) => void, onError?: (err: any) => void }} options
 */
export const useMutation = (mutator, options = {}) => {
	const { onSuccess, onError } = options;

	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	const mutatorRef = useRef(mutator);
	const onSuccessRef = useRef(onSuccess);
	const onErrorRef = useRef(onError);

	mutatorRef.current = mutator;
	onSuccessRef.current = onSuccess;
	onErrorRef.current = onError;

	const run = useCallback(async (...args) => {
		setLoading(true);
		setError(null);

		try {
			const response = await mutatorRef.current(...args);

			if (onSuccessRef.current) {
				onSuccessRef.current(response);
			}

			return { ok: true, response, data: response?.data ?? response, error: null };
		} catch (err) {
			setError(err);

			if (onErrorRef.current) {
				onErrorRef.current(err);
			}

			return { ok: false, response: null, data: null, error: err };
		} finally {
			setLoading(false);
		}
	}, []);

	const resetError = useCallback(() => {
		setError(null);
	}, []);

	return {
		run,
		loading,
		error,
		resetError,
	};
};
