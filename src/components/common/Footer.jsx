import { FOOTER_LINKS } from "../../lib/constants";
import logoClear from "../../assets/courtify-logo-clear.png";

const FooterLinkGroup = ({ title, links }) => (
	<nav>
		<h3 className="footer-title text-neutral-content">{title}</h3>
		{links.map(({ label, href }) => (
			<a key={label} href={href} className="link link-hover">
				{label}
			</a>
		))}
	</nav>
);

const Footer = () => (
	<footer className="bg-neutral text-neutral-content">
		<div className="mx-auto max-w-6xl px-4 py-12">
			<div className="footer sm:footer-horizontal gap-y-10 my-6">
				<aside className="flex flex-col gap-4">
					<img src={logoClear} alt="Courtify" className="w-16" />
					<p className="max-w-xs leading-relaxed">
						Cari venue. Pilih jadwal.
						<br />
						Main bersama tim.
					</p>
				</aside>

				<FooterLinkGroup title="Jelajahi" links={FOOTER_LINKS.jelajahi} />
				<FooterLinkGroup title="Bantuan" links={FOOTER_LINKS.bantuan} />
				<FooterLinkGroup title="Informasi" links={FOOTER_LINKS.informasi} />
			</div>

			<div className="border-t border-neutral-700 pt-8 text-center text-sm">
				<p>&copy; {new Date().getFullYear()} Courtify. Semua hak dilindungi.</p>
			</div>
		</div>
	</footer>
);

export default Footer;
