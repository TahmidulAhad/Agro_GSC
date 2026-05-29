package main

import (
	"fmt"
	"agro-gsc/database"
)

func main() {
	database.InitDB()
    
    err := database.DB.Exec("UPDATE users SET deleted_at = NULL WHERE id = ?", 8).Error
    
    if err != nil {
        fmt.Println("Error restoring User 8:", err)
    } else {
        fmt.Println("User 8 restored successfully!")
    }
}
