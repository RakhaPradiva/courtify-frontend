import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { PUBLIC_NAV_LINKS } from "../../lib/constants";
import logoBrand from "../../assets/courtify-logo-brand.png";
import { MdOutlineLogout, MdPayments } from "react-icons/md";
import { FaRegUserCircle } from "react-icons/fa";

const Navbar = () => {
	const { isAuthenticated, isCustomer, user, logout } = useAuth();
	const { pathname } = useLocation();
	const navigate = useNavigate();
	const isHomePage = pathname === "/";
	const [isScrolled, setIsScrolled] = useState(window.scrollY > 280);
	const displayName = user?.name || user?.email || "Akun";

	useEffect(() => {
		const updateScrollState = () => setIsScrolled(window.scrollY > 280);
		updateScrollState();
		window.addEventListener("scroll", updateScrollState, { passive: true });

		return () => window.removeEventListener("scroll", updateScrollState);
	}, []);

	const isHeroOverlay = isHomePage && !isScrolled;

	return (
		<header
			className={`navbar border-b ${isHomePage ? "fixed inset-x-0 top-0" : "sticky top-0"} z-50 px-4 transition-all duration-300 lg:px-8 ${
				isHeroOverlay ? "border-transparent bg-base-100/10 text-white" : "border-base-300 bg-base-100/95 text-base-content backdrop-blur-md shadow-md"
			}`}
		>
			<div className="navbar-start">
				<Link to="/" aria-label="Courtify - Beranda">
					<img src={logoBrand} alt="Courtify" className="h-10 w-auto" />
				</Link>
			</div>

			<nav className="navbar-center hidden gap-5 md:flex" aria-label="Navigasi publik">
				{PUBLIC_NAV_LINKS.map(({ label, href }) => (
					<NavLink
						key={href}
						to={href}
						className={({ isActive }) =>
							`text-sm font-semibold transition-colors duration-300 ${
								isHeroOverlay ? "hover:text-emerald-300" : "hover:text-primary"
							} ${isActive ? (isHeroOverlay ? "text-emerald-300 font-extrabold" : "text-primary font-extrabold") : ""}`
						}
					>
						{label}
					</NavLink>
				))}
			</nav>

			<div className="navbar-end gap-2">
				{isAuthenticated ? (
					<details className="dropdown dropdown-end">
						<summary className="btn btn-ghost btn-circle avatar">
							<div className="w-10 rounded-full text-black">
								<span className="flex text-sm h-full w-full items-center justify-center bg-primary text-neutral-content">{displayName.charAt(0).toUpperCase()}</span>
							</div>
						</summary>
						<ul className="menu dropdown-content gap-2 z-10 mt-3 w-52 rounded-box bg-base-100 p-2 text-base-content shadow-sm font-semibold">
							{isCustomer && (
								<li>
									<Link to="/transaction-history">
										<MdPayments size={15} />
										Riwayat Transaksi
									</Link>
								</li>
							)}
							<li>
								<Link to="/profile">
									<FaRegUserCircle />
									Profil
								</Link>
							</li>
							<li>
								<button className="btn btn-md btn-error" type="button" onClick={() => logout(() => navigate("/"))}>
									<MdOutlineLogout size={15} />
									Keluar
								</button>
							</li>
						</ul>
					</details>
				) : (
					<div className="flex gap-4">
						<Link
							to="/login"
							className={`btn btn-md ${isHeroOverlay ? "btn-outline border-white text-white hover:bg-base-100 hover:text-base-content" : "btn-outline btn-secondary"}`}
						>
							Masuk
						</Link>
						<Link to="/register" className="btn btn-primary btn-md">
							Daftar
						</Link>
					</div>
				)}
			</div>
		</header>
	);
};

export default Navbar;
