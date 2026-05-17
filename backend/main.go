package main

import (
	"agro-gsc/database"
	"agro-gsc/routes"
	"bufio"
	"log"
	"os"
	"strings"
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

func main() {
	loadEnv(".env")
	log.Println("🌾 Agro-GSC: AI Agro-Tech Platform")
	log.Println("   SDP-02 | BGC Trust University Bangladesh")

	if os.Getenv("GEMINI_API_KEY") != "" {
		log.Println("✅ Gemini Vision AI: Connected")
	} else {
		log.Println("⚠️  GEMINI_API_KEY not set — disease detection will fail")
	}

	database.InitDB()
	r := routes.SetupRoutes()
	log.Println("🚀 Server running on http://localhost:8080")
	if err := r.Run(":8080"); err != nil {
		log.Fatal(err)
	}
}
