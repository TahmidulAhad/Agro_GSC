package main

import (
	"fmt"
	"agro-gsc/database"
    "golang.org/x/crypto/bcrypt"
)

func main() {
	database.InitDB()
    
    fp, _ := bcrypt.GenerateFromPassword([]byte("expert123"), bcrypt.DefaultCost)
    
    err := database.DB.Exec("INSERT INTO users (id, created_at, updated_at, name, phone, password_hash, role) VALUES (?, datetime('now'), datetime('now'), ?, ?, ?, ?)", 8, "Restored Expert", "01700000008", string(fp), "expert").Error
    
    if err != nil {
        fmt.Println("Error restoring User 8:", err)
    } else {
        fmt.Println("User 8 restored successfully!")
    }
}
