// Road drawing state
let isDrawingRoad = false;
let currentRoadPoints = [];
let drawnRoads = [];

// Initialize road controls
function initializeRoadControls() {
    const controlDiv = L.DomUtil.create('div', 'leaflet-bar leaflet-control');
    controlDiv.innerHTML = `
        <a href="#" title="Draw Road" id="toggleRoad" 
           style="width: 30px; height: 30px; line-height: 30px; text-align: center; display: block; 
                  background-color: white; text-decoration: none; color: black;">
            🛣️
        </a>`;
    
    document.querySelector('.leaflet-control-container .leaflet-top.leaflet-right').appendChild(controlDiv);

    document.getElementById('toggleRoad').addEventListener('click', function(e) {
        e.preventDefault();
        toggleRoadDrawing();
    });
}

// Toggle road drawing mode
function toggleRoadDrawing() {
    isDrawingRoad = !isDrawingRoad;
    const roadButton = document.getElementById('toggleRoad');
    roadButton.style.backgroundColor = isDrawingRoad ? '#4f46e5' : 'white';
    roadButton.style.color = isDrawingRoad ? 'white' : 'black';
    
    if (isDrawingRoad) {
        map.on('click', onMapClickRoad);
        currentRoadPoints = [];
    } else {
        map.off('click', onMapClickRoad);
        if (currentRoadPoints.length >= 2) {
            saveRoad();
        }
        currentRoadPoints = [];
    }
}

// Handle map clicks for road drawing
function onMapClickRoad(e) {
    const point = [e.latlng.lng, e.latlng.lat]; // GeoJSON format: [longitude, latitude]
    currentRoadPoints.push(point);
    
    // Draw the road segment
    if (currentRoadPoints.length >= 2) {
        const roadLine = L.polyline(currentRoadPoints.map(p => [p[1], p[0]]), {
            color: '#4f46e5',
            weight: 3
        }).addTo(map);
        drawnRoads.push(roadLine);
    }
}

// Save road to backend
async function saveRoad() {
    if (currentRoadPoints.length < 2) return;

    const roadData = {
        name: prompt("Enter road name:") || "New Road",
        description: prompt("Enter road description:") || "",
        type: "street",
        path: currentRoadPoints,
        properties: {}
    };

    try {
        const response = await fetch('/api/roads', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(roadData)
        });

        if (!response.ok) {
            throw new Error('Failed to save road');
        }

        // Clear current road points
        currentRoadPoints = [];
        
        // Refresh GeoJSON layer
        loadGeoJSON();
    } catch (error) {
        console.error('Error saving road:', error);
        alert('Failed to save road');
    }
}

// Load GeoJSON data
async function loadGeoJSON() {
    try {
        const response = await fetch('/api/geojson');
        const geojson = await response.json();
        
        // Clear existing GeoJSON layer if it exists
        if (window.geoJSONLayer) {
            map.removeLayer(window.geoJSONLayer);
        }

        // Create new GeoJSON layer
        window.geoJSONLayer = L.geoJSON(geojson, {
            style: function(feature) {
                return {
                    color: '#4f46e5',
                    weight: 3,
                    opacity: 0.7
                };
            },
            onEachFeature: function(feature, layer) {
                if (feature.properties) {
                    const id = feature.properties.id || '';
                    layer.bindPopup(`
                        <div>
                            <h3>${feature.properties.name}</h3>
                            <p>${feature.properties.description}</p>
                            <p>Type: ${feature.properties.type}</p>
                            <div class="mt-2 flex gap-2">
                                <button onclick="editRoad(${id})" class="px-2 py-1 bg-yellow-400 text-sm rounded">Edit</button>
                                <button onclick="deleteRoad(${id})" class="px-2 py-1 bg-red-500 text-white text-sm rounded">Delete</button>
                            </div>
                        </div>
                    `);
                }
            }
        }).addTo(map);
    } catch (error) {
        console.error('Error loading GeoJSON:', error);
    }
}

// Delete road by id
async function deleteRoad(id) {
    if (!id) return alert('Invalid road id');
    if (!confirm('Delete this road?')) return;
    try {
        const resp = await fetch(`/api/roads/${id}`, { method: 'DELETE' });
        if (resp.status === 204 || resp.ok) {
            loadGeoJSON();
        } else {
            throw new Error('Failed to delete road');
        }
    } catch (err) {
        console.error(err);
        alert('Failed to delete road');
    }
}

// Edit road by id (simple prompt-based)
async function editRoad(id) {
    if (!id) return alert('Invalid road id');
    try {
        const resp = await fetch(`/api/roads/${id}`);
        if (!resp.ok) throw new Error('Failed to fetch road');
        const road = await resp.json();

        const name = prompt('Name:', road.name) || road.name;
        const description = prompt('Description:', road.description) || road.description;

        const payload = Object.assign({}, road, { name, description });

        const put = await fetch(`/api/roads/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!put.ok) throw new Error('Failed to update road');
        loadGeoJSON();
    } catch (err) {
        console.error(err);
        alert('Failed to edit road');
    }
}

window.deleteRoad = deleteRoad;
window.editRoad = editRoad;