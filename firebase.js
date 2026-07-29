// ===============================
// Firebase SDK Imports
// ===============================

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";

import {
    getAuth,
    GoogleAuthProvider,
    signInWithPopup,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    getFirestore,
    collection,
    getDocs,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// ===============================
// Firebase Config
// ===============================

const firebaseConfig = {
    apiKey: "AIzaSyCE8f1IaKxSGdXBrC1DM-tX55_P-LbxF38",
    authDomain: "tsv-esports.firebaseapp.com",
    projectId: "tsv-esports",
    storageBucket: "tsv-esports.firebasestorage.app",
    messagingSenderId: "667091124708",
    appId: "1:667091124708:web:a15769b2a16371a14187f1"
};


// ===============================
// Initialize Firebase
// ===============================

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const db = getFirestore(app);

const provider = new GoogleAuthProvider();


// ===============================
// Global Variables
// ===============================

let players = [];

const loginBtn = document.getElementById("googleLogin");

const playersContainer = document.getElementById("playersContainer");

const searchInput = document.getElementById("searchBox");

const userPhoto = document.getElementById("userPhoto");

const userName = document.getElementById("userName");

const userEmail = document.getElementById("userEmail");

// ===============================
// Google Login
// ===============================

if (loginBtn) {

    loginBtn.addEventListener("click", async () => {

        const loading = document.getElementById("loading");

        if (loading) {
            loading.style.display = "block";
        }

        try {

            await signInWithPopup(auth, provider);

            window.location.href = "players.html";

        } catch (error) {

            alert("Login Failed!\n\n" + error.message);

            if (loading) {
                loading.style.display = "none";
            }
        }

    });

}



// ===============================
// Authentication Check
// ===============================

onAuthStateChanged(auth, async (user) => {

    const currentPage = window.location.pathname;

    // User NOT Logged In
    if (!user) {

        if (currentPage.includes("players.html")) {

            window.location.href = "login.html";

        }

        return;

    }

    // User Logged In
    if (currentPage.includes("login.html")) {

        window.location.href = "players.html";

        return;

    }

    // Show User Information
    if (userPhoto) {

        userPhoto.src = user.photoURL;

    }

    if (userName) {

        userName.textContent = user.displayName;

    }

    if (userEmail) {

        userEmail.textContent = user.email;

    }

    // Firestore Players Load
    loadPlayers();

});



// ===============================
// Logout
// ===============================

window.logoutTSV = async function () {

    try {

        await signOut(auth);

        window.location.href = "login.html";

    } catch (error) {

        alert(error.message);

    }

};

// ===============================
// Load Players From Firestore
// ===============================

async function loadPlayers() {

    if (!playersContainer) return;

    playersContainer.innerHTML = `
        <h2 style="text-align:center;color:white;">
            Loading Players...
        </h2>
    `;

    try {

        const q = query(
            collection(db, "players"),
            orderBy("name")
        );

        const snapshot = await getDocs(q);

        players.length = 0;

        snapshot.forEach((doc) => {

            players.push(doc.data());

        });

        displayPlayers(players);

    } catch (error) {

        console.error(error);

        playersContainer.innerHTML = `
            <h2 style="text-align:center;color:red;">
                Failed to Load Players
            </h2>
        `;

    }

}



// ===============================
// Display Players
// ===============================

function displayPlayers(list) {

    if (!playersContainer) return;

    playersContainer.innerHTML = "";

    list.forEach(player => {

        const card = document.createElement("div");

        card.className = "player-card";

        card.innerHTML = `

            <img src="${player.image}" alt="${player.name}">

            <h2>
                ${player.name}
                ${player.leader ? "👑" : ""}
            </h2>

            <p><strong>Role:</strong> ${player.role}</p>

            <p><strong>UID:</strong> ${player.uid}</p>

            <p><strong>Tier:</strong> ${player.tier}</p>

            <p><strong>Device:</strong> ${player.device}</p>

            <p><strong>Experience:</strong> ${player.experience}</p>

        `;

        playersContainer.appendChild(card);

    });

}



// ===============================
// Search Players
// ===============================

if (searchInput) {

    searchInput.addEventListener("input", () => {

        const value = searchInput.value.toLowerCase();

        const filtered = players.filter(player =>

            player.name.toLowerCase().includes(value) ||
            player.role.toLowerCase().includes(value) ||
            player.tier.toLowerCase().includes(value)

        );

        displayPlayers(filtered);

    });

}