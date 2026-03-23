package models

import "gorm.io/gorm"

type ChatMessage struct {
	gorm.Model
	RequestID  uint   `json:"request_id"`
	SenderID   uint   `json:"sender_id"`
	SenderName string `json:"sender_name" gorm:"-"`
	Message    string `json:"message"`
}
