package main

import (
	"fmt"
	"agro-gsc/database"
	"agro-gsc/models"
)

func main() {
	database.InitDB()
	var users []models.User
	database.DB.Find(&users)
	for _, u := range users {
		fmt.Printf("User %d: %s (%s)\n", u.ID, u.Name, u.Role)
	}
}
