package models

import "gorm.io/gorm"

type Disease struct {
	gorm.Model
	CropID     uint   `json:"crop_id"`
	Crop       Crop   `json:"crop,omitempty" gorm:"foreignKey:CropID"`
	Name       string `json:"name"`
	BanglaName string `json:"bangla_name"`
	Symptoms   string `json:"symptoms"`
	Treatment  string `json:"treatment"`
	Severity   string `json:"severity"` // low, medium, high
}
