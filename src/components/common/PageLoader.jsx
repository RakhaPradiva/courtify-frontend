import logoBrand from "../../assets/courtify-logo-brand.png";

const PageLoader = ({ label = "Memuat halaman" }) => (
	<div className="grid min-h-dvh place-items-center bg-base-200 px-6" role="status" aria-live="polite" aria-label={label}>
		<div className="flex flex-col items-center gap-4 text-center">
			<img src={logoBrand} alt="" width={250} height={300} className="h-20 w-auto object-contain" />
			<span className="loading loading-spinner loading-lg text-primary" aria-hidden="true" />
			<p className="text-sm text-base-content/60">{label}</p>
		</div>
	</div>
);

export default PageLoader;
