let loading;

export const loadMidtransSnap = () => {
	if (window.snap?.pay) return Promise.resolve(window.snap);
	if (loading) return loading;
	const url = import.meta.env.VITE_MIDTRANS_SNAP_URL;
	const key = import.meta.env.VITE_MIDTRANS_CLIENT_KEY;
	if (!key) {
		return Promise.reject(new Error("Konfigurasi Midtrans belum tersedia atau tidak valid."));
	}
	loading = new Promise((resolve, reject) => {
		const script = document.createElement("script");
		script.src = url;
		script.dataset.clientKey = key;
		let settled = false;
		let timeoutId;
		const fail = () => {
			if (settled) return;
			settled = true;
			window.clearTimeout(timeoutId);
			script.remove();
			reject(new Error("Midtrans tidak dapat dimuat. Silakan coba lagi."));
		};
		timeoutId = window.setTimeout(fail, 15000);
		script.onerror = fail;
		script.onload = () => {
			if (settled) return;
			if (!window.snap?.pay) {
				fail();
				return;
			}
			settled = true;
			window.clearTimeout(timeoutId);
			resolve(window.snap);
		};
		document.head.appendChild(script);
	}).catch((error) => {
		loading = null;
		throw error;
	});
	return loading;
};
