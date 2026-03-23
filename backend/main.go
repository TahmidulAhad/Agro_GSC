package main

import (
	"agro-gsc/database"
	"agro-gsc/routes"
	"log"
)

func main() {
	log.Println("🌾 Agro-GSC: AI Agro-Tech Platform")
	log.Println("   SDP-02 | BGC Trust University Bangladesh")
	database.InitDB()
	r := routes.SetupRoutes()
	log.Println("🚀 Server running on http://localhost:8080")
	if err := r.Run(":8080"); err != nil {
		log.Fatal(err)
	}
}
