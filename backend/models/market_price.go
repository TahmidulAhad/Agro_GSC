package models

import (
	"gorm.io/gorm"
	"time"
)

type MarketPrice struct {
	gorm.Model
	MarketName string    `json:"market_name"`
	CropID     uint      `json:"crop_id"`
	Crop       Crop      `json:"crop,omitempty" gorm:"foreignKey:CropID"`
	Wholesale  float64   `json:"wholesale"`
	Retail     float64   `json:"retail"`
	Unit       string    `json:"unit" gorm:"default:kg"`
	FetchedAt  time.Time `json:"fetched_at"`
}
