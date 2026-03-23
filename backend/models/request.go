package models

import "gorm.io/gorm"

type Request struct {
	gorm.Model
	UserID           uint    `json:"user_id"`
	User             User    `json:"user,omitempty" gorm:"foreignKey:UserID"`
	CropID           uint    `json:"crop_id"`
	Crop             Crop    `json:"crop,omitempty" gorm:"foreignKey:CropID"`
	ImageURL         string  `json:"image_url"`
	PredictedDisease string  `json:"predicted_disease"`
	BanglaDisease    string  `json:"bangla_disease"`
	Confidence       float64 `json:"confidence"`
	Treatment        string  `json:"treatment"`
	Status           string  `json:"status"` // detected, expert_needed, resolved
	ExpertID         *uint   `json:"expert_id,omitempty"`
	ExpertNotes      string  `json:"expert_notes,omitempty"`
}
