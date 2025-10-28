package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"

	"geographic-information-system/backend/models"

	"github.com/gorilla/mux"
)

type LocationHandler struct {
	locations []models.Location
}

func NewLocationHandler() *LocationHandler {
	return &LocationHandler{
		locations: make([]models.Location, 0),
	}
}

// GET /api/locations
func (h *LocationHandler) GetLocations(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(h.locations)
}

// POST /api/locations
func (h *LocationHandler) CreateLocation(w http.ResponseWriter, r *http.Request) {
	var location models.Location
	if err := json.NewDecoder(r.Body).Decode(&location); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	// Set ID (in a real app, this would be handled by the database)
	location.ID = len(h.locations) + 1
	h.locations = append(h.locations, location)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(location)
}

// GET /api/locations/{id}
func (h *LocationHandler) GetLocation(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	id, err := strconv.Atoi(vars["id"])
	if err != nil {
		http.Error(w, "Invalid location ID", http.StatusBadRequest)
		return
	}

	for _, location := range h.locations {
		if location.ID == id {
			w.Header().Set("Content-Type", "application/json")
			json.NewEncoder(w).Encode(location)
			return
		}
	}

	http.Error(w, "Location not found", http.StatusNotFound)
}

// PUT /api/locations/{id}
func (h *LocationHandler) UpdateLocation(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	id, err := strconv.Atoi(vars["id"])
	if err != nil {
		http.Error(w, "Invalid location ID", http.StatusBadRequest)
		return
	}

	var updatedLocation models.Location
	if err := json.NewDecoder(r.Body).Decode(&updatedLocation); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	for i, location := range h.locations {
		if location.ID == id {
			updatedLocation.ID = id
			h.locations[i] = updatedLocation
			w.Header().Set("Content-Type", "application/json")
			json.NewEncoder(w).Encode(updatedLocation)
			return
		}
	}

	http.Error(w, "Location not found", http.StatusNotFound)
}

// DELETE /api/locations/{id}
func (h *LocationHandler) DeleteLocation(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	id, err := strconv.Atoi(vars["id"])
	if err != nil {
		http.Error(w, "Invalid location ID", http.StatusBadRequest)
		return
	}

	for i, location := range h.locations {
		if location.ID == id {
			h.locations = append(h.locations[:i], h.locations[i+1:]...)
			w.WriteHeader(http.StatusNoContent)
			return
		}
	}

	http.Error(w, "Location not found", http.StatusNotFound)
}
