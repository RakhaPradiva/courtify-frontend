import { FiFileText } from "react-icons/fi";
import { Link } from "react-router-dom";

const SUPPORT_EMAIL = "halo@courtify.id";

const toAnchor = (value) =>
	value
		.toLowerCase()
		.replace(/&/g, "dan")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");

const LegalPage = ({ title, breadcrumb, version = "1.0", intro, sections, relatedDoc }) => {
	const items = sections.map((section) => ({ ...section, id: toAnchor(section.title) }));

	return (
		<section className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-8 sm:py-10" aria-labelledby="legal-heading">
			<nav aria-label="Breadcrumb" className="mb-4 text-xs font-medium text-base-content/60">
				<ol className="flex flex-wrap items-center gap-2">
					<li>
						<Link to="/" className="link link-hover">
							Beranda
						</Link>
					</li>
					<li aria-hidden="true">/</li>
					<li aria-current="page" className="text-base-content">
						{breadcrumb}
					</li>
				</ol>
			</nav>

			<header className="mb-6 space-y-2">
				<h1 id="legal-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">
					{title}
				</h1>
				<p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-base-content/60">
					<span>Versi {version}</span>
				</p>
			</header>

			<div className="rounded-box border border-base-300 bg-base-100 p-6 sm:p-8">
				<p className="text-sm leading-relaxed text-base-content/80">{intro}</p>

				{relatedDoc && (
					<p className="mt-3 text-sm text-base-content/60">
						Dokumen terkait:{" "}
						<Link to={relatedDoc.href} className="link link-hover font-medium text-primary">
							{relatedDoc.label}
						</Link>
					</p>
				)}

				<nav aria-labelledby="legal-toc" className="mt-6 rounded-box bg-base-200 p-4 sm:p-5">
					<h2 id="legal-toc" className="text-xs font-semibold tracking-wide text-base-content/60 uppercase">
						Daftar isi
					</h2>
					<ol className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
						{items.map(({ id, title: sectionTitle }, index) => (
							<li key={id}>
								<a href={`#${id}`} className="link link-hover flex gap-2 text-sm text-base-content">
									<span aria-hidden="true" className="tabular-nums text-base-content/60">
										{String(index + 1).padStart(2, "0")}
									</span>
									{sectionTitle}
								</a>
							</li>
						))}
					</ol>
				</nav>

				<ol className="mt-8 space-y-6">
					{items.map(({ id, title: sectionTitle, body }, index) => (
						<li key={id} id={id} className="flex scroll-mt-24 gap-3">
							<span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-accent">
								{index + 1}
							</span>
							<div className="min-w-0">
								<h2 className="text-base font-bold text-base-content">{sectionTitle}</h2>
								<p className="mt-1 text-sm leading-relaxed text-base-content/70">{body}</p>
							</div>
						</li>
					))}
				</ol>

				<div className="mt-8 flex flex-col gap-3 border-t border-base-300 pt-6 sm:flex-row sm:items-center sm:justify-between">
					<p className="flex items-start gap-2 text-sm text-base-content/70">
						<FiFileText aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
						<span>
							Pertanyaan soal dokumen ini? Kirim ke{" "}
							<a href={`mailto:${SUPPORT_EMAIL}`} className="link link-hover font-medium text-primary">
								{SUPPORT_EMAIL}
							</a>
							.
						</span>
					</p>
					<Link to="/" className="btn btn-sm btn-outline btn-secondary w-full sm:w-auto">
						Kembali ke beranda
					</Link>
				</div>
			</div>
		</section>
	);
};

export default LegalPage;
