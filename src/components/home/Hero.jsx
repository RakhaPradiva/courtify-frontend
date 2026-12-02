import { Link } from "react-router-dom";
import heroImage from "../../assets/hero.webp";

const Hero = () => {
	return (
		<section className="relative isolate flex min-h-screen items-center overflow-hidden bg-neutral px-6 py-12 text-white sm:px-10 lg:px-16">
			<img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover object-[center_70%]" />
			<div className="absolute inset-0 bg-linear-to-r from-neutral/90 via-neutral/65 to-neutral/20" aria-hidden="true" />
			<div className="relative z-10 max-w-3xl">
				<h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
					Main Futsal Jadi Lebih Mudah dengan
					<br />
					<span className="text-primary">Courtify!</span>
				</h1>
				<p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">Cari lapangan terbaik, lihat jadwal real time, lalu amankan waktu main tim kamu.</p>
				<Link to="/venues" className="btn btn-md btn-primary mt-7 rounded-full px-6">
					Lihat Venue
				</Link>
			</div>
		</section>
	);
};

export default Hero;
