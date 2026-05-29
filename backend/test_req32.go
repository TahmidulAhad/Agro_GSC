package main

import (
	"fmt"
	"agro-gsc/database"
	"agro-gsc/models"
)

func main() {
	database.InitDB()
	var req models.Request
	database.DB.First(&req, 32)
	
    fmt.Printf("Req 32: Status=%s, UserID=%d\n", req.Status, req.UserID)
    if req.ExpertID != nil {
        fmt.Printf("ExpertID=%d\n", *req.ExpertID)
    } else {
        fmt.Printf("ExpertID=nil\n")
    }
}
