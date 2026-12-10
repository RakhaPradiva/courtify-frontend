import LegalPage from "../../components/common/LegalPage";

const SECTIONS = [
	{
		title: "Data yang dikumpulkan",
		body: "Mencakup data akun (nama, email, nomor telepon), data booking, riwayat transaksi, serta berkas identitas yang diunggah saat pengajuan mitra owner.",
	},
	{
		title: "Tujuan penggunaan data",
		body: "Menjelaskan pemakaian data untuk memproses booking dan pembayaran, verifikasi mitra owner, dukungan pelanggan, serta pencegahan penyalahgunaan.",
	},
	{
		title: "Dasar dan masa penyimpanan",
		body: "Mengatur dasar pemrosesan data, lama penyimpanan sesuai kebutuhan operasional dan kewajiban hukum, serta mekanisme penghapusan.",
	},
	{
		title: "Pembagian data dengan pihak ketiga",
		body: "Mencakup pemroses pembayaran (Midtrans), penyedia layanan infrastruktur, dan mitra owner sebatas data yang dibutuhkan untuk melayani booking.",
	},
	{
		title: "Keamanan data",
		body: "Menjabarkan langkah pengamanan teknis dan organisasi, termasuk pembatasan akses, enkripsi kredensial, dan pencatatan aktivitas.",
	},
	{
		title: "Hak pengguna",
		body: "Menjelaskan hak untuk mengakses, memperbaiki, dan meminta penghapusan data pribadi, beserta cara mengajukan permintaan tersebut.",
	},
	{
		title: "Penyimpanan sesi dan analitik",
		body: "Mengatur penggunaan penyimpanan browser untuk menjaga sesi login, batas pemakaian data analitik, serta pilihan untuk menolaknya.",
	},
	{
		title: "Perubahan kebijakan dan kontak",
		body: "Mengatur pemberitahuan pembaruan kebijakan dan kanal kontak resmi untuk pertanyaan seputar data pribadi.",
	},
];

const PrivacyPage = () => (
	<LegalPage
		title="Kebijakan Privasi"
		breadcrumb="Kebijakan Privasi"
		version="1.0"
		updatedAt="10 Desember 2026"
		effectiveAt="10 Desember 2026"
		intro="Kebijakan ini menjelaskan bagaimana Courtify mengumpulkan, memakai, dan melindungi data pribadi pelanggan serta mitra owner. Ringkasan di bawah memetakan cakupan tiap bagian, dan rincian teknisnya disesuaikan dengan cara layanan beroperasi."
		sections={SECTIONS}
		relatedDoc={{ label: "Syarat & Ketentuan", href: "/terms" }}
	/>
);

export default PrivacyPage;
