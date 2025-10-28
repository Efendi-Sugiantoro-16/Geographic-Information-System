// Initialize the map
const map = L.map('map').setView([-7.2575, 112.7521], 13); // Centered on Surabaya

// Add the OpenStreetMap tiles
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

// Store markers and polygons
let markers = [];
let currentPolygon = null;
let drawingMode = false;
let polygonPoints = [];

// Initialize the map controls
function initializeMapControls() {
    // Add draw control
    const drawControl = L.control({position: 'topright'});
    drawControl.onAdd = function(map) {
        const div = L.DomUtil.create('div', 'leaflet-bar leaflet-control');
        div.innerHTML = `
            <a href="#" title="Toggle Drawing Mode" id="toggleDraw" 
               style="width: 30px; height: 30px; line-height: 30px; text-align: center; display: block; 
                      background-color: white; text-decoration: none; color: black;">
                <i>✏️</i>
            </a>`;
        return div;
    };
    drawControl.addTo(map);

    // Add event listener for the draw control
    document.getElementById('toggleDraw').addEventListener('click', function(e) {
        e.preventDefault();
        toggleDrawingMode();
    });
}

// Toggle drawing mode
function toggleDrawingMode() {
    drawingMode = !drawingMode;
    const drawButton = document.getElementById('toggleDraw');
    drawButton.style.backgroundColor = drawingMode ? '#4f46e5' : 'white';
    drawButton.style.color = drawingMode ? 'white' : 'black';
    
    if (drawingMode) {
        map.on('click', onMapClick);
    } else {
        map.off('click', onMapClick);
        finishPolygon();
    }
}

// Handle map clicks for drawing
function onMapClick(e) {
    if (drawingMode) {
        const point = e.latlng;
        polygonPoints.push([point.lat, point.lng]);
        
        if (currentPolygon) {
            map.removeLayer(currentPolygon);
        }
        
        if (polygonPoints.length > 2) {
            currentPolygon = L.polygon(polygonPoints, {color: '#4f46e5'}).addTo(map);
        }
    }
}

// Finish drawing polygon
function finishPolygon() {
    if (polygonPoints.length > 2) {
        const area = {
            type: 'area',
            coordinates: polygonPoints,
            properties: {
                name: 'New Area',
                description: 'Area description'
            }
        };
        
        // Save the area to the backend
        saveLocation(area);
        
        // Reset drawing state
        polygonPoints = [];
        currentPolygon = null;
    }
}

// Save location to backend
async function saveLocation(data) {
    try {
        const response = await fetch('/api/locations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            throw new Error('Failed to save location');
        }
        
        const result = await response.json();
        loadLocations(); // Refresh locations on the map
    } catch (error) {
        console.error('Error saving location:', error);
        alert('Failed to save location');
    }
}

// Load locations from backend
async function loadLocations() {
    try {
        const response = await fetch('/api/locations');
        const locations = await response.json();
        
        // Clear existing markers
        markers.forEach(marker => map.removeLayer(marker));
        markers = [];
        
        // Add new markers
        locations.forEach(location => {
            if (location.type === 'point') {
                const marker = L.marker([location.latitude, location.longitude])
                    .bindPopup(`
                        <div>
                            <h3>${location.name}</h3>
                            <p>${location.description}</p>
                            <div class="mt-2 flex gap-2">
                                <button onclick="editLocation(${location.id})" class="px-2 py-1 bg-yellow-400 text-sm rounded">Edit</button>
                                <button onclick="deleteLocation(${location.id})" class="px-2 py-1 bg-red-500 text-white text-sm rounded">Delete</button>
                            </div>
                        </div>
                    `)
                    .addTo(map);
                markers.push(marker);
            } else if (location.type === 'area' && location.coordinates) {
                const polygon = L.polygon(location.coordinates, {color: '#4f46e5'})
                    .bindPopup(`
                        <div>
                            <h3>${location.name}</h3>
                            <p>${location.description}</p>
                            <div class="mt-2 flex gap-2">
                                <button onclick="editLocation(${location.id})" class="px-2 py-1 bg-yellow-400 text-sm rounded">Edit</button>
                                <button onclick="deleteLocation(${location.id})" class="px-2 py-1 bg-red-500 text-white text-sm rounded">Delete</button>
                            </div>
                        </div>
                    `)
                    .addTo(map);
                markers.push(polygon);
            }
        });
    } catch (error) {
        console.error('Error loading locations:', error);
    }
}

// Initialize map controls and load initial data
initializeMapControls();
loadLocations();