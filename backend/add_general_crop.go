package main

import (
	"agro-gsc/database"
	"agro-gsc/models"
	"fmt"
)

func main() {
	database.InitDB()
	var crop models.Crop
	if err := database.DB.Where("name = ?", "General / Others (অন্যান্য)").First(&crop).Error; err != nil {
		crop = models.Crop{Name: "General / Others (অন্যান্য)", Category: "General", Emoji: "🌿"}
		database.DB.Create(&crop)
		fmt.Println("Added General crop")
	} else {
		fmt.Println("Already exists")
	}
}
