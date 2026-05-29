package main

import (
	"fmt"
	"agro-gsc/database"
	"agro-gsc/models"
)

func main() {
	database.InitDB()
	var user models.User
	err := database.DB.First(&user, 8).Error
	if err != nil {
		fmt.Printf("User 8 NOT FOUND: %v\n", err)
	} else {
		fmt.Printf("User 8 found: ID=%d, Name=%s\n", user.ID, user.Name)
	}
}
