
// ===================================
// TASKFLOW - JAVASCRIPT
// ===================================

// MENGAMBIL ELEMEN HTML
const taskForm = document.getElementById("taskForm");
const taskName = document.getElementById("taskName");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");
const taskId = document.getElementById("taskId");

const taskList = document.getElementById("taskList");
const taskModal = document.getElementById("taskModal");

const openModal = document.getElementById("openModal");
const closeModal = document.getElementById("closeModal");
const cancelModal = document.getElementById("cancelModal");

const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");
const highTasks = document.getElementById("highTasks");

const heading = document.getElementById("taskHeading");
const sidebarNav = document.getElementById("mainNav");

// DATA TUGAS DARI LOCAL STORAGE
let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("taskflow")) || [];
    if (!Array.isArray(tasks)) tasks = [];
} catch (error) {
    tasks = [];
}

let activeFilter = "semua";

// MENYIMPAN DATA
function saveTasks() {
    localStorage.setItem("taskflow", JSON.stringify(tasks));
}

// FORMAT TANGGAL LOKAL
function getTodayString() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// MEMBUKA MODAL
function showModal() {
    taskForm.reset();
    taskId.value = "";

    document.getElementById("modalTitle").textContent = "Tambah Tugas Baru";
    document.getElementById("saveButton").textContent = "Simpan Tugas";

    taskModal.classList.add("show");
    taskName.focus();
}

// MENUTUP MODAL
function hideModal() {
    taskModal.classList.remove("show");
    taskForm.reset();
    taskId.value = "";
}

openModal.addEventListener("click", showModal);
closeModal.addEventListener("click", hideModal);
cancelModal.addEventListener("click", hideModal);

// KLIK DI LUAR MODAL
taskModal.addEventListener("click", function(event) {
    if (event.target === taskModal) {
        hideModal();
    }
});

// TOMBOL ESC
document.addEventListener("keydown", function(event) {
    if (event.key === "Escape" && taskModal.classList.contains("show")) {
        hideModal();
    }
});

// TAMBAH DAN EDIT TUGAS
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = taskName.value.trim();
    const description = taskDescription.value.trim();
    const priority = taskPriority.value;
    const date = taskDate.value;

    if (!name || !date) {
        alert("Nama tugas dan tanggal tenggat harus diisi!");
        return;
    }

    if (taskId.value !== "") {
        const index = Number(taskId.value);

        if (!tasks[index]) return;

        tasks[index] = {
            ...tasks[index],
            name,
            description,
            priority,
            date
        };

        alert("Tugas berhasil diperbarui!");
    } else {
        tasks.push({
            id: Date.now(),
            name,
            description,
            priority,
            date,
            completed: false
        });

        alert("Tugas berhasil ditambahkan!");
    }

    saveTasks();
    renderTasks();
    hideModal();
});

// MEMBUAT TEKS AMAN
function escapeHTML(text) {
    return String(text ?? "").replace(/[&<>"']/g, function(character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[character];
    });
}

// MEMPERBARUI STATISTIK
function updateStatistics() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    const high = tasks.filter(task =>
        task.priority === "tinggi" && !task.completed
    ).length;

    totalTasks.textContent = total;
    pendingTasks.textContent = pending;
    completedTasks.textContent = completed;
    highTasks.textContent = high;

    const percent = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("progressPercent").textContent = percent + "%";
    document.getElementById("progressFill").style.width = percent + "%";

    document.getElementById("progressText").textContent =
        `${completed} dari ${total} tugas selesai`;
}

// MENAMPILKAN TUGAS
function renderTasks() {
    updateStatistics();

    const keyword = searchInput.value.toLowerCase().trim();
    const selectedPriority = priorityFilter.value;
    const todayString = getTodayString();

    const filteredTasks = tasks.filter(task => {
        const matchSearch =
            String(task.name || "").toLowerCase().includes(keyword);

        const matchPriority =
            selectedPriority === "semua" ||
            task.priority === selectedPriority;

        let matchFilter = true;

        if (activeFilter === "hari-ini") {
            matchFilter = task.date === todayString && !task.completed;
        } else if (activeFilter === "akan-datang") {
            matchFilter = task.date > todayString && !task.completed;
        } else if (activeFilter === "selesai") {
            matchFilter = task.completed;
        }

        return matchSearch && matchPriority && matchFilter;
    });

    taskList.innerHTML = "";

    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty">
                Belum ada tugas yang ditemukan.
            </div>
        `;
        return;
    }

    filteredTasks.forEach(task => {
        const index = tasks.indexOf(task);

        const card = document.createElement("div");
        card.className = "task-item";

        if (task.completed) {
            card.classList.add("completed");
        }

        card.innerHTML = `
            <div class="task-info">
                <h3>${escapeHTML(task.name)}</h3>
                <p>${escapeHTML(task.description || "Tidak ada keterangan")}</p>
                <p>Tenggat: ${escapeHTML(task.date)}</p>
                <span class="priority ${escapeHTML(task.priority)}">
                    Prioritas ${escapeHTML(task.priority)}
                </span>
            </div>

            <div class="task-actions">
                <button type="button" data-action="complete">
                    ${task.completed ? "Batalkan" : "Selesai"}
                </button>
                <button type="button" data-action="edit">Edit</button>
                <button type="button" data-action="delete">Hapus</button>
            </div>
        `;

        // TANDAI SELESAI
        card.querySelector('[data-action="complete"]').addEventListener("click", function() {
            tasks[index].completed = !tasks[index].completed;
            saveTasks();
            renderTasks();
        });

        // EDIT
        card.querySelector('[data-action="edit"]').addEventListener("click", function() {
            editTask(index);
        });

        // HAPUS
        card.querySelector('[data-action="delete"]').addEventListener("click", function() {
            deleteTask(index);
        });

        taskList.appendChild(card);
    });
}

// EDIT TUGAS
function editTask(index) {
    const task = tasks[index];

    if (!task) return;

    taskId.value = index;
    taskName.value = task.name;
    taskDescription.value = task.description || "";
    taskPriority.value = task.priority;
    taskDate.value = task.date;

    document.getElementById("modalTitle").textContent = "Edit Tugas";
    document.getElementById("saveButton").textContent = "Simpan Perubahan";

    taskModal.classList.add("show");
}

// HAPUS TUGAS
function deleteTask(index) {
    if (confirm("Apakah kamu yakin ingin menghapus tugas ini?")) {
        tasks.splice(index, 1);
        saveTasks();
        renderTasks();
    }
}

// FILTER MENU SIDEBAR
sidebarNav.addEventListener("click", function(event) {
    const menu = event.target.closest("a.menu");

    if (!menu || !sidebarNav.contains(menu)) return;

    event.preventDefault();

    // GANTI MENU AKTIF
    sidebarNav.querySelectorAll(".menu").forEach(item => {
        item.classList.remove("active");
    });

    menu.classList.add("active");

    // AMBIL FILTER
    activeFilter = menu.dataset.filter;

    // GANTI JUDUL
    const judulMenu = {
        "semua": "Daftar Semua Tugas",
        "hari-ini": "Tugas Hari Ini",
        "akan-datang": "Tugas Akan Datang",
        "selesai": "Tugas Selesai"
    };

    heading.textContent = judulMenu[activeFilter];

    // TAMPILKAN TUGAS
    renderTasks();
});

// PENCARIAN
searchInput.addEventListener("input", renderTasks);

// FILTER PRIORITAS
priorityFilter.addEventListener("change", renderTasks);

// MENAMPILKAN TANGGAL
const currentDate = document.getElementById("currentDate");

currentDate.textContent = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});

// MENAMPILKAN DATA SAAT WEBSITE DIBUKA
renderTasks();
