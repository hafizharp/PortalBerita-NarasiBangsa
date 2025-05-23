import React from "react";

const ProjectOverview = () => {
  return (
    <div
      style={{
        padding: "30px",
        maxWidth: "900px",
        margin: "auto",
        fontFamily: "sans-serif",
      }}
    >
      <h1>📌 Portal Berita: Ringkasan Proyek</h1>

      <section>
        <h2>I. Latar Belakang</h2>
        <p>
          Di era digital yang semakin berkembang, cara masyarakat mengonsumsi
          berita juga mengalami perubahan. Banyak pembaca kini lebih memilih
          format berita yang interaktif seperti podcast dan video pendek. Portal
          berita konvensional yang hanya menyajikan artikel teks mulai
          ditinggalkan oleh generasi muda. Pengembangan Portal Berita dengan
          Fitur Podcast & Video News menjadi solusi inovatif untuk menjawab
          kebutuhan ini.
        </p>
        <p>
          Platform ini menyajikan berita tidak hanya dalam bentuk teks, tetapi
          juga audio dan video, memungkinkan pengguna tetap update kapan saja,
          bahkan saat beraktivitas.
        </p>
      </section>

      <section>
        <h2>II. Tujuan Proyek</h2>
        <ul>
          <li>
            Menyediakan berita dalam berbagai format – teks, podcast, dan video.
          </li>
          <li>Meningkatkan pengalaman pengguna dengan fitur interaktif.</li>
          <li>
            Memanfaatkan AI untuk rekomendasi berita sesuai minat pengguna.
          </li>
          <li>Memudahkan jurnalis mengunggah berita secara real-time.</li>
        </ul>
      </section>

      <section>
        <h2>III. Manfaat Proyek</h2>
        <ul>
          <li>
            <strong>Bagi Masyarakat:</strong> Akses berita lebih fleksibel.
          </li>
          <li>
            <strong>Bagi Industri Media:</strong> Engagement dan jangkauan
            audiens meningkat.
          </li>
          <li>
            <strong>Bagi Jurnalis & Kreator:</strong> Medium baru menyajikan
            berita.
          </li>
        </ul>
      </section>

      <section>
        <h2>IV. Ruang Lingkup Fitur</h2>
        <ol>
          <li>Manajemen Berita – CRUD berita, kategori, dan tag (Laravel).</li>
          <li>
            User Role & Authentication – Sistem login/registrasi (Laravel
            Breeze).
          </li>
          <li>Pencarian berita berdasarkan kategori dan kata kunci.</li>
          <li>Dashboard Admin – Statistik berita & pengunjung.</li>
          <li>Tampilan Responsif – Bootstrap.</li>
          <li>Sistem Komentar.</li>
          <li>Bookmark Berita.</li>
          <li>Notifikasi Berita Baru (Laravel Notifications).</li>
          <li>Podcast & Video News (YouTube API & HTML5 Audio).</li>
          <li>Dukungan Mobile.</li>
        </ol>
      </section>

      <section>
        <h2>V. Teknologi yang Digunakan</h2>
        <h4>Backend:</h4>
        <ul>
          <li>Laravel (PHP)</li>
          <li>MySQL</li>
          <li>Laravel Breeze</li>
        </ul>

        <h4>Frontend:</h4>
        <ul>
          <li>HTML, CSS, Bootstrap</li>
          <li>JavaScript, jQuery</li>
          <li>(Saat ini menggunakan React.js)</li>
        </ul>

        <h4>Media Management:</h4>
        <ul>
          <li>YouTube API</li>
          <li>HTML5 Audio Player</li>
        </ul>

        <h4>Deployment & Tools:</h4>
        <ul>
          <li>000webhost / Heroku / VPS</li>
          <li>Git & GitHub</li>
          <li>Laravel Notifications</li>
        </ul>
      </section>
    </div>
  );
};

export default ProjectOverview;
