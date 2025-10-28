package main

import (
	"log"
	"net/http"
	"path/filepath"

	"geographic-information-system/backend/api/handlers"
	"geographic-information-system/backend/config"

	"github.com/gorilla/mux"
)

func main() {
	// Load configuration
	cfg, err := config.LoadConfig()
	if err != nil {
		log.Fatal("Error loading config:", err)
	}

	// Create router
	r := mux.NewRouter()

	// Initialize handlers
	locationHandler := handlers.NewLocationHandler()
	roadHandler := handlers.NewRoadHandler()

	// API routes
	api := r.PathPrefix("/api").Subrouter()
	api.HandleFunc("/locations", locationHandler.GetLocations).Methods("GET")
	api.HandleFunc("/locations", locationHandler.CreateLocation).Methods("POST")
	api.HandleFunc("/locations/{id}", locationHandler.GetLocation).Methods("GET")
	api.HandleFunc("/locations/{id}", locationHandler.UpdateLocation).Methods("PUT")
	api.HandleFunc("/locations/{id}", locationHandler.DeleteLocation).Methods("DELETE")

	// Road routes
	api.HandleFunc("/roads", roadHandler.GetRoads).Methods("GET")
	api.HandleFunc("/roads", roadHandler.CreateRoad).Methods("POST")
	api.HandleFunc("/geojson", roadHandler.GetGeoJSON).Methods("GET")
	api.HandleFunc("/roads/{id}", roadHandler.GetRoad).Methods("GET")
	api.HandleFunc("/roads/{id}", roadHandler.UpdateRoad).Methods("PUT")
	api.HandleFunc("/roads/{id}", roadHandler.DeleteRoad).Methods("DELETE")

	// Serve static files under /static/ -> frontend/static/
	r.PathPrefix("/static/").Handler(http.StripPrefix("/static/", http.FileServer(http.Dir(filepath.Join("frontend", "static")))))

	// Serve index.html
	r.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		http.ServeFile(w, r, filepath.Join("frontend", "templates", "index.html"))
	})

	// Start server
	log.Printf("Server starting on port %s...\n", cfg.Server.Port)
	if err := http.ListenAndServe(":"+cfg.Server.Port, r); err != nil {
		log.Fatal(err)
	}
}
