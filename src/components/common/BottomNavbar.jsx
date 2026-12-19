import { NavLink } from "react-router-dom";

const BottomNavbar = ({ links }) => (
	<nav className="dock dock-md z-50 border-t border-base-300 bg-base-100/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur shadow-md md:hidden" aria-label="Navigasi utama">
		{links.map(({ label, href, icon: Icon, end }) => (
			<NavLink key={href} to={href} end={end || href === "/"} className={({ isActive }) => (isActive ? "dock-active text-primary" : "")}>
				{Icon && <Icon aria-hidden="true" className="size-6" />}
				<span className="dock-label">{label}</span>
			</NavLink>
		))}
	</nav>
);

export default BottomNavbar;
