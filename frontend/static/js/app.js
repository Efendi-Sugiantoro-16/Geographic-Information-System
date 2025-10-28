document.addEventListener('DOMContentLoaded', function() {
    const locationForm = document.getElementById('locationForm');
    
    locationForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('name').value,
            description: document.getElementById('description').value,
            type: document.getElementById('type').value,
            latitude: map.getCenter().lat,
            longitude: map.getCenter().lng
        };
        
        try {
            const response = await fetch('/api/locations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });
            
            if (!response.ok) {
                throw new Error('Failed to save location');
            }
            
            // Clear form
            locationForm.reset();
            
            // Refresh locations on the map
            loadLocations();
            
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to save location');
        }
    });
});

// Delete location by id
async function deleteLocation(id) {
    if (!confirm('Delete this location?')) return;
    try {
        const response = await fetch(`/api/locations/${id}`, {
            method: 'DELETE'
        });
        if (response.status === 204 || response.ok) {
            loadLocations();
            loadGeoJSON && loadGeoJSON();
        } else {
            throw new Error('Failed to delete');
        }
    } catch (err) {
        console.error(err);
        alert('Failed to delete location');
    }
}

// Edit location by id
async function editLocation(id) {
    try {
        const resp = await fetch(`/api/locations/${id}`);
        if (!resp.ok) throw new Error('Failed to fetch location');
        const loc = await resp.json();

        const name = prompt('Name:', loc.name) || loc.name;
        const description = prompt('Description:', loc.description) || loc.description;
        const type = prompt('Type (point/area):', loc.type) || loc.type;

        // For points, keep lat/lng. For areas, keep coordinates
        const payload = Object.assign({}, loc, {
            name,
            description,
            type
        });

        const put = await fetch(`/api/locations/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!put.ok) throw new Error('Failed to update');
        loadLocations();
        loadGeoJSON && loadGeoJSON();
    } catch (err) {
        console.error(err);
        alert('Failed to edit location');
    }
}

// Expose to global scope so popups can call
window.deleteLocation = deleteLocation;
window.editLocation = editLocation;