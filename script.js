// ==================== GLOBAL VARIABLES ====================
let busData = [];
let map = null;
let markers = {};
let selectedBus = null;
let isLoggedIn = false;

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    // Hide loading screen after 2.5 seconds
    setTimeout(() => {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.style.display = 'none';
        }
    }, 2500);

    // Initialize AOS animations
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 1000,
            once: true
        });
    }

    // Load bus data
    loadBusData();

    // Initialize page-specific functionality
    initNavigation();
    initChatbot();
    
    if (window.location.pathname.includes('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('smart bus tracking/')) {
        initHomePage();
    } else if (window.location.pathname.includes('tracking.html')) {
        initTrackingPage();
    } else if (window.location.pathname.includes('admin.html')) {
        initAdminPage();
    }
});

// ==================== NAVIGATION ====================
function initNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking on a link
        document.querySelectorAll('.nav-menu a').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
            });
        });
    }
}

// ==================== DATA LOADING ====================
async function loadBusData() {
    try {
        const response = await fetch('data/buses.json');
        busData = await response.json();
        console.log('Bus data loaded:', busData);
    } catch (error) {
        console.error('Error loading bus data:', error);
        // Fallback data if JSON file doesn't exist
        busData = getFallbackBusData();
    }
}

function getFallbackBusData() {
    return [
        {
            id: 1,
            busNumber: "PU-01",
            route: "Gorwa - Parul University",
            driver: { 
                name: "Rajesh Patel", 
                phone: "+91 98765 43210",
                license: "GJ-06-2015-123456",
                experience: "8 years",
                rating: "4.8/5.0"
            },
            status: "On Route",
            location: { lat: 22.2587, lng: 73.3606 },
            currentStop: "Gorwa Circle",
            nextStop: "Parul University Main Gate",
            lastUpdate: new Date().toLocaleTimeString(),
            eta: "8 mins"
        },
        {
            id: 2,
            busNumber: "PU-02",
            route: "Railway Station - Parul University",
            driver: { 
                name: "Amit Shah", 
                phone: "+91 98234 56789",
                license: "GJ-06-2017-234567",
                experience: "6 years",
                rating: "4.6/5.0"
            },
            status: "On Route",
            location: { lat: 22.3039, lng: 73.1812 },
            currentStop: "Vadodara Railway Station",
            nextStop: "Sama Savli Road",
            lastUpdate: new Date().toLocaleTimeString(),
            eta: "15 mins"
        },
        {
            id: 3,
            busNumber: "PU-03",
            route: "Alkapuri - Parul University",
            driver: { 
                name: "Vikram Desai", 
                phone: "+91 97645 32198",
                license: "GJ-06-2013-345678",
                experience: "10 years",
                rating: "4.9/5.0"
            },
            status: "Reached College",
            location: { lat: 22.2644, lng: 73.1848 },
            currentStop: "Parul University Campus",
            nextStop: "Parking Bay A",
            lastUpdate: new Date().toLocaleTimeString(),
            eta: "Arrived"
        },
        {
            id: 4,
            busNumber: "PU-04",
            route: "Manjalpur - Parul University",
            driver: { 
                name: "Kiran Kumar", 
                phone: "+91 96543 21987",
                license: "GJ-06-2016-456789",
                experience: "7 years",
                rating: "4.7/5.0"
            },
            status: "On Route",
            location: { lat: 22.2812, lng: 73.1947 },
            currentStop: "Manjalpur Circle",
            nextStop: "Waghodia Road",
            lastUpdate: new Date().toLocaleTimeString(),
            eta: "10 mins"
        },
        {
            id: 5,
            busNumber: "PU-05",
            route: "Sama - Parul University Express",
            driver: { 
                name: "Suresh Yadav", 
                phone: "+91 95432 19876",
                license: "GJ-06-2014-567890",
                experience: "9 years",
                rating: "4.8/5.0"
            },
            status: "On Route",
            location: { lat: 22.2465, lng: 73.1632 },
            currentStop: "Sama Bus Stand",
            nextStop: "Parul University Junction",
            lastUpdate: new Date().toLocaleTimeString(),
            eta: "12 mins"
        },
        {
            id: 6,
            busNumber: "PU-06",
            route: "Akota - Parul University",
            driver: { 
                name: "Pradeep Singh", 
                phone: "+91 94321 98765",
                license: "GJ-06-2018-678901",
                experience: "5 years",
                rating: "4.5/5.0"
            },
            status: "On Route",
            location: { lat: 22.2912, lng: 73.2015 },
            currentStop: "Akota Circle",
            nextStop: "Productivity Road",
            lastUpdate: new Date().toLocaleTimeString(),
            eta: "7 mins"
        }
    ];
}

// ==================== HOME PAGE ====================
function initHomePage() {
    // Voice search functionality
    const voiceSearchBtn = document.getElementById('voiceSearchBtn');
    const voiceIndicator = document.getElementById('voiceIndicator');

    if (voiceSearchBtn) {
        voiceSearchBtn.addEventListener('click', startVoiceSearch);
    }

    // Load bus cards
    setTimeout(() => {
        loadBusCards();
    }, 500);
}

function startVoiceSearch() {
    const voiceIndicator = document.getElementById('voiceIndicator');
    
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();

        recognition.lang = 'en-US';
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => {
            voiceIndicator.classList.add('active');
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript.toLowerCase();
            console.log('Voice input:', transcript);

            // Extract bus number from voice command
            const busMatch = transcript.match(/bus\s*(\d+)/);
            if (busMatch) {
                const busNumber = busMatch[1];
                window.location.href = `tracking.html?bus=${busNumber}`;
            } else {
                alert('Please say "Track Bus" followed by a number, e.g., "Track Bus 3"');
            }
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            voiceIndicator.classList.remove('active');
            alert('Voice recognition failed. Please try again.');
        };

        recognition.onend = () => {
            voiceIndicator.classList.remove('active');
        };

        recognition.start();
    } else {
        alert('Voice recognition is not supported in your browser. Please use Chrome or Edge.');
    }
}

function loadBusCards() {
    const busGrid = document.getElementById('busGrid');
    if (!busGrid) return;

    busGrid.innerHTML = '';

    busData.forEach(bus => {
        const card = document.createElement('div');
        card.className = 'bus-card';
        card.innerHTML = `
            <div class="bus-card-header">
                <div class="bus-number">Bus ${bus.busNumber}</div>
                <div class="status-badge ${bus.status.toLowerCase().replace(' ', '-')}">
                    <i class="fas fa-circle"></i>
                    <span>${bus.status}</span>
                </div>
            </div>
            <div class="bus-card-body">
                <h4>${bus.route}</h4>
                <p><i class="fas fa-map-marker-alt"></i> ${bus.currentStop}</p>
                <p><i class="fas fa-user-tie"></i> ${bus.driver.name}</p>
                <p><i class="fas fa-clock"></i> ETA: ${bus.eta}</p>
            </div>
        `;

        card.addEventListener('click', () => {
            window.location.href = `tracking.html?bus=${bus.busNumber}`;
        });

        busGrid.appendChild(card);
    });
}

// ==================== TRACKING PAGE ====================
function initTrackingPage() {
    // Initialize map
    initMap();

    // Load bus list
    loadBusList();

    // Check for bus parameter in URL
    const urlParams = new URLSearchParams(window.location.search);
    const busNumber = urlParams.get('bus');
    if (busNumber) {
        const bus = busData.find(b => b.busNumber === busNumber);
        if (bus) {
            selectBus(bus);
        }
    }

    // Event listeners
    document.getElementById('refreshBuses')?.addEventListener('click', refreshBuses);
    document.getElementById('busSearch')?.addEventListener('input', searchBuses);
    document.getElementById('closePanel')?.addEventListener('click', closeBusDetails);
    document.getElementById('refreshLocation')?.addEventListener('click', refreshLocation);
    document.getElementById('notifyMe')?.addEventListener('click', enableNotifications);
    document.getElementById('closeNotification')?.addEventListener('click', closeNotification);
    document.getElementById('centerMap')?.addEventListener('click', centerMap);
    document.getElementById('fullscreenMap')?.addEventListener('click', toggleFullscreen);

    // Auto-refresh bus locations every 10 seconds
    setInterval(updateBusLocations, 10000);
}

function initMap() {
    const mapElement = document.getElementById('map');
    if (!mapElement) return;

    // Initialize Leaflet map centered on Parul University, Vadodara, Gujarat
    map = L.map('map').setView([22.2644, 73.1848], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Add Parul University marker
    const universityIcon = L.divIcon({
        html: `<div style="background: #FF6B6B; border: 3px solid #FFF; border-radius: 50%; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; font-weight: bold; color: #FFF; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">
                <i class="fas fa-graduation-cap" style="font-size: 14px;"></i>
               </div>`,
        className: 'university-marker',
        iconSize: [30, 30]
    });

    L.marker([22.2644, 73.1848], { icon: universityIcon })
        .addTo(map)
        .bindPopup('<b>Parul University</b><br>Vadodara, Gujarat');

    // Add bus markers
    busData.forEach(bus => {
        addBusMarker(bus);
    });
}

function addBusMarker(bus) {
    const busIcon = L.divIcon({
        html: `<div style="background: #FFD700; border: 3px solid #333; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; font-weight: bold; color: #333; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">
                <i class="fas fa-bus" style="font-size: 20px;"></i>
               </div>`,
        className: 'bus-marker',
        iconSize: [40, 40]
    });

    const marker = L.marker([bus.location.lat, bus.location.lng], { icon: busIcon })
        .addTo(map)
        .bindPopup(`<b>Bus ${bus.busNumber}</b><br>${bus.route}<br>Status: ${bus.status}`);

    marker.on('click', () => selectBus(bus));

    markers[bus.id] = marker;

    // Animate marker (pulsing effect)
    setInterval(() => {
        const markerElement = marker.getElement();
        if (markerElement) {
            markerElement.style.animation = 'none';
            setTimeout(() => {
                markerElement.style.animation = 'bounce 0.5s ease';
            }, 10);
        }
    }, 3000);
}

function loadBusList() {
    const busList = document.getElementById('busList');
    if (!busList) return;

    busList.innerHTML = '';

    busData.forEach(bus => {
        const busItem = document.createElement('div');
        busItem.className = 'bus-item';
        busItem.innerHTML = `
            <div class="bus-item-header">
                <div class="bus-item-number">Bus ${bus.busNumber}</div>
                <div class="status-badge ${bus.status.toLowerCase().replace(' ', '-')}">
                    <i class="fas fa-circle"></i>
                </div>
            </div>
            <div class="bus-item-body">
                <p><i class="fas fa-route"></i> ${bus.route}</p>
                <p><i class="fas fa-map-marker-alt"></i> ${bus.currentStop}</p>
                <p><i class="fas fa-clock"></i> ${bus.eta}</p>
            </div>
        `;

        busItem.addEventListener('click', () => selectBus(bus));

        busList.appendChild(busItem);
    });
}

function selectBus(bus) {
    selectedBus = bus;

    // Update active state in list
    document.querySelectorAll('.bus-item').forEach(item => {
        item.classList.remove('active');
    });
    event.currentTarget?.classList.add('active');

    // Center map on bus
    if (map && markers[bus.id]) {
        map.setView([bus.location.lat, bus.location.lng], 15);
        markers[bus.id].openPopup();
    }

    // Update details panel
    updateBusDetails(bus);

    // Show details panel
    const panel = document.getElementById('busDetailsPanel');
    if (panel) {
        panel.classList.add('active');
    }
}

function updateBusDetails(bus) {
    document.getElementById('displayBusNumber').textContent = bus.busNumber;
    document.getElementById('displayStatus').innerHTML = `<i class="fas fa-circle"></i> <span>${bus.status}</span>`;
    document.getElementById('displayRoute').textContent = bus.route;
    document.getElementById('displayCurrentStop').textContent = bus.currentStop;
    document.getElementById('displayNextStop').textContent = bus.nextStop;
    document.getElementById('displayDriverName').textContent = bus.driver.name;
    document.getElementById('displayDriverPhone').textContent = bus.driver.phone;
    
    // Display extended driver details
    if (bus.driver.license) {
        document.getElementById('displayDriverLicense').textContent = bus.driver.license;
    }
    if (bus.driver.experience) {
        document.getElementById('displayDriverExperience').textContent = bus.driver.experience;
    }
    if (bus.driver.rating) {
        document.getElementById('displayDriverRating').textContent = bus.driver.rating;
    }
    
    document.getElementById('displayLastUpdate').textContent = bus.lastUpdate;
    document.getElementById('displayETA').textContent = bus.eta;
    document.getElementById('displayLat').textContent = bus.location.lat.toFixed(6);
    document.getElementById('displayLng').textContent = bus.location.lng.toFixed(6);

    // Update status badge color
    const statusBadge = document.getElementById('displayStatus');
    statusBadge.className = 'status-badge ' + bus.status.toLowerCase().replace(' ', '-');
    
    // Setup call driver button
    const callDriverBtn = document.getElementById('callDriver');
    if (callDriverBtn) {
        callDriverBtn.onclick = () => {
            window.location.href = `tel:${bus.driver.phone}`;
        };
    }
}

function refreshBuses() {
    const btn = document.getElementById('refreshBuses');
    btn.style.animation = 'none';
    setTimeout(() => {
        btn.style.animation = '';
    }, 10);

    loadBusList();
    updateBusLocations();
}

function searchBuses(event) {
    const searchTerm = event.target.value.toLowerCase();
    const busItems = document.querySelectorAll('.bus-item');

    busItems.forEach(item => {
        const text = item.textContent.toLowerCase();
        if (text.includes(searchTerm)) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

function closeBusDetails() {
    document.getElementById('busDetailsPanel').classList.remove('active');
}

function refreshLocation() {
    if (!selectedBus) return;

    // Simulate location update (add small random offset)
    const latOffset = (Math.random() - 0.5) * 0.001;
    const lngOffset = (Math.random() - 0.5) * 0.001;

    selectedBus.location.lat += latOffset;
    selectedBus.location.lng += lngOffset;
    selectedBus.lastUpdate = new Date().toLocaleTimeString();

    // Update marker position
    if (markers[selectedBus.id]) {
        markers[selectedBus.id].setLatLng([selectedBus.location.lat, selectedBus.location.lng]);
        map.setView([selectedBus.location.lat, selectedBus.location.lng], 15);
    }

    updateBusDetails(selectedBus);

    // Show success message
    showNotification(`Bus ${selectedBus.busNumber} location updated!`);
}

function enableNotifications() {
    if ('Notification' in window) {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                showNotification(`You will be notified when Bus ${selectedBus.busNumber} is near!`);
                
                // Simulate notification after 5 seconds
                setTimeout(() => {
                    new Notification('Bus Approaching!', {
                        body: `Bus ${selectedBus.busNumber} is arriving in 2 minutes!`,
                        icon: 'https://cdn-icons-png.flaticon.com/512/3448/3448339.png'
                    });
                }, 5000);
            } else {
                alert('Please enable notifications in your browser settings.');
            }
        });
    } else {
        alert('Notifications are not supported in your browser.');
    }
}

function showNotification(text) {
    const notification = document.getElementById('notificationPopup');
    const notificationText = document.getElementById('notificationText');

    notificationText.textContent = text;
    notification.classList.add('show');

    setTimeout(() => {
        notification.classList.remove('show');
    }, 5000);
}

function closeNotification() {
    document.getElementById('notificationPopup').classList.remove('show');
}

function centerMap() {
    if (map && selectedBus) {
        map.setView([selectedBus.location.lat, selectedBus.location.lng], 15);
    } else if (map) {
        // Center on Parul University, Vadodara
        map.setView([22.2644, 73.1848], 12);
    }
}

function toggleFullscreen() {
    const mapSection = document.querySelector('.map-section');
    if (!document.fullscreenElement) {
        mapSection.requestFullscreen().catch(err => {
            console.error('Error attempting to enable fullscreen:', err);
        });
    } else {
        document.exitFullscreen();
    }
}

function updateBusLocations() {
    busData.forEach(bus => {
        // Simulate bus movement with small random changes
        const latOffset = (Math.random() - 0.5) * 0.0005;
        const lngOffset = (Math.random() - 0.5) * 0.0005;

        bus.location.lat += latOffset;
        bus.location.lng += lngOffset;
        bus.lastUpdate = new Date().toLocaleTimeString();

        // Update marker
        if (markers[bus.id]) {
            markers[bus.id].setLatLng([bus.location.lat, bus.location.lng]);
        }

        // Update selected bus details if needed
        if (selectedBus && selectedBus.id === bus.id) {
            updateBusDetails(bus);
        }
    });
}

// ==================== ADMIN PAGE ====================
function initAdminPage() {
    const loginForm = document.getElementById('loginForm');
    const logoutBtn = document.getElementById('logoutBtn');
    const addBusBtn = document.getElementById('addBusBtn');
    const closeAddModal = document.getElementById('closeAddModal');
    const updateLocationForm = document.getElementById('updateLocationForm');
    const statusForm = document.getElementById('statusForm');
    const addBusForm = document.getElementById('addBusForm');

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    if (addBusBtn) {
        addBusBtn.addEventListener('click', () => {
            document.getElementById('addBusModal').style.display = 'flex';
        });
    }

    if (closeAddModal) {
        closeAddModal.addEventListener('click', () => {
            document.getElementById('addBusModal').style.display = 'none';
        });
    }

    if (updateLocationForm) {
        updateLocationForm.addEventListener('submit', handleLocationUpdate);
    }

    if (statusForm) {
        statusForm.addEventListener('submit', handleStatusUpdate);
    }

    if (addBusForm) {
        addBusForm.addEventListener('submit', handleAddBus);
    }

    // Check if already logged in
    if (sessionStorage.getItem('isLoggedIn') === 'true') {
        showAdminDashboard();
    }
}

function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    // Simple demo authentication
    if (username === 'admin' && password === 'admin123') {
        sessionStorage.setItem('isLoggedIn', 'true');
        sessionStorage.setItem('adminUsername', username);
        showAdminDashboard();
    } else {
        alert('Invalid credentials. Please use: admin / admin123');
    }
}

function handleLogout() {
    sessionStorage.removeItem('isLoggedIn');
    sessionStorage.removeItem('adminUsername');
    document.getElementById('loginModal').style.display = 'flex';
    document.getElementById('adminDashboard').style.display = 'none';
}

function showAdminDashboard() {
    document.getElementById('loginModal').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'block';

    const username = sessionStorage.getItem('adminUsername') || 'Admin';
    document.getElementById('adminUsername').textContent = username;

    loadAdminStats();
    populateBusSelects();
    loadBusTable();
}

function loadAdminStats() {
    const totalBuses = busData.length;
    const activeBuses = busData.filter(b => b.status === 'On Route').length;
    const uniqueRoutes = [...new Set(busData.map(b => b.route))].length;
    const activeUsers = Math.floor(Math.random() * 100) + 50; // Simulated

    document.getElementById('totalBuses').textContent = totalBuses;
    document.getElementById('activeBuses').textContent = activeBuses;
    document.getElementById('totalRoutes').textContent = uniqueRoutes;
    document.getElementById('activeUsers').textContent = activeUsers;
}

function populateBusSelects() {
    const selects = ['busSelect', 'busStatusSelect'];

    selects.forEach(selectId => {
        const select = document.getElementById(selectId);
        if (!select) return;

        select.innerHTML = '<option value="">-- Select a Bus --</option>';

        busData.forEach(bus => {
            const option = document.createElement('option');
            option.value = bus.id;
            option.textContent = `Bus ${bus.busNumber} - ${bus.route}`;
            select.appendChild(option);
        });
    });
}

function loadBusTable() {
    const tbody = document.getElementById('busTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    busData.forEach(bus => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>Bus ${bus.busNumber}</strong></td>
            <td>${bus.route}</td>
            <td>${bus.driver.name}</td>
            <td><span class="status-badge ${bus.status.toLowerCase().replace(' ', '-')}">${bus.status}</span></td>
            <td>${bus.location.lat.toFixed(4)}, ${bus.location.lng.toFixed(4)}</td>
            <td>${bus.lastUpdate}</td>
            <td class="table-actions">
                <button class="btn-icon edit" onclick="editBus(${bus.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn-icon delete" onclick="deleteBus(${bus.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function handleLocationUpdate(event) {
    event.preventDefault();

    const busId = parseInt(document.getElementById('busSelect').value);
    const lat = parseFloat(document.getElementById('latitude').value);
    const lng = parseFloat(document.getElementById('longitude').value);
    const currentStop = document.getElementById('currentStopUpdate').value;

    const bus = busData.find(b => b.id === busId);
    if (bus) {
        bus.location.lat = lat;
        bus.location.lng = lng;
        if (currentStop) bus.currentStop = currentStop;
        bus.lastUpdate = new Date().toLocaleTimeString();

        alert(`Bus ${bus.busNumber} location updated successfully!`);
        loadBusTable();
        event.target.reset();
    }
}

function handleStatusUpdate(event) {
    event.preventDefault();

    const busId = parseInt(document.getElementById('busStatusSelect').value);
    const status = document.getElementById('busStatus').value;
    const notes = document.getElementById('statusNotes').value;

    const bus = busData.find(b => b.id === busId);
    if (bus) {
        bus.status = status;
        bus.lastUpdate = new Date().toLocaleTimeString();

        alert(`Bus ${bus.busNumber} status updated to: ${status}`);
        loadAdminStats();
        loadBusTable();
        event.target.reset();
    }
}

function handleAddBus(event) {
    event.preventDefault();

    const newBus = {
        id: busData.length + 1,
        busNumber: document.getElementById('newBusNumber').value,
        route: document.getElementById('newRoute').value,
        driver: {
            name: document.getElementById('newDriver').value,
            phone: document.getElementById('newDriverPhone').value
        },
        status: "On Route",
        location: {
            lat: parseFloat(document.getElementById('newLat').value),
            lng: parseFloat(document.getElementById('newLng').value)
        },
        currentStop: "Starting Point",
        nextStop: "TBD",
        lastUpdate: new Date().toLocaleTimeString(),
        eta: "TBD"
    };

    busData.push(newBus);

    alert(`Bus ${newBus.busNumber} added successfully!`);
    loadAdminStats();
    populateBusSelects();
    loadBusTable();
    document.getElementById('addBusModal').style.display = 'none';
    event.target.reset();
}

function setLocation(lat, lng) {
    document.getElementById('latitude').value = lat;
    document.getElementById('longitude').value = lng;
}

function editBus(id) {
    const bus = busData.find(b => b.id === id);
    if (bus) {
        alert(`Edit functionality for Bus ${bus.busNumber} - This would open an edit modal in a full implementation.`);
    }
}

function deleteBus(id) {
    const bus = busData.find(b => b.id === id);
    if (bus && confirm(`Are you sure you want to delete Bus ${bus.busNumber}?`)) {
        busData = busData.filter(b => b.id !== id);
        loadAdminStats();
        populateBusSelects();
        loadBusTable();
        alert(`Bus ${bus.busNumber} deleted successfully!`);
    }
}

// ==================== CHATBOT ====================
function initChatbot() {
    const chatbotToggle = document.getElementById('chatbotToggle');
    const chatbotContainer = document.getElementById('chatbotContainer');
    const closeChat = document.getElementById('closeChat');
    const sendChat = document.getElementById('sendChat');
    const chatInput = document.getElementById('chatInput');

    if (chatbotToggle) {
        chatbotToggle.addEventListener('click', () => {
            chatbotContainer.classList.toggle('active');
        });
    }

    if (closeChat) {
        closeChat.addEventListener('click', () => {
            chatbotContainer.classList.remove('active');
        });
    }

    if (sendChat) {
        sendChat.addEventListener('click', sendChatMessage);
    }

    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendChatMessage();
            }
        });
    }
}

