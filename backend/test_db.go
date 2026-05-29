package main

import (
	"fmt"
	"agro-gsc/database"
	"agro-gsc/models"
)

func main() {
	database.InitDB()
	var reqs []models.Request
	database.DB.Find(&reqs)
	for _, r := range reqs {
		if r.ExpertID != nil {
			fmt.Printf("Req %d: Status=%s, ExpertID=%d\n", r.ID, r.Status, *r.ExpertID)
		} else {
            fmt.Printf("Req %d: Status=%s, ExpertID=nil\n", r.ID, r.Status)
        }
	}
}
