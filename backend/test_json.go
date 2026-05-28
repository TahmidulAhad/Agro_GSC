package main

import (
	"agro-gsc/models"
	"encoding/json"
	"fmt"
)

func main() {
	r := models.Request{
		User: models.User{
			Name: "Test Farmer",
		},
	}
	b, _ := json.Marshal(r)
	fmt.Println(string(b))
}
