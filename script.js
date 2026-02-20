/***********************
 * GLOBAL DATA
 ***********************/
let products = [];
let savedEntries = JSON.parse(localStorage.getItem("entries")) || [];
let filteredEntries = [];
// THEME & VIEW SETTINGS
document.body.classList.toggle("dark", localStorage.getItem("theme") === "dark");
document.body.classList.toggle("compact", localStorage.getItem("view") === "compact");

/***********************
 * INITIAL LOAD
 ***********************/
addRow();

/***********************
 * PRODUCT COUNTER
 ***********************/
function addRow() {
    products.push({ name: "", qty: 0 });
    render();
}

function increase(i) {
    products[i].qty++;
    render();
}

function decrease(i) {
    if (products[i].qty > 0) products[i].qty--;
    render();
}

function deleteRow(i) {
    if (!confirm("Delete this product?")) return;
    products.splice(i, 1);
    if (products.length === 0) addRow();
    render();
}

/***********************
 * RENDER PRODUCTS
 ***********************/
function render() {
    const list = document.getElementById("productList");
    list.innerHTML = "";

    products.forEach((p, i) => {
        list.innerHTML += `
        <div class="product-card">
            <div class="row"><b>Sr No:</b> ${i + 1}</div>

            <div class="row product-name">
                <input type="text" placeholder="Product Name"
                    value="${p.name}"
                    oninput="products[${i}].name=this.value">
            </div>

            <div class="row quantity">Qty: ${p.qty}</div>

            <div class="row actions">
                <button onclick="increase(${i})">＋</button>
                <button onclick="decrease(${i})">−</button>
            </div>

            <div class="row delete">
                <button onclick="deleteRow(${i})">Delete Product</button>
            </div>
        </div>`;
    });
}

/***********************
 * SAVE ENTRY
 ***********************/
function saveEntry() {
    const name = prompt("Enter file name:");
    if (!name) return;

    const now = new Date();
    const entry = {
        fileName: `${name}_${now.toISOString().slice(0,16).replace("T","_")}`,
        createdAt: now.toLocaleString(),
        timestamp: now.getTime(),
        favorite: false,
        products: JSON.parse(JSON.stringify(products))
    };

    savedEntries.push(entry);
    localStorage.setItem("entries", JSON.stringify(savedEntries));
    alert("Entry saved");
}

/***********************
 * VIEW / SEARCH
 ***********************/
function viewFiles() {
    document.getElementById("savedFilesModal").classList.remove("hidden");
    document.getElementById("searchInput").value = "";
    filteredEntries = [...savedEntries];
    renderSavedEntries(filteredEntries);
}

function closeSavedFiles() {
    document.getElementById("savedFilesModal").classList.add("hidden");
}

function searchEntries() {
    const q = document.getElementById("searchInput").value.toLowerCase();
    filteredEntries = savedEntries.filter(e =>
        e.fileName.toLowerCase().includes(q) ||
        e.createdAt.toLowerCase().includes(q)
    );
    renderSavedEntries(filteredEntries);
}

/***********************
 * SORTING
 ***********************/
function sortByDate() {
    filteredEntries.sort((a, b) => b.timestamp - a.timestamp);
    renderSavedEntries(filteredEntries);
}

function sortByName() {
    filteredEntries.sort((a, b) =>
        a.fileName.localeCompare(b.fileName)
    );
    renderSavedEntries(filteredEntries);
}

/***********************
 * FAVORITE
 ***********************/
function toggleFavorite(index) {
    savedEntries[index].favorite = !savedEntries[index].favorite;
    localStorage.setItem("entries", JSON.stringify(savedEntries));
    viewFiles();
}

/***********************
 * RENDER SAVED ENTRIES
 ***********************/
function renderSavedEntries(list) {
    const content = document.getElementById("savedFilesContent");
    content.innerHTML = "";

    if (list.length === 0) {
        content.innerHTML = "No entries found";
        return;
    }

    list.forEach(entry => {
        const index = savedEntries.indexOf(entry);
        content.innerHTML += `
        <div class="modal-content">
            <b class="${entry.favorite ? 'favorite' : ''}">
                ${entry.favorite ? '★ ' : ''}${entry.fileName}
            </b><br>
            <small>${entry.createdAt}</small>

            <div class="saved-actions">
                <button onclick="toggleFavorite(${index})">
                    ${entry.favorite ? 'Unpin' : 'Pin'}
                </button>
                <button onclick="savePDF(${index})">Save PDF</button>
                <button onclick="sharePDF(${index})">Share</button>
                <button onclick="renameEntry(${index})">Rename</button>
                <button onclick="deleteEntry(${index})">Delete</button>
            </div>
        </div>`;
    });
}

/***********************
 * RENAME / DELETE
 ***********************/
function renameEntry(index) {
    const name = prompt("New name:");
    if (!name) return;
    savedEntries[index].fileName = name;
    localStorage.setItem("entries", JSON.stringify(savedEntries));
    viewFiles();
}

function deleteEntry(index) {
    if (!confirm("Delete this saved entry?")) return;
    savedEntries.splice(index, 1);
    localStorage.setItem("entries", JSON.stringify(savedEntries));
    viewFiles();
}

/***********************
 * PDF & SHARE
 ***********************/
function generatePDF(entry) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    let y = 10;
    doc.text("Product Counter", 10, y);
    y += 10;

    entry.products.forEach((p, i) => {
        doc.text(`${i + 1}. ${p.name || "N/A"} - Qty: ${p.qty}`, 10, y);
        y += 8;
    });
    return doc;
}

function savePDF(index) {
    const doc = generatePDF(savedEntries[index]);
    doc.save(`${savedEntries[index].fileName}.pdf`);
}

function sharePDF(index) {
    const doc = generatePDF(savedEntries[index]);
    const blob = doc.output("blob");
    const file = new File([blob], `${savedEntries[index].fileName}.pdf`, {
        type: "application/pdf"
    });

    if (navigator.share) {
        navigator.share({ files: [file], title: "Product Counter" });
    } else {
        alert("Sharing not supported");
    }
}

function toggleTheme() {
    document.body.classList.toggle("dark");
    localStorage.setItem(
        "theme",
        document.body.classList.contains("dark") ? "dark" : "light"
    );
}

function toggleView() {
    document.body.classList.toggle("compact");
    localStorage.setItem(
        "view",
        document.body.classList.contains("compact") ? "compact" : "large"
    );
}