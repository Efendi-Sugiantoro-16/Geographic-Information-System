package models

import (
	"time"
)

type Location struct {
	ID          int                    `json:"id"`
	Name        string                 `json:"name"`
	Description string                 `json:"description"`
	Latitude    float64                `json:"latitude"`
	Longitude   float64                `json:"longitude"`
	Type        string                 `json:"type"`
	Properties  map[string]interface{} `json:"properties"`
	CreatedAt   time.Time              `json:"created_at"`
	UpdatedAt   time.Time              `json:"updated_at"`
}
