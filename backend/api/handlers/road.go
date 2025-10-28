package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"

	"geographic-information-system/backend/models"

	"github.com/gorilla/mux"
)

type RoadHandler struct {
	roads []models.Road
}

func NewRoadHandler() *RoadHandler {
	return &RoadHandler{
		roads: make([]models.Road, 0),
	}
}

// GET /api/roads
func (h *RoadHandler) GetRoads(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(h.roads)
}

// POST /api/roads
func (h *RoadHandler) CreateRoad(w http.ResponseWriter, r *http.Request) {
	var road models.Road
	if err := json.NewDecoder(r.Body).Decode(&road); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	road.ID = len(h.roads) + 1
	h.roads = append(h.roads, road)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(road)
}

// GET /api/geojson
func (h *RoadHandler) GetGeoJSON(w http.ResponseWriter, r *http.Request) {
	features := make([]map[string]interface{}, 0)

	// Convert roads to GeoJSON features
	for _, road := range h.roads {
		feature := map[string]interface{}{
			"type": "Feature",
			"geometry": map[string]interface{}{
				"type":        "LineString",
				"coordinates": road.Path,
			},
			"properties": map[string]interface{}{
				"id":          road.ID,
				"name":        road.Name,
				"description": road.Description,
				"type":        road.Type,
			},
		}
		features = append(features, feature)
	}

	// Create GeoJSON FeatureCollection
	geoJSON := map[string]interface{}{
		"type":     "FeatureCollection",
		"features": features,
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(geoJSON)
}

// GET /api/roads/{id}
func (h *RoadHandler) GetRoad(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	id, err := strconv.Atoi(vars["id"])
	if err != nil {
		http.Error(w, "Invalid road ID", http.StatusBadRequest)
		return
	}

	for _, road := range h.roads {
		if road.ID == id {
			w.Header().Set("Content-Type", "application/json")
			json.NewEncoder(w).Encode(road)
			return
		}
	}

	http.Error(w, "Road not found", http.StatusNotFound)
}

// PUT /api/roads/{id}
func (h *RoadHandler) UpdateRoad(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	id, err := strconv.Atoi(vars["id"])
	if err != nil {
		http.Error(w, "Invalid road ID", http.StatusBadRequest)
		return
	}

	var updatedRoad models.Road
	if err := json.NewDecoder(r.Body).Decode(&updatedRoad); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	for i, road := range h.roads {
		if road.ID == id {
			updatedRoad.ID = id
			h.roads[i] = updatedRoad
			w.Header().Set("Content-Type", "application/json")
			json.NewEncoder(w).Encode(updatedRoad)
			return
		}
	}

	http.Error(w, "Road not found", http.StatusNotFound)
}

// DELETE /api/roads/{id}
func (h *RoadHandler) DeleteRoad(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	id, err := strconv.Atoi(vars["id"])
	if err != nil {
		http.Error(w, "Invalid road ID", http.StatusBadRequest)
		return
	}

	for i, road := range h.roads {
		if road.ID == id {
			h.roads = append(h.roads[:i], h.roads[i+1:]...)
			w.WriteHeader(http.StatusNoContent)
			return
		}
	}

	http.Error(w, "Road not found", http.StatusNotFound)
}
