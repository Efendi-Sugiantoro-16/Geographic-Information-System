package config

type Config struct {
	Database struct {
		Host     string
		Port     string
		User     string
		Password string
		DBName   string
	}
	Server struct {
		Port string
	}
}

func LoadConfig() (*Config, error) {
	cfg := &Config{}

	// Set default values
	cfg.Database.Host = "localhost"
	cfg.Database.Port = "5432"
	cfg.Database.User = "postgres"
	cfg.Database.DBName = "gis_db"
	cfg.Server.Port = "8080"

	return cfg, nil
}
