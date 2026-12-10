/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Alert from "../components/common/Alert";

const ToastContext = createContext(null);

const MAX_VISIBLE_TOASTS = 4;
const DEFAULT_DURATION = 4000;
const ERROR_DURATION = 6500;

const toMessage = (options) => (typeof options === "string" ? { title: options } : (options ?? {}));

/**
 * Provider notifikasi singkat (toast) untuk feedback aksi.
 *
 * Toast dipakai untuk hasil aksi singkat seperti simpan, hapus, atau kirim.
 * Error state konten tetap memakai `ErrorState` agar pesan tidak hilang sendiri.
 */
export const ToastProvider = ({ children }) => {
	const [toasts, setToasts] = useState([]);
	const timers = useRef(new Map());
	const nextId = useRef(0);

	const dismiss = useCallback((id) => {
		const timer = timers.current.get(id);
		if (timer) {
			clearTimeout(timer);
			timers.current.delete(id);
		}
		setToasts((current) => current.filter((toast) => toast.id !== id));
	}, []);

	const show = useCallback(
		(options) => {
			const message = toMessage(options);
			const variant = message.variant ?? "info";
			const duration = message.duration ?? (variant === "error" ? ERROR_DURATION : DEFAULT_DURATION);
			const id = ++nextId.current;

			setToasts((current) => [...current, { ...message, id, variant }].slice(-MAX_VISIBLE_TOASTS));

			if (duration > 0) {
				const timer = setTimeout(() => dismiss(id), duration);
				timers.current.set(id, timer);
			}

			return id;
		},
		[dismiss],
	);

	useEffect(
		() => () => {
			timers.current.forEach((timer) => clearTimeout(timer));
			timers.current.clear();
		},
		[],
	);

	const value = useMemo(() => {
		const create = (variant) => (options) => show({ ...toMessage(options), variant });

		return {
			show,
			dismiss,
			success: create("success"),
			error: create("error"),
			warning: create("warning"),
			info: create("info"),
		};
	}, [show, dismiss]);

	return (
		<ToastContext.Provider value={value}>
			{children}
			<div className="toast toast-top toast-end z-[60]" role="region" aria-label="Notifikasi" aria-live="polite">
				{toasts.map((toast) => (
					<Alert
						key={toast.id}
						variant={toast.variant}
						title={toast.title}
						size="sm"
						className="w-80 max-w-full shadow-lg"
						onClose={() => dismiss(toast.id)}
					>
						{toast.description}
					</Alert>
				))}
			</div>
		</ToastContext.Provider>
	);
};

export const useToast = () => {
	const context = useContext(ToastContext);

	if (!context) {
		throw new Error("useToast harus dipakai di dalam ToastProvider.");
	}

	return context;
};
