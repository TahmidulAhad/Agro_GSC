package handlers

import (
	"agro-gsc/database"
	"agro-gsc/models"
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"mime/multipart"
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

	// Save uploaded file
	file, err := c.FormFile("image")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No image provided"})
		return
	}

	os.MkdirAll("uploads", 0755)
	ext := filepath.Ext(file.Filename)
	fname := fmt.Sprintf("uploads/detect_%d_%d%s", userID, time.Now().Unix(), ext)
	c.SaveUploadedFile(file, fname)
	imageURL := "/" + fname

	// Forward image to Python ML Microservice
	f, err := os.Open(fname)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to read saved image"})
		return
	}
	defer f.Close()

	body := &bytes.Buffer{}
	writer := multipart.NewWriter(body)
	part, _ := writer.CreateFormFile("image", filepath.Base(fname))
	io.Copy(part, f)
	writer.Close()

	reqML, _ := http.NewRequest("POST", "http://localhost:5000/predict", body)
	reqML.Header.Set("Content-Type", writer.FormDataContentType())
	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Do(reqML)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "ML Service is not running. Please start the Python backend."})
		return
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		var errResp map[string]interface{}
		json.NewDecoder(resp.Body).Decode(&errResp)
		msg := "Failed to analyze image."
		if errResp["error"] != nil {
			msg = errResp["error"].(string)
		}
		c.JSON(http.StatusBadRequest, gin.H{"error": msg})
		return
	}

	var mlResult struct {
		Disease    string  `json:"disease"`
		Confidence float64 `json:"confidence"`
	}
	json.NewDecoder(resp.Body).Decode(&mlResult)

	// Format confidence
	confidence := mlResult.Confidence
	confidence = float64(int(confidence*10)) / 10

	status := "detected"
	if confidence < 80.0 {
		status = "expert_needed"
	}

	// For now, since the ML model returns a generic disease name (like "Tomato Bacterial Spot"),
	// and we might not have it in the DB perfectly matching, we'll try to find a DB match,
	// or create a generic response.
	var d models.Disease
	database.DB.Where("crop_id = ?", cropID).First(&d) // Get fallback disease if exact name doesn't match

	// Attempt exact match if possible
	var exactMatch models.Disease
	if database.DB.Where("name LIKE ?", "%"+mlResult.Disease+"%").First(&exactMatch).Error == nil {
		d = exactMatch
	} else {
		// Overwrite fallback name with the actual ML prediction
		d.Name = mlResult.Disease
		d.BanglaName = mlResult.Disease // Or use a translation API, but we just use English for now
	}

	if d.Treatment == "" {
		d.Treatment = "Consult an agricultural expert for specific treatment recommendations based on this AI diagnosis."
	}

	dbReq := models.Request{
		UserID:           userID,
		CropID:           cropID,
		ImageURL:         imageURL,
		PredictedDisease: d.Name,
		BanglaDisease:    d.BanglaName,
		Confidence:       confidence,
		Treatment:        d.Treatment,
		Status:           status,
	}
	database.DB.Create(&dbReq)
	database.DB.Preload("Crop").First(&dbReq, dbReq.ID)

	c.JSON(http.StatusOK, gin.H{
		"request":    dbReq,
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
