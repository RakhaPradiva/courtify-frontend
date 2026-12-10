import { FiCompass } from "react-icons/fi";
import { Link, useLocation } from "react-router-dom";

const NotFoundPage = () => {
	const { pathname } = useLocation();

	return (
		<section className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-16 text-center sm:px-8 sm:py-24">
			<span
				aria-hidden="true"
				className="grid size-16 place-items-center rounded-full bg-primary/10 text-primary"
			>
				<FiCompass size={28} />
			</span>
			<p className="mt-6 text-sm font-semibold tracking-wide text-base-content/60 uppercase">Error 404</p>
			<h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Halaman tidak ditemukan</h1>
			<p className="mt-3 max-w-md text-sm leading-relaxed text-base-content/70">
				Alamat <span className="break-all font-semibold text-base-content">{pathname}</span> tidak tersedia. Cek kembali
				tautan yang dibuka, atau mulai dari halaman utama.
			</p>
			<div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
				<Link to="/" className="btn btn-primary w-full sm:w-auto">
					Ke beranda
				</Link>
				<Link to="/venues" className="btn btn-outline btn-secondary w-full sm:w-auto">
					Cari venue
				</Link>
			</div>
		</section>
	);
};

export default NotFoundPage;