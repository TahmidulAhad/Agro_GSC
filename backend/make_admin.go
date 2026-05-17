package main

import (
	"agro-gsc/database"
	"agro-gsc/models"
	"fmt"
)

func main() {
	database.InitDB()
	
	var users []models.User
	if err := database.DB.Find(&users).Error; err != nil {
		fmt.Println("Error finding users:", err)
		return
	}

	for _, u := range users {
		u.Role = "admin"
		if err := database.DB.Save(&u).Error; err != nil {
			fmt.Println("Error updating user", u.ID, ":", err)
		} else {
			fmt.Printf("User %s (Phone: %s) is now an admin!\n", u.Name, u.Phone)
		}
	}
	fmt.Println("Done updating roles.")
}
