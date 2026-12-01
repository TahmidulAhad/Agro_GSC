package main

import (
	"agro-gsc/database"
	"agro-gsc/routes"
	"bufio"
	"log"
	"net/http"
	"os"
	"strings"
	"time"
)

func loadEnv(filename string) {
	f, err := os.Open(filename)
	if err != nil {
		return
	}
	defer f.Close()
	scanner := bufio.NewScanner(f)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		parts := strings.SplitN(line, "=", 2)
		if len(parts) == 2 {
			os.Setenv(strings.TrimSpace(parts[0]), strings.TrimSpace(parts[1]))
		}
	}
}

// probeLeafModel checks whether the local leaf-disease ML service
// (ml-leaf/, ML_LEAF_URL, default http://localhost:8001) answers /health.
// A short timeout keeps a down service from slowing startup.
func probeLeafModel() bool {
	url := os.Getenv("ML_LEAF_URL")
	if strings.TrimSpace(url) == "" {
		url = "http://localhost:8001"
	}
	url = strings.TrimSuffix(url, "/")
	client := &http.Client{Timeout: 2 * time.Second}
	resp, err := client.Get(url + "/health")
	if err != nil {
		return false
	}
	defer resp.Body.Close()
	return resp.StatusCode == http.StatusOK
}

func main() {
	loadEnv(".env")
	log.Println("🌱 Agro-GSC: AI Agro-Tech Platform")
	log.Println("   SDP-02 | BGC Trust University Bangladesh")

	if os.Getenv("GEMINI_API_KEY") != "" {
		log.Println("✅ Gemini Vision AI: Connected")
	} else {
		log.Println("⚠️  GEMINI_API_KEY not set — disease detection will fail")
	}

	if probeLeafModel() {
		log.Println("✅ Local leaf model: connected")
	} else {
		log.Println("⚠️  Local leaf model: unavailable")
	}

	database.InitDB()
	r := routes.SetupRoutes()
	log.Println("🚀 Server running on http://localhost:8080")
	if err := r.Run(":8080"); err != nil {
		log.Fatal(err)
	}
}
