// ======================================================
// 1. MENU HAMBURGER (tampilan layar kecil)
// ======================================================
const menuIcon = document.querySelector('#menu-icon');

// PERBAIKAN: sebelumnya 'nav-links' tanpa titik. Karena nav-links itu CLASS,
// selector CSS-nya harus diawali titik -> '.nav-links'
const navLinks = document.querySelector('.nav-links');

// Saat ikon diklik, tambah/hapus class "active" pada menu.
// Di CSS, .nav-links.active akan membuat menu tampil.
menuIcon.onclick = () => {
    navLinks.classList.toggle('active');
};


// ======================================================
// 2. EFEK MENGETIK BERGANTIAN
// ======================================================

// Ambil elemen <span id="typing"> dari index.html
const typingEl = document.querySelector('#typing');

// Daftar teks yang akan diketik bergantian. Silakan ubah sesuai keinginan.
const words = [
    'Frontend Developer',
    'Graphic Designer',
    'System Designer',
    'Content Manager'
];

let wordIndex = 0;       // sedang di kata ke berapa (0 = kata pertama)
let charIndex = 0;       // sudah berapa huruf yang tampil
let isDeleting = false;  // false = sedang mengetik, true = sedang menghapus

function type() {
    // Kata yang sedang dikerjakan saat ini
    const currentWord = words[wordIndex];

    // Tambah 1 huruf kalau mengetik, kurangi 1 huruf kalau menghapus
    if (isDeleting) {
        charIndex--;
    } else {
        charIndex++;
    }

    // Tampilkan potongan kata dari huruf ke-0 sampai charIndex.
    // Contoh: 'Frontend'.substring(0, 3) hasilnya 'Fro'
    typingEl.textContent = currentWord.substring(0, charIndex);

    // Kecepatan dasar: menghapus lebih cepat (50 ms) daripada mengetik (100 ms)
    let speed = isDeleting ? 50 : 100;

    if (!isDeleting && charIndex === currentWord.length) {
        // Kata sudah selesai diketik -> diam 1,5 detik agar terbaca, lalu mulai menghapus
        speed = 1500;
        isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
        // Kata sudah habis terhapus -> pindah ke kata berikutnya
        isDeleting = false;
        // Operator % (sisa bagi) membuat index kembali ke 0 setelah kata terakhir
        wordIndex = (wordIndex + 1) % words.length;
        speed = 500; // jeda singkat sebelum mulai mengetik kata baru
    }

    // Panggil fungsi ini lagi setelah "speed" milidetik (membentuk perulangan)
    setTimeout(type, speed);
}

// Mulai efek mengetik saat halaman dimuat
type();


// ======================================================
// 3. ANIMASI PARTIKEL + KURSOR BERCAHAYA
//    - Titik-titik halus bergerak dan saling terhubung garis tipis
//    - Kursor mouse punya titik bercahaya (glow) yang menarik garis ke titik terdekat
// ======================================================

const canvas = document.querySelector('#particles');
const ctx = canvas.getContext('2d');          // "ctx" = alat untuk menggambar di canvas 2D
const aboutSection = document.querySelector('#about');

// Warna dalam format "R, G, B". Diambil dari warna gradasi di style.css (tombol Visit Github & teks):
//   biru = rgb(0, 157, 255)   pink = rgb(255, 0, 255)
// Setiap titik nanti mendapat salah satu warna ini secara acak.
const BLUE = '0, 157, 255';
const PINK = '255, 0, 255';
const COLORS = [BLUE, PINK];

const LINK_DISTANCE = 120;    // jarak maksimal antar titik agar terhubung garis (px)
const MOUSE_DISTANCE = 200;   // jarak maksimal titik ke kursor agar ditarik garis (px)

let width = 0;
let height = 0;
let particles = [];           // daftar semua titik

// Posisi kursor asli (null = kursor sedang tidak di section About)
const mouse = { x: null, y: null };

// Titik bercahaya yang mengikuti kursor. Posisinya "mengejar" kursor pelan-pelan (efek halus),
// dan alpha-nya naik/turun supaya muncul dan hilang dengan lembut.
const glow = { x: 0, y: 0, alpha: 0, ready: false };

// Buat titik-titik baru dengan posisi & kecepatan acak
function createParticles() {
    // Jumlah titik mengikuti luas layar (maksimal 80) supaya HP tidak berat
    const count = Math.min(80, Math.floor((width * height) / 16000));
    particles = [];

    for (let i = 0; i < count; i++) {
        particles.push({
            x: Math.random() * width,               // posisi awal acak
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.4,        // kecepatan acak & pelan, bisa ke kiri/kanan
            vy: (Math.random() - 0.5) * 0.4,        // bisa ke atas/bawah
            size: Math.random() * 1.2 + 1,          // ukuran titik 1 - 2,2 px
            color: COLORS[Math.floor(Math.random() * COLORS.length)]   // pilih biru atau pink secara acak
        });
    }
}

// Samakan ukuran canvas dengan ukuran section About
function resizeCanvas() {
    // devicePixelRatio membuat gambar tetap tajam di layar HD/retina
    const dpr = window.devicePixelRatio || 1;
    width = aboutSection.offsetWidth;
    height = aboutSection.offsetHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);   // skala gambar agar koordinat tetap dalam px biasa

    createParticles();
}

// Gambar titik bercahaya di posisi kursor + garis ke titik-titik terdekat
function drawGlowCursor() {
    // 1. Ease alpha: menuju 1 saat kursor ada di section, menuju 0 saat keluar
    const targetAlpha = mouse.x !== null ? 1 : 0;
    glow.alpha += (targetAlpha - glow.alpha) * 0.12;
    if (glow.alpha < 0.01) return;            // sudah hilang, tidak perlu menggambar

    // 2. Titik glow mengejar posisi kursor (0.25 = seberapa cepat mengejar)
    if (mouse.x !== null) {
        if (!glow.ready) {                    // pertama kali: langsung lompat ke posisi kursor
            glow.x = mouse.x;
            glow.y = mouse.y;
            glow.ready = true;
        }
        glow.x += (mouse.x - glow.x) * 0.25;
        glow.y += (mouse.y - glow.y) * 0.25;
    }

    // 3. Tarik garis dari glow ke semua titik yang cukup dekat
    for (const p of particles) {
        const distance = Math.hypot(p.x - glow.x, p.y - glow.y);

        if (distance < MOUSE_DISTANCE) {
            const opacity = (1 - distance / MOUSE_DISTANCE) * 0.55 * glow.alpha;
            // Gradasi garis: dimulai dari biru di kursor, berakhir di warna titik tujuan
            const lineGradient = ctx.createLinearGradient(glow.x, glow.y, p.x, p.y);
            lineGradient.addColorStop(0, 'rgba(' + BLUE + ', ' + opacity + ')');
            lineGradient.addColorStop(1, 'rgba(' + p.color + ', ' + opacity + ')');

            ctx.beginPath();
            ctx.moveTo(glow.x, glow.y);
            ctx.lineTo(p.x, p.y);
            ctx.strokeStyle = lineGradient;
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    }

    // 4. Cahaya lembut: lingkaran dengan gradasi dari warna pekat di tengah ke transparan di tepi
    const halo = ctx.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, 26);
    halo.addColorStop(0, 'rgba(' + BLUE + ', ' + (0.55 * glow.alpha) + ')');   // tengah: biru
    halo.addColorStop(0.6, 'rgba(' + PINK + ', ' + (0.25 * glow.alpha) + ')'); // tengah-luar: pink samar
    halo.addColorStop(1, 'rgba(' + PINK + ', 0)');                             // tepi: transparan
    ctx.beginPath();
    ctx.arc(glow.x, glow.y, 26, 0, Math.PI * 2);
    ctx.fillStyle = halo;
    ctx.fill();

    // 5. Titik kecil pekat di tengah cahaya
    ctx.beginPath();
    ctx.arc(glow.x, glow.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(' + BLUE + ', ' + glow.alpha + ')';
    ctx.fill();
}

// Fungsi ini dijalankan terus-menerus (sekitar 60 kali per detik)
function animateParticles() {
    // 1. Hapus gambar frame sebelumnya
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // 2. Geser posisi titik sesuai kecepatannya
        p.x += p.vx;
        p.y += p.vy;

        // 3. Kalau menyentuh tepi, balik arah (memantul)
        if (p.x < 0 || p.x > width)  p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // 4. Gambar titiknya (lingkaran kecil) dengan warna miliknya sendiri (biru atau pink)
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + p.color + ', 0.75)';
        ctx.fill();

        // 5. Hubungkan dengan titik lain yang berdekatan.
        //    j = i + 1 supaya setiap pasangan hanya digaris satu kali.
        for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const distance = Math.hypot(p.x - q.x, p.y - q.y);   // jarak lurus antar dua titik

            if (distance < LINK_DISTANCE) {
                // Makin dekat = garis makin jelas (opacity makin besar), tapi dibuat tipis
                const opacity = (1 - distance / LINK_DISTANCE) * 0.3;

                // Gradasi garis: warna titik p di satu ujung, warna titik q di ujung lainnya.
                // Biru ke pink akan terlihat sebagai garis yang berubah warna.
                const gradient = ctx.createLinearGradient(p.x, p.y, q.x, q.y);
                gradient.addColorStop(0, 'rgba(' + p.color + ', ' + opacity + ')');
                gradient.addColorStop(1, 'rgba(' + q.color + ', ' + opacity + ')');

                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(q.x, q.y);
                ctx.strokeStyle = gradient;
                ctx.lineWidth = 1;
                ctx.stroke();
            }
        }
    }

    // 6. Terakhir, gambar kursor bercahaya (supaya berada di atas titik-titik lain)
    drawGlowCursor();

    // 7. Minta browser memanggil fungsi ini lagi untuk frame berikutnya
    requestAnimationFrame(animateParticles);
}

// Catat posisi kursor di dalam section About.
// getBoundingClientRect() dipakai karena posisi section berubah saat halaman di-scroll.
aboutSection.addEventListener('mousemove', (event) => {
    const rect = aboutSection.getBoundingClientRect();
    mouse.x = event.clientX - rect.left;
    mouse.y = event.clientY - rect.top;
});

// Saat kursor keluar dari section, glow memudar lalu hilang
aboutSection.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
    glow.ready = false;   // saat masuk lagi, glow langsung muncul di posisi kursor
});

// Ukuran canvas harus diperbarui kalau jendela browser diubah ukurannya
window.addEventListener('resize', resizeCanvas);

// Mulai animasi
resizeCanvas();
animateParticles();
