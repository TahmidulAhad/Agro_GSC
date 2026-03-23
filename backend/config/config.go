package config

import "os"

type Config struct {
	JWTSecret string
	Port      string
	DBPath    string
}

func Get() Config {
	return Config{
		JWTSecret: getEnv("JWT_SECRET", "agro-gsc-sdp02-secret-bgctub"),
		Port:      getEnv("PORT", "8080"),
		DBPath:    getEnv("DB_PATH", "agro_gsc.db"),
	}
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