function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const chatMessages = document.getElementById('chatMessages');
    const message = chatInput.value.trim();

    if (!message) return;

    // Add user message
    const userMessage = document.createElement('div');
    userMessage.className = 'user-message';
    userMessage.textContent = message;
    chatMessages.appendChild(userMessage);

    chatInput.value = '';

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Generate bot response
    setTimeout(() => {
        const botResponse = generateBotResponse(message);
        const botMessage = document.createElement('div');
        botMessage.className = 'bot-message';
        botMessage.textContent = botResponse;
        chatMessages.appendChild(botMessage);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 500);
}

function generateBotResponse(message) {
    const lowerMessage = message.toLowerCase();

    // Bus location queries
    if (lowerMessage.includes('where') && lowerMessage.includes('bus')) {
        const busMatch = lowerMessage.match(/bus\s*(?:pu-?)?(\d+)/i);
        if (busMatch) {
            const busNumber = busMatch[1];
            const bus = busData.find(b => b.busNumber.includes(busNumber));
            if (bus) {
                return `Bus ${bus.busNumber} is currently at ${bus.currentStop} on the ${bus.route}. Status: ${bus.status}.`;
            } else {
                return `Sorry, I couldn't find Bus PU-${busNumber}. We have buses PU-01 to PU-06 serving Vadodara routes.`;
            }
        }
        return "Please specify which bus you're asking about, e.g., 'Where is Bus PU-01?' or 'Where is Bus 1?'";
    }

    // Arrival time queries
    if (lowerMessage.includes('when') || lowerMessage.includes('arrive') || lowerMessage.includes('eta')) {
        const busMatch = lowerMessage.match(/bus\s*(?:pu-?)?(\d+)/i);
        if (busMatch) {
            const busNumber = busMatch[1];
            const bus = busData.find(b => b.busNumber.includes(busNumber));
            if (bus) {
                return `Bus ${bus.busNumber} will arrive at Parul University in approximately ${bus.eta}. Current location: ${bus.currentStop}.`;
            }
        }
        return "Please specify which bus you're asking about, e.g., 'When will Bus PU-02 arrive?'";
    }

    // Status queries
    if (lowerMessage.includes('status')) {
        const busMatch = lowerMessage.match(/bus\s*(?:pu-?)?(\d+)/i);
        if (busMatch) {
            const busNumber = busMatch[1];
            const bus = busData.find(b => b.busNumber.includes(busNumber));
            if (bus) {
                return `Bus ${bus.busNumber} status: ${bus.status}. Driver: ${bus.driver.name}. Last updated: ${bus.lastUpdate}.`;
            }
        }
    }

    // List all buses
    if (lowerMessage.includes('all bus') || lowerMessage.includes('list')) {
        let response = "Here are all active Parul University buses:\n";
        busData.forEach(bus => {
            response += `\n• ${bus.busNumber}: ${bus.route} - ${bus.status}`;
        });
        return response;
    }

    // Route queries
    if (lowerMessage.includes('route')) {
        const busMatch = lowerMessage.match(/bus\s*(?:pu-?)?(\d+)/i);
        if (busMatch) {
            const busNumber = busMatch[1];
            const bus = busData.find(b => b.busNumber.includes(busNumber));
            if (bus) {
                return `Bus ${bus.busNumber} runs on the ${bus.route}. Next stop: ${bus.nextStop}.`;
            }
        }
        return "Parul University operates 6 routes covering Vadodara: Gorwa, Railway Station, Alkapuri, Manjalpur, Sama, and Akota areas.";
    }

    // Driver information
    if (lowerMessage.includes('driver')) {
        const busMatch = lowerMessage.match(/bus\s*(?:pu-?)?(\d+)/i);
        if (busMatch) {
            const busNumber = busMatch[1];
            const bus = busData.find(b => b.busNumber.includes(busNumber));
            if (bus) {
                return `Bus ${bus.busNumber} driver: ${bus.driver.name}. Contact: ${bus.driver.phone}.`;
            }
        }
    }

    // Parul University specific queries
    if (lowerMessage.includes('parul') || lowerMessage.includes('university')) {
        return "Parul University operates 6 buses across Vadodara, serving areas like Gorwa, Railway Station, Alkapuri, Manjalpur, Sama, and Akota. All buses are equipped with GPS tracking.";
    }

    // Location queries
    if (lowerMessage.includes('vadodara') || lowerMessage.includes('gujarat')) {
        return "Parul University is located in Vadodara (Waghodia), Gujarat. Our buses cover major areas across the city for student convenience.";
    }

    // Help
    if (lowerMessage.includes('help')) {
        return "I can help you with:\n• 'Where is Bus PU-01?' - Get bus location\n• 'When will Bus PU-02 arrive?' - Get ETA\n• 'Bus PU-03 status' - Get current status\n• 'List all buses' - See all active buses\n• 'Routes' - View all routes";
    }

    // Default response
    return "I'm here to help with Parul University bus tracking! Ask me about bus locations, arrival times, routes, or driver information. Try 'Where is Bus PU-01?' or type 'help' for more options.";
}

// ==================== UTILITY FUNCTIONS ====================
// Add CSS animation for bounce effect
const style = document.createElement('style');
style.textContent = `
    @keyframes bounce {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-10px); }
    }
`;
document.head.appendChild(style);
