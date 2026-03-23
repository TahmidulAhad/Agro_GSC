package handlers

import (
	"agro-gsc/database"
	"agro-gsc/models"
	"fmt"
	"math/rand"
	"net/http"
	"os"
	"path/filepath"
	"time"

	"github.com/gin-gonic/gin"
)

func GetCrops(c *gin.Context) {
	var crops []models.Crop
	database.DB.Find(&crops)
	c.JSON(http.StatusOK, gin.H{"crops": crops})
}

func DetectDisease(c *gin.Context) {
	userID := c.GetUint("userID")

	var cropID uint
	fmt.Sscan(c.PostForm("crop_id"), &cropID)
	if cropID == 0 {
		cropID = 1
	}

	// Save uploaded image
	imageURL := ""
	if file, err := c.FormFile("image"); err == nil {
		os.MkdirAll("uploads", 0755)
		ext := filepath.Ext(file.Filename)
		fname := fmt.Sprintf("uploads/detect_%d_%d%s", userID, time.Now().Unix(), ext)
		c.SaveUploadedFile(file, fname)
		imageURL = "/" + fname
	}

	// Get diseases for crop
	var diseases []models.Disease
	database.DB.Where("crop_id = ?", cropID).Find(&diseases)
	if len(diseases) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No disease data for this crop"})
		return
	}

	// Mock CNN inference
	rng := rand.New(rand.NewSource(time.Now().UnixNano()))
	d := diseases[rng.Intn(len(diseases))]
	confidence := 68.0 + rng.Float64()*30.0
	confidence = float64(int(confidence*10)) / 10

	status := "detected"
	if confidence < 80.0 {
		status = "expert_needed"
	}

	req := models.Request{
		UserID:           userID,
		CropID:           cropID,
		ImageURL:         imageURL,
		PredictedDisease: d.Name,
		BanglaDisease:    d.BanglaName,
		Confidence:       confidence,
		Treatment:        d.Treatment,
		Status:           status,
	}
	database.DB.Create(&req)
	database.DB.Preload("Crop").First(&req, req.ID)

	c.JSON(http.StatusOK, gin.H{
		"request":    req,
		"disease":    d,
		"confidence": confidence,
		"status":     status,
		"forwarded_to_expert": status == "expert_needed",
		"message": func() string {
			if status == "expert_needed" {
				return fmt.Sprintf("AI confidence %.1f%% — Case forwarded to agricultural expert for review.", confidence)
			}
			return fmt.Sprintf("Disease detected with %.1f%% confidence. Treatment recommendation provided.", confidence)
		}(),
	})
}

func GetUserHistory(c *gin.Context) {
	userID := c.GetUint("userID")
	var reqs []models.Request
	database.DB.Preload("Crop").Where("user_id = ?", userID).Order("created_at desc").Find(&reqs)
	c.JSON(http.StatusOK, gin.H{"requests": reqs})
}

func GetExpertQueue(c *gin.Context) {
	var reqs []models.Request
	database.DB.Preload("Crop").Preload("User").
		Where("status = ?", "expert_needed").
		Order("created_at desc").Find(&reqs)
	c.JSON(http.StatusOK, gin.H{"requests": reqs})
}

func ResolveRequest(c *gin.Context) {
	expertID := c.GetUint("userID")
	id := c.Param("id")
	var input struct {
		ExpertNotes string `json:"expert_notes"`
		Treatment   string `json:"treatment"`
	}
	c.ShouldBindJSON(&input)
	database.DB.Model(&models.Request{}).Where("id = ?", id).Updates(map[string]interface{}{
		"status": "resolved", "expert_id": expertID,
		"expert_notes": input.ExpertNotes, "treatment": input.Treatment,
	})
	c.JSON(http.StatusOK, gin.H{"message": "Request resolved"})
}
