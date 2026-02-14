/* =========================
    Firebase Setup
========================= */
const firebaseConfig = {
  apiKey: "AIzaSyC2N5onIk-HT1CHaqGNrLq5PNz8gkG4JYk",
  authDomain: "wedding-blessings-1babc.firebaseapp.com",
  projectId: "wedding-blessings-1babc",
  storageBucket: "wedding-blessings-1babc.firebasestorage.app",
  messagingSenderId: "311981612369",
  appId: "1:311981612369:web:3b3801c3a99ce4c3cec770"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();




/* =========================
   ADMIN CONFIG
========================= */
const ADMIN_PASSWORD = "secret"; // change later

let isUnlocked = false;              // controls reading messages
let isAdminAuthenticated = false;   // password verified
let isDeleteMode = false;           // delete enabled or not

let activeMessageId = null;

/* =========================
   ELEMENTS
========================= */
const adminBtn = document.getElementById("admin-btn");
const blessingBtn = document.querySelector(".blessing-btn");
const modal = document.getElementById("form-modal");
const closeBtn = document.querySelector(".close-btn");
const submitBtn = document.getElementById("submitBlessing");
const wall = document.querySelector(".wall");

const messageModal = document.getElementById("message-modal");
const messageText = document.getElementById("messageText");
const messageAuthor = document.getElementById("messageAuthor");
const closeMessageBtn = document.getElementById("closeMessage");
const deleteBtn = document.getElementById("deleteBtn");

/* =========================
   FORM OPEN / CLOSE
========================= */
blessingBtn.addEventListener("click", () => {
  modal.classList.remove("hidden");
});

closeBtn.addEventListener("click", () => {
  modal.classList.add("hidden");
});

/* =========================
   SUBMIT BLESSING
========================= */
submitBtn.addEventListener("click", () => {
  const name = document.getElementById("nameInput").value.trim();
  const message = document.getElementById("messageInput").value.trim();

  if (!name || !message) {
    alert("Please fill both fields");
    return;
  }

  db.collection("blessings").add({
    name: name,
    message: message,
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  });


  document.getElementById("nameInput").value = "";
  document.getElementById("messageInput").value = "";
  modal.classList.add("hidden");

  alert("Thank you for your blessing 💖");
});

/* =========================
   CREATE ENVELOPE
========================= */
function createEnvelope(blessing) {
  const env = document.createElement("div");
  env.className = "envelope locked";
  env.dataset.id = blessing.id;

  env.addEventListener("click", () => {
  if (!isUnlocked) {
    alert("These blessings are sealed with love 💌");
    return;
  }

  // add open animation
  env.classList.add("open");

  // small delay before showing message
  setTimeout(() => {
    activeMessageId = blessing.id;
    messageText.textContent = `"${blessing.message}"`;
    messageAuthor.textContent = `— ${blessing.name}`;

    if (isDeleteMode) {
      deleteBtn.classList.remove("hidden");
    } else {
      deleteBtn.classList.add("hidden");
    }

    messageModal.classList.remove("hidden");
  }, 300);
});

  wall.appendChild(env);
}
function disableDeleteMode() {
  isDeleteMode = false;
  deleteBtn.classList.add("hidden");
  alert("Delete mode disabled");
}


/* =========================
   MESSAGE MODAL CLOSE
========================= */
closeMessageBtn.addEventListener("click", () => {
  messageModal.classList.add("hidden");
  activeMessageId = null;

  // close all envelopes visually
  document.querySelectorAll(".envelope").forEach(env =>
    env.classList.remove("open")
  );
});


/* =========================
   DELETE (ADMIN + DELETE MODE ONLY)
========================= */
deleteBtn.addEventListener("click", () => {
  if (!isDeleteMode || activeMessageId === null) return;

  const confirmDelete = confirm("Delete this blessing?");
  if (!confirmDelete) return;

  db.collection("blessings").doc(activeMessageId).delete();

  messageModal.classList.add("hidden");
  activeMessageId = null;
});

/* =========================
   LOAD EXISTING BLESSINGS
========================= */
db.collection("blessings")
  .orderBy("createdAt")
  .onSnapshot(snapshot => {
    wall.innerHTML = "";
    snapshot.forEach(doc => {
      createEnvelope({
        id: doc.id,
        name: doc.data().name,
        message: doc.data().message
      });
    });
  });


/* =========================
   ADMIN ACCESS
========================= */
adminBtn.addEventListener("click", () => {
  const pass = prompt("Enter admin password:");

  if (pass === ADMIN_PASSWORD) {
    isAdminAuthenticated = true;
    showAdminOptions();
  } else if (pass !== null) {
    alert("Incorrect password");
  }
});

/* =========================
   ADMIN OPTIONS
========================= */
function showAdminOptions() {
  const choice = prompt(
    "Admin Options:\n" +
    "1 - Unlock wishes\n" +
    "2 - Lock wishes\n" +
    "3 - Enable delete mode\n" +
    "4 - Disable delete mode\n\n" +
    "Enter 1 / 2 / 3 / 4"
  );

  if (choice === "1") unlockWishes();
  if (choice === "2") lockWishes();
  if (choice === "3") enableDeleteMode();
  if (choice === "4") disableDeleteMode();
}

/* =========================
   LOCK / UNLOCK
========================= */
function unlockWishes() {
  isUnlocked = true;
  document.querySelectorAll(".envelope").forEach(env =>
    env.classList.remove("locked")
  );
  alert("Wishes unlocked 💖");
}

function lockWishes() {
  isUnlocked = false;
  isDeleteMode = false; // safety: disable delete when locking
  document.querySelectorAll(".envelope").forEach(env =>
    env.classList.add("locked")
  );
  alert("Wishes locked 🔒");
}

/* =========================
   DELETE MODE CONTROLS
========================= */
function enableDeleteMode() {
  if (!isAdminAuthenticated) return;
  isDeleteMode = true;
  alert("Delete mode enabled 🗑️");
}

function disableDeleteMode() {
  isDeleteMode = false;
  alert("Delete mode disabled");
}
