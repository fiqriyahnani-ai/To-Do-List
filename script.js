
// Mengambil elemen HTML
const formTugas = document.getElementById("formTugas");
const namaTugas = document.getElementById("namaTugas");
const deadline = document.getElementById("deadline");
const prioritas = document.getElementById("prioritas");

const daftarTugas = document.getElementById("daftarTugas");
const cariTugas = document.getElementById("cariTugas");

const totalTugas = document.getElementById("totalTugas");
const belumSelesai = document.getElementById("belumSelesai");
const selesai = document.getElementById("selesai");

// Mengambil data dari Local Storage
let tugas = JSON.parse(localStorage.getItem("dailyplan")) || [];

let filterAktif = "Semua";
let kataPencarian = "";

// Menyimpan data
function simpanData() {
    localStorage.setItem("dailyplan", JSON.stringify(tugas));
}

// Menampilkan tugas
function tampilkanTugas() {
    daftarTugas.innerHTML = "";

    let jumlahBelum = tugas.filter(item => !item.selesai).length;
    let jumlahSelesai = tugas.filter(item => item.selesai).length;

    totalTugas.textContent = tugas.length;
    belumSelesai.textContent = jumlahBelum;
    selesai.textContent = jumlahSelesai;

    let dataTampil = tugas.filter(item => {
        let cocokFilter =
            filterAktif === "Semua" ||
            (filterAktif === "Selesai" && item.selesai) ||
            (filterAktif === "Belum" && !item.selesai);

        let cocokCari = item.nama.toLowerCase()
            .includes(kataPencarian.toLowerCase());

        return cocokFilter && cocokCari;
    });

    if (dataTampil.length === 0) {
        daftarTugas.innerHTML =
            '<p class="empty">Tidak ada tugas yang ditemukan.</p>';
        return;
    }

    dataTampil.forEach(item => {
        const index = tugas.indexOf(item);

        const div = document.createElement("div");
        div.className = "task-item";

        if (item.selesai) {
            div.classList.add("completed");
        }

        const info = document.createElement("div");
        info.className = "task-info";

        const judul = document.createElement("h3");
        judul.textContent = item.nama;

        const tanggal = document.createElement("p");
        tanggal.textContent = "Deadline: " + item.deadline;

        const label = document.createElement("span");
        label.className = "priority " + item.prioritas;
        label.textContent = "Prioritas " + item.prioritas;

        info.appendChild(judul);
        info.appendChild(tanggal);
        info.appendChild(label);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const tombolSelesai = document.createElement("button");
        tombolSelesai.className = "complete-btn";
        tombolSelesai.textContent = item.selesai
            ? "Batalkan"
            : "Selesai";

        tombolSelesai.addEventListener("click", () => {
            tugas[index].selesai = !tugas[index].selesai;
            simpanData();
            tampilkanTugas();
        });

        const tombolEdit = document.createElement("button");
        tombolEdit.className = "edit-btn";
        tombolEdit.textContent = "Edit";

        tombolEdit.addEventListener("click", () => {
            editTugas(index);
        });

        const tombolHapus = document.createElement("button");
        tombolHapus.className = "delete-btn";
        tombolHapus.textContent = "Hapus";

        tombolHapus.addEventListener("click", () => {
            hapusTugas(index);
        });

        actions.appendChild(tombolSelesai);
        actions.appendChild(tombolEdit);
        actions.appendChild(tombolHapus);

        div.appendChild(info);
        div.appendChild(actions);

        daftarTugas.appendChild(div);
    });
}

// Menambahkan tugas
formTugas.addEventListener("submit", function(event) {
    event.preventDefault();

    const nama = namaTugas.value.trim();

    if (!nama || !deadline.value) {
        alert("Lengkapi semua data tugas!");
        return;
    }

    const dataBaru = {
        nama: nama,
        deadline: deadline.value,
        prioritas: prioritas.value,
        selesai: false
    };

    tugas.push(dataBaru);

    simpanData();
    tampilkanTugas();

    formTugas.reset();

    alert("Tugas berhasil ditambahkan!");
});

// Mengedit tugas
function editTugas(index) {
    const namaBaru = prompt(
        "Masukkan nama tugas baru:",
        tugas[index].nama
    );

    if (namaBaru === null) return;

    if (namaBaru.trim() === "") {
        alert("Nama tugas tidak boleh kosong!");
        return;
    }

    const deadlineBaru = prompt(
        "Masukkan deadline baru (YYYY-MM-DD):",
        tugas[index].deadline
    );

    if (deadlineBaru === null) return;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(deadlineBaru) ||
        Number.isNaN(Date.parse(deadlineBaru))) {
        alert("Format tanggal harus YYYY-MM-DD!");
        return;
    }

    tugas[index].nama = namaBaru.trim();
    tugas[index].deadline = deadlineBaru;

    simpanData();
    tampilkanTugas();
}

// Menghapus tugas
function hapusTugas(index) {
    const konfirmasi = confirm(
        "Apakah kamu yakin ingin menghapus tugas ini?"
    );

    if (konfirmasi) {
        tugas.splice(index, 1);

        simpanData();
        tampilkanTugas();
    }
}

// Pencarian tugas
cariTugas.addEventListener("input", function() {
    kataPencarian = this.value;
    tampilkanTugas();
});

// Filter tugas
document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", function() {
        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");
        filterAktif = this.dataset.filter;

        tampilkanTugas();
    });
});

// Menampilkan data pertama kali
tampilkanTugas();
