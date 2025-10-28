# Geographic Information System (Simple)

A small Go backend and static frontend that serves a Leaflet map and simple CRUD endpoints for locations and roads.

## Requirements
- Go 1.20+ installed
- (Optional) PostgreSQL + PostGIS if you later want DB persistence

## Run (PowerShell)
Open PowerShell in the repository root and run:

```powershell
cd "c:\Belajar Matkul SIG-GIS SMT 5\Geographic-Information-System"
# download dependencies and tidy
go mod tidy
# run the server
go run main.go
```

Server will start on port 8080 by default. Open in browser:

http://localhost:8080

## What the server serves
- `GET /` -> `frontend/templates/index.html` (map app)
- `GET /static/*` -> static frontend assets from `frontend/static/`
- REST API under `/api`:
	- `GET /api/locations` (in-memory)
	- `POST /api/locations`
	- `GET /api/roads`
	- `POST /api/roads`
	- `GET /api/geojson` -> returns roads as GeoJSON FeatureCollection

## Notes
- Data is currently stored in memory (application restart clears data).
- If the server exits immediately when you run it in your environment, make sure you're running the `go run main.go` command manually in a terminal (the editor's run may cancel the process). Also check firewall or other software that might interfere with server processes.

## Next steps (suggested)
- Persist data to PostgreSQL + PostGIS
- Add authentication
- Add edit/delete UI for roads/locations
- Export/import GeoJSON
