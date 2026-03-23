package models

import "gorm.io/gorm"

type Crop struct {
	gorm.Model
	Name     string    `json:"name"`
	Category string    `json:"category"`
	Emoji    string    `json:"emoji"`
	Diseases []Disease `json:"diseases,omitempty" gorm:"foreignKey:CropID"`
}
