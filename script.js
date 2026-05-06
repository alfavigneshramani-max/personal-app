const firebaseConfig = {
    apiKey: "AIzaSyD7p07FvUGrU3qjey1eJsWNAL5lzjuwiBk",
    authDomain: "personal-app-12c2c.firebaseapp.com",
    projectId: "personal-app-12c2c",
    storageBucket: "personal-app-12c2c.firebasestorage.app",
    messagingSenderId: "37536681585",
    appId: "1:37536681585:web:6f02bf8093b3039a2755d0",
    measurementId: "G-BL52PGZ8SF"
};

let db;
try {
    firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
} catch (error) {
    console.warn('Firebase initialization failed:', error);
}

const LOCAL_STORAGE_KEY = 'saiMenswearClients';

function saveClientLocally(client) {
    const clients = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY)) || [];
    clients.push(client);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(clients));
}

function loadLocalClients(searchTerm = '') {
    const clients = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY)) || [];
    return clients.filter(client => client.name.toLowerCase().includes(searchTerm.toLowerCase()));
}

async function saveClientToFirestore(client) {
    const doc = await db.collection('clients').add(client);
    return doc.id;
}

async function fetchClientsFromFirestore() {
    const snapshot = await db.collection('clients').orderBy('name').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

document.addEventListener('DOMContentLoaded', () => {
    const loginContainer = document.getElementById('loginContainer');
    const appContainer = document.getElementById('appContainer');
    const loginForm = document.getElementById('loginForm');
    const logoutBtn = document.getElementById('logoutBtn');
    const clientForm = document.getElementById('clientForm');
    const searchInput = document.getElementById('searchInput');
    const loginError = document.getElementById('loginError');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const addShirtFieldBtn = document.getElementById('addShirtField');
    const addPantFieldBtn = document.getElementById('addPantField');
    const shirtFields = document.getElementById('shirtFields');
    const pantFields = document.getElementById('pantFields');
    const clientDetails = document.getElementById('clientDetails');

    if (localStorage.getItem('loggedIn') === 'true') {
        showApp();
    } else {
        showLogin();
    }

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim();
        if (email === 'admin@gmail.com' && password === '1213') {
            localStorage.setItem('loggedIn', 'true');
            showApp();
        } else {
            loginError.textContent = 'Invalid email or password.';
        }
    });

    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('loggedIn');
        showLogin();
    });

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(tabId).classList.add('active');
            if (tabId === 'dashboard') {
                updateDashboard();
            }
            if (tabId === 'clients') {
                loadClients(searchInput.value);
            }
        });
    });

    clientForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const shirtCustom = {};
        const pantCustom = {};

        document.querySelectorAll('#shirtFields .custom-field').forEach(field => {
            const label = field.querySelector('.custom-label').value.trim();
            const value = field.querySelector('.custom-value').value.trim();
            if (label) {
                shirtCustom[label] = value;
            }
        });

        document.querySelectorAll('#pantFields .custom-field').forEach(field => {
            const label = field.querySelector('.custom-label').value.trim();
            const value = field.querySelector('.custom-value').value.trim();
            if (label) {
                pantCustom[label] = value;
            }
        });

        const client = {
            id: Date.now().toString(),
            name: document.getElementById('clientName').value.trim(),
            phone: document.getElementById('phone').value.trim(),
            shirtChest: document.getElementById('shirtChest').value.trim(),
            shirtWaist: document.getElementById('shirtWaist').value.trim(),
            shirtLength: document.getElementById('shirtLength').value.trim(),
            shirtShoulder: document.getElementById('shirtShoulder').value.trim(),
            shirtSleeve: document.getElementById('shirtSleeve').value.trim(),
            shirtCustom,
            pantWaist: document.getElementById('pantWaist').value.trim(),
            pantLength: document.getElementById('pantLength').value.trim(),
            pantInseam: document.getElementById('pantInseam').value.trim(),
            pantCustom,
            notes: document.getElementById('notes').value.trim(),
            createdAt: new Date().toISOString()
        };

        try {
            if (db) {
                await saveClientToFirestore(client);
            } else {
                throw new Error('Firestore not available');
            }
        } catch (error) {
            console.warn('Firebase save failed, saving locally instead:', error);
            saveClientLocally(client);
        }

        clientForm.reset();
        document.querySelectorAll('#shirtFields .custom-field').forEach(field => field.remove());
        document.querySelectorAll('#pantFields .custom-field').forEach(field => field.remove());

        updateDashboard();
        const activeTab = document.querySelector('.tab-btn.active').getAttribute('data-tab');
        if (activeTab === 'clients') {
            loadClients(searchInput.value);
        }
    });

    searchInput.addEventListener('input', () => {
        loadClients(searchInput.value);
    });

    document.addEventListener('click', (event) => {
        const deleteBtn = event.target.closest('.delete-client-btn');
        if (deleteBtn) {
            const clientId = deleteBtn.getAttribute('data-id');
            deleteClient(clientId);
            return;
        }

        const removeBtn = event.target.closest('.remove-field');
        if (removeBtn) {
            const card = removeBtn.closest('.custom-field');
            if (card) card.remove();
        }
    });

    addShirtFieldBtn.addEventListener('click', () => addCustomField('shirt'));
    addPantFieldBtn.addEventListener('click', () => addCustomField('pant'));

    function showLogin() {
        loginContainer.classList.remove('hidden');
        appContainer.classList.add('hidden');
    }

    function showApp() {
        loginContainer.classList.add('hidden');
        appContainer.classList.remove('hidden');
        updateDashboard();
    }

    function addCustomField(section) {
        const customDiv = document.createElement('div');
        customDiv.className = 'custom-field';
        customDiv.innerHTML = `
            <input type="text" placeholder="Custom field name" class="custom-label">
            <input type="text" placeholder="Value" class="custom-value">
            <button type="button" class="remove-field"><i class="fas fa-trash"></i></button>
        `;
        if (section === 'shirt') {
            shirtFields.appendChild(customDiv);
        } else {
            pantFields.appendChild(customDiv);
        }
    }

    function startVoiceInput(fieldId, button, customType) {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            alert('Speech recognition not supported in this browser.');
            return;
        }

        const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            if (customType) {
                const customField = button.closest('.custom-field');
                if (!customField) return;
                if (customType === 'label') {
                    customField.querySelector('.custom-label').value = transcript;
                } else if (customType === 'value') {
                    customField.querySelector('.custom-value').value = transcript;
                }
                return;
            }

            const target = document.getElementById(fieldId);
            if (target) {
                target.value = transcript;
            }
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
        };

        recognition.start();
    }

    async function updateDashboard() {
        const clients = await getClients();
        document.getElementById('totalClients').textContent = clients.length;
        document.getElementById('totalShirts').textContent = clients.filter(c => c.shirtChest || Object.keys(c.shirtCustom || {}).length).length;
        document.getElementById('totalPants').textContent = clients.filter(c => c.pantWaist || Object.keys(c.pantCustom || {}).length).length;
    }

    async function getClients(searchTerm = '') {
        let clients = [];
        if (db) {
            try {
                clients = await fetchClientsFromFirestore();
            } catch (error) {
                console.warn('Firestore load failed, using local storage:', error);
                clients = loadLocalClients(searchTerm);
            }
        } else {
            clients = loadLocalClients(searchTerm);
        }
        if (searchTerm) {
            clients = clients.filter(client => client.name.toLowerCase().includes(searchTerm.toLowerCase()));
        }
        return clients;
    }

    async function loadClients(searchTerm = '') {
        const clients = await getClients(searchTerm);
        clientDetails.innerHTML = '';
        if (clients.length === 0) {
            clientDetails.innerHTML = '<p>No clients found.</p>';
            return;
        }
        clients.forEach(client => {
            const div = document.createElement('div');
            div.className = 'client-card';
            let shirtCustomFields = '';
            if (client.shirtCustom) {
                for (const [key, value] of Object.entries(client.shirtCustom)) {
                    shirtCustomFields += `<p><i class="fas fa-tag"></i> ${key}: ${value || 'N/A'}</p>`;
                }
            }
            let pantCustomFields = '';
            if (client.pantCustom) {
                for (const [key, value] of Object.entries(client.pantCustom)) {
                    pantCustomFields += `<p><i class="fas fa-tag"></i> ${key}: ${value || 'N/A'}</p>`;
                }
            }
            div.innerHTML = `
                <div class="client-card-header">
                    <h3><i class="fas fa-user"></i> ${client.name}</h3>
                    <button type="button" class="delete-client-btn" data-id="${client.id}"><i class="fas fa-trash"></i> Delete</button>
                </div>
                <p><i class="fas fa-phone"></i> Phone: ${client.phone || 'N/A'}</p>
                <h4>Shirt Measurements</h4>
                <p><i class="fas fa-arrows-alt-h"></i> Chest: ${client.shirtChest || 'N/A'} in</p>
                <p><i class="fas fa-arrows-alt-h"></i> Waist: ${client.shirtWaist || 'N/A'} in</p>
                <p><i class="fas fa-arrows-alt-v"></i> Length: ${client.shirtLength || 'N/A'} in</p>
                <p><i class="fas fa-arrows-alt"></i> Shoulder: ${client.shirtShoulder || 'N/A'} in</p>
                <p><i class="fas fa-hand-paper"></i> Sleeve: ${client.shirtSleeve || 'N/A'} in</p>
                ${shirtCustomFields}
                <h4>Pant Measurements</h4>
                <p><i class="fas fa-arrows-alt-h"></i> Waist: ${client.pantWaist || 'N/A'} in</p>
                <p><i class="fas fa-arrows-alt-v"></i> Length: ${client.pantLength || 'N/A'} in</p>
                <p><i class="fas fa-ruler-vertical"></i> Inseam: ${client.pantInseam || 'N/A'} in</p>
                ${pantCustomFields}
                <p><i class="fas fa-sticky-note"></i> Notes: ${client.notes || 'N/A'}</p>
            `;
            clientDetails.appendChild(div);
        });
    }

    async function deleteClient(clientId) {
        if (!clientId) return;
        if (db) {
            try {
                await db.collection('clients').doc(clientId).delete();
            } catch (error) {
                console.warn('Firestore delete failed:', error);
            }
        }
        const clients = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY)) || [];
        const remaining = clients.filter(client => client.id !== clientId);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(remaining));
        updateDashboard();
        const activeTab = document.querySelector('.tab-btn.active').getAttribute('data-tab');
        if (activeTab === 'clients') {
            loadClients(searchInput.value);
        }
    }
});