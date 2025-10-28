package models

type Road struct {
	ID          int                    `json:"id"`
	Name        string                 `json:"name"`
	Description string                 `json:"description"`
	Path        [][]float64            `json:"path"`
	Type        string                 `json:"type"` // highway, street, path, etc.
	Properties  map[string]interface{} `json:"properties"`
}
