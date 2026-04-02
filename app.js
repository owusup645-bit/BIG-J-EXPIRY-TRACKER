import { db } from "./firebase.js";
import {
  addDoc,
  collection,
  getDocs,
  deleteDoc,
  doc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

function sendExpiryEmail(message) {
  emailjs.send("service_019it5r", "template_t2pg4f", {
    message: message
  }).then(() => {
    console.log("Email sent");
  }).catch(err => {
    console.error(err);
  });
}
let editId = null;
const list = document.getElementById("list");

// SAVE OR UPDATE
window.saveProduct = async function () {
  const name = document.getElementById("name").value;
  const expiry = document.getElementById("expiry").value;

  if (!name || !expiry) {
    alert("Fill all fields");
    return;
  }

  try {
    if (editId) {
      await updateDoc(doc(db, "products", editId), { name, expiry });
      editId = null;
    } else {
      await addDoc(collection(db, "products"), { name, expiry });
    }

    alert("Saved successfully!");
    loadProducts();

  } catch (error) {
    console.error("ERROR:", error);
    alert("Error: " + error.message);
  }
};

// LOAD PRODUCTS
async function loadProducts() {
  list.innerHTML = "";
let expiryMessage ="";
  const snapshot = await getDocs(collection(db, "products"));
  const today = new Date();

snapshot.forEach(docSnap => {
  const data = docSnap.data();
  const expiryDate = new Date(data.expiry);
  const diffMonths = (expiryDate - today) / (1000 * 60 * 60 * 24 * 30);

  if (diffMonths <= 5) {
    expiryMessage += `${data.name} expires on ${data.expiry}\n`;
  }
  if (expiryMessage && !localStorage.getItem("emailSentToday")) {
    sendExpiryEmail(expiryMessage);
    localStorage.setItem("emailSentToday", new Date().toDateString());
  }

  const id = docSnap.id;
    const diffDays = (expiryDate - today) / (1000 * 60 * 60 * 24);

    let color = "green";
    if (diffDays <= 150) color = "orange";
    if (diffDays <= 60) color = "red";

    const li = document.createElement("li");
    li.style.borderLeft = `5px solid ${color}`;

    li.innerHTML = `
      ${data.name} - ${data.expiry}
      <button onclick="editProduct('${id}', '${data.name}', '${data.expiry}')">Edit</button>
      <button onclick="deleteProduct('${id}')">Delete</button>
    `;

    list.appendChild(li);
  });
}

// EDIT
window.editProduct = function (id, name, expiry) {
  document.getElementById("name").value = name;
  document.getElementById("expiry").value = expiry;
  editId = id;
};

// DELETE
window.deleteProduct = async function (id) {
  await deleteDoc(doc(db, "products", id));
  loadProducts();
};

loadProducts();