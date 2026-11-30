/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/refs */
import { useCallback, useEffect, useRef, useState } from "react";

/**
 *
 * @param {(signal: AbortSignal) => Promise<any>} fetcher
 * @param {Array<any>} deps
 * @param {{ enabled?: boolean, initialData?: any, onSuccess?: (res: any) => void, onError?: (err: any) => void }} options
 */
export const useApi = (fetcher, deps = [], options = {}) => {
	const { enabled = true, initialData = null, onSuccess, onError } = options;

	const [data, setData] = useState(initialData);
	const [meta, setMeta] = useState(null);
	const [loading, setLoading] = useState(Boolean(enabled));
	const [error, setError] = useState(null);

	const fetcherRef = useRef(fetcher);
	const onSuccessRef = useRef(onSuccess);
	const onErrorRef = useRef(onError);
	const abortControllerRef = useRef(null);

	fetcherRef.current = fetcher;
	onSuccessRef.current = onSuccess;
	onErrorRef.current = onError;

	const execute = useCallback(async () => {
		if (abortControllerRef.current) {
			abortControllerRef.current.abort();
		}

		const controller = new AbortController();
		abortControllerRef.current = controller;

		setLoading(true);
		setError(null);

		try {
			const response = await fetcherRef.current(controller.signal);

			if (controller.signal.aborted) return null;

			const extractedData = response && typeof response === "object" && "data" in response ? response.data : response;

			setData(extractedData);
			setMeta(response?.meta ?? null);

			if (onSuccessRef.current) {
				onSuccessRef.current(response);
			}

			return response;
		} catch (err) {
			if (err?.isCanceled || controller.signal.aborted) {
				return null;
			}

			setError(err);

			if (onErrorRef.current) {
				onErrorRef.current(err);
			}

			return null;
		} finally {
			if (!controller.signal.aborted) {
				setLoading(false);
			}
		}
	}, []);

	useEffect(() => {
		if (!enabled) {
			setLoading(false);
			return undefined;
		}

		execute();

		return () => {
			if (abortControllerRef.current) {
				abortControllerRef.current.abort();
			}
		};
	}, [enabled, execute, ...deps]);

	return {
		data,
		meta,
		loading,
		error,
		refetch: execute,
		setData,
	};
};
