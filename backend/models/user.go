package models

import "gorm.io/gorm"

type User struct {
	gorm.Model
	Name         string `json:"name"`
	Phone        string `json:"phone" gorm:"uniqueIndex"`
	Role         string `json:"role"` // farmer, expert, admin
	Location     string `json:"location"`
	PasswordHash string `json:"-"`
	Language     string `json:"language" gorm:"default:en"`
}
