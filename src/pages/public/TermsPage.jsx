import LegalPage from "../../components/common/LegalPage";

const SECTIONS = [
	{
		title: "Ketentuan umum",
		body: "Mencakup definisi layanan Courtify, pihak-pihak dalam perjanjian, dan syarat usia minimum pengguna.",
	},
	{
		title: "Akun pengguna",
		body: "Mengatur proses pendaftaran, keamanan kredensial, tanggung jawab atas aktivitas akun, serta penangguhan dan penutupan akun.",
	},
	{
		title: "Booking dan ketersediaan jadwal",
		body: "Menjelaskan cara slot ditahan, batas waktu pembayaran, pembatalan oleh pengguna, dan kondisi ketika venue membatalkan jadwal.",
	},
	{
		title: "Pembayaran dan pengembalian dana",
		body: "Mencakup metode pembayaran, perhitungan biaya, status transaksi, serta kebijakan refund untuk pembayaran yang gagal atau jadwal yang tidak tersedia.",
	},
	{
		title: "Kewajiban mitra owner",
		body: "Menjabarkan tanggung jawab pemilik venue atas akurasi data, harga, fasilitas, kebersihan, dan pelayanan kepada pelanggan.",
	},
	{
		title: "Larangan penggunaan",
		body: "Mengatur perilaku yang tidak diperbolehkan, termasuk pemesanan palsu, penyalahgunaan sistem, dan pelanggaran hak pihak lain.",
	},
	{
		title: "Batasan tanggung jawab",
		body: "Menjelaskan ruang lingkup tanggung jawab Courtify sebagai perantara, termasuk keadaan di luar kendali seperti gangguan jaringan dan force majeure.",
	},
	{
		title: "Perubahan ketentuan dan hukum yang berlaku",
		body: "Mengatur mekanisme pemberitahuan perubahan ketentuan, masa berlaku, dan hukum yang dipakai untuk menyelesaikan sengketa.",
	},
];

const TermsPage = () => (
	<LegalPage
		title="Syarat & Ketentuan"
		breadcrumb="Syarat & Ketentuan"
		version="1.0"
		updatedAt="10 Desember 2026"
		effectiveAt="10 Desember 2026"
		intro="Ketentuan ini mengatur penggunaan layanan Courtify oleh pelanggan dan mitra owner, mulai dari pembuatan akun, pemesanan jadwal, hingga penyelesaian sengketa. Ringkasan di bawah memetakan cakupan tiap bagian."
		sections={SECTIONS}
		relatedDoc={{ label: "Kebijakan Privasi", href: "/privacy" }}
	/>
);

export default TermsPage;
