package main

import (
	"fmt"
	"agro-gsc/database"
	"agro-gsc/models"
)

func main() {
	database.InitDB()
	var reqs []models.Request
	expertID := uint(8)
	database.DB.Where("(status = ? AND expert_id IS NULL) OR (status = ? AND expert_id = ?)", "expert_needed", "expert_accepted", expertID).Find(&reqs)
	fmt.Printf("Query returned %d requests for expertID 8\n", len(reqs))
    for _, r := range reqs {
        fmt.Printf("Req %d: %s\n", r.ID, r.Status)
    }
}
