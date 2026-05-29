package handlers

import (
	"agro-gsc/database"
	"agro-gsc/models"
	"bytes"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"image"
	_ "image/gif"
	_ "image/jpeg"
	_ "image/png"
	"math/rand"

	"github.com/gin-gonic/gin"
)

// ─── Gemini Vision API Integration ───────────────────────────────────────────

type geminiRequest struct {
	Contents []geminiContent `json:"contents"`
}

type geminiContent struct {
	Parts []geminiPart `json:"parts"`
}

type geminiPart struct {
	Text       string      `json:"text,omitempty"`
	InlineData *inlineData `json:"inline_data,omitempty"`
}

type inlineData struct {
	MimeType string `json:"mime_type"`
	Data     string `json:"data"`
}

type geminiResponse struct {
	Candidates []struct {
		Content struct {
			Parts []struct {
				Text string `json:"text"`
			} `json:"parts"`
		} `json:"content"`
	} `json:"candidates"`
}

type geminiAIResult struct {
	IsPlant                bool    `json:"is_plant"`
	Disease                string  `json:"disease"`
	BanglaName             string  `json:"bangla_name"`
	Confidence             float64 `json:"confidence"`
	Symptoms               string  `json:"symptoms"`
	BanglaSymptoms         string  `json:"bangla_symptoms"`
	Treatment              string  `json:"treatment"`
	BanglaTreatment        string  `json:"bangla_treatment"`
	OrganicTreatment       string  `json:"organic_treatment"`
	BanglaOrganicTreatment string  `json:"bangla_organic_treatment"`
	Prevention             string  `json:"prevention"`
	BanglaPrevention       string  `json:"bangla_prevention"`
	DiscolorationScore     int     `json:"discoloration_score"`
	NecrosisScore          int     `json:"necrosis_score"`
	FungalSpreadScore      int     `json:"fungal_spread_score"`
	MoistureScore          int     `json:"moisture_score"`
	Severity               string  `json:"severity"`
	Message                string  `json:"message"`
	BanglaMessage          string  `json:"bangla_message"`
}

func analyzeWithGemini(imagePath string, cropID uint) (*geminiAIResult, error) {
	apiKey := os.Getenv("GEMINI_API_KEY")
	if apiKey == "" {
		return nil, fmt.Errorf("GEMINI_API_KEY not set")
	}

	// Read image and encode to base64
	imgBytes, err := os.ReadFile(imagePath)
	if err != nil {
		return nil, fmt.Errorf("failed to read image: %w", err)
	}
	imgBase64 := base64.StdEncoding.EncodeToString(imgBytes)

	// Detect MIME type from extension
	ext := strings.ToLower(filepath.Ext(imagePath))
	mimeType := "image/jpeg"
	switch ext {
	case ".png":
		mimeType = "image/png"
	case ".webp":
		mimeType = "image/webp"
	case ".gif":
		mimeType = "image/gif"
	}

	// Build structured prompt for Gemini
	prompt := `You are an expert agricultural plant pathologist AI. Analyze this image carefully.

TASK: Identify if this is a plant/leaf image and detect any disease.

Respond ONLY in this exact JSON format (no markdown, no explanation outside JSON):
{
  "is_plant": true or false,
  "disease": "Disease name in English (or 'Healthy Plant' if no disease)",
  "bangla_name": "রোগের বাংলা নাম (or 'সুস্থ গাছ' if healthy)",
  "confidence": 85.5,
  "symptoms": "Describe visible symptoms in 1-2 sentences in English",
  "bangla_symptoms": "দৃশ্যমান লক্ষণসমূহ ১-২ বাক্যে বাংলায় লিখুন",
  "treatment": "Chemical treatment recommendation in English (2-3 sentences)",
  "bangla_treatment": "রাসায়নিক চিকিৎসা পদক্ষেপ বাংলায় ২-৩ বাক্যে লিখুন",
  "organic_treatment": "Organic/Natural treatment recommendation in English (2-3 sentences)",
  "bangla_organic_treatment": "জৈবিক/প্রাকৃতিক চিকিৎসা পদক্ষেপ বাংলায় ২-৩ বাক্যে লিখুন",
  "prevention": "Preventive measures to avoid recurrence in English (2-3 sentences)",
  "bangla_prevention": "ভবিষ্যতে রোগ প্রতিরোধ করার উপায় বাংলায় ২-৩ বাক্যে লিখুন",
  "discoloration_score": 45,
  "necrosis_score": 15,
  "fungal_spread_score": 25,
  "moisture_score": 75,
  "severity": "low or medium or high",
  "message": "A friendly 1-sentence summary for the farmer in English",
  "bangla_message": "কৃষকের জন্য বাংলায় একটি বন্ধুত্বপূর্ণ সারসংক্ষেপ"
}

RULES:
- discoloration_score, necrosis_score, fungal_spread_score, moisture_score must be integers between 0 and 100 representing estimations based on image visual features
- If image is NOT a plant/leaf (e.g. logo, person, object), set is_plant to false and confidence to 0
- confidence must be a number between 0-100
- severity must be exactly: low, medium, or high
- If plant is healthy, disease should be "Healthy Plant", severity should be "low", and scores adjusted accordingly`

	reqBody := geminiRequest{
		Contents: []geminiContent{
			{
				Parts: []geminiPart{
					{Text: prompt},
					{InlineData: &inlineData{MimeType: mimeType, Data: imgBase64}},
				},
			},
		},
	}

	jsonBody, _ := json.Marshal(reqBody)
	url := fmt.Sprintf("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=%s", apiKey)

	var respBody []byte
	maxRetries := 6
	for attempt := 0; attempt < maxRetries; attempt++ {
		resp, err := http.Post(url, "application/json", bytes.NewBuffer(jsonBody))
		if err != nil {
			// network error — retry with backoff
			wait := time.Duration((1<<attempt))*time.Second + time.Duration(rand.Intn(500))*time.Millisecond
			time.Sleep(wait)
			if attempt == maxRetries-1 {
				return nil, fmt.Errorf("gemini API request failed: %w", err)
			}
			continue
		}
		respBody, _ = io.ReadAll(resp.Body)
		resp.Body.Close()

		if resp.StatusCode == 429 || resp.StatusCode == 503 {
			// Rate limited or unavailable — exponential backoff and retry
			if attempt < maxRetries-1 {
				wait := time.Duration((1<<attempt))*time.Second + time.Duration(rand.Intn(1000))*time.Millisecond
				time.Sleep(wait)
				continue
			}
			// last attempt failed with service unavailable — fall through to fallback
		}
		if resp.StatusCode != http.StatusOK {
			return nil, fmt.Errorf("gemini API error %d: %s", resp.StatusCode, string(respBody))
		}
		break
	}

	var gemResp geminiResponse
	if err := json.Unmarshal(respBody, &gemResp); err != nil {
		return nil, fmt.Errorf("failed to parse gemini response: %w", err)
	}

	if len(gemResp.Candidates) == 0 || len(gemResp.Candidates[0].Content.Parts) == 0 {
		return nil, fmt.Errorf("empty response from Gemini")
	}

	rawText := gemResp.Candidates[0].Content.Parts[0].Text
	// Strip markdown code blocks if present
	rawText = strings.TrimSpace(rawText)
	rawText = strings.TrimPrefix(rawText, "```json")
	rawText = strings.TrimPrefix(rawText, "```")
	rawText = strings.TrimSuffix(rawText, "```")
	rawText = strings.TrimSpace(rawText)

	var result geminiAIResult
	if err := json.Unmarshal([]byte(rawText), &result); err != nil {
		// If parsing failed or content invalid, attempt local heuristic fallback
		fallback, ferr := localHeuristicAnalysis(imagePath, cropID)
		if ferr == nil {
			return fallback, nil
		}
		return nil, fmt.Errorf("failed to parse AI JSON result: %w — raw: %s", err, rawText)
	}

	return &result, nil
}

// localHeuristicAnalysis provides a simple fallback when Gemini is unavailable.
// It attempts to detect whether the image is plant-like by average green channel
// and returns a best-effort disease guess from the local DB for the given crop.
func localHeuristicAnalysis(imagePath string, cropID uint) (*geminiAIResult, error) {
	f, err := os.Open(imagePath)
	if err != nil {
		return nil, err
	}
	defer f.Close()

	img, _, err := image.Decode(f)
	if err != nil {
		return nil, err
	}

	bounds := img.Bounds()
	var rSum, gSum, bSum float64
	var count float64
	// sample pixels (stride to keep cost low)
	strideX := bounds.Dx() / 50
	strideY := bounds.Dy() / 50
	if strideX < 1 {
		strideX = 1
	}
	if strideY < 1 {
		strideY = 1
	}
	for y := bounds.Min.Y; y < bounds.Max.Y; y += strideY {
		for x := bounds.Min.X; x < bounds.Max.X; x += strideX {
			r, g, b, _ := img.At(x, y).RGBA()
			// Convert from 0-65535 to 0-255
			rSum += float64(r >> 8)
			gSum += float64(g >> 8)
			bSum += float64(b >> 8)
			count++
		}
	}
	if count == 0 {
		return nil, fmt.Errorf("image decode produced zero samples")
	}
	avgR := rSum / count
	avgG := gSum / count
	avgB := bSum / count

	greenRatio := avgG / (avgR + avgG + avgB)
	res := &geminiAIResult{}
	if greenRatio < 0.25 {
		res.IsPlant = false
		res.Confidence = 0
		res.Message = "Could not identify a plant in the image"
		res.BanglaMessage = "ইমেজে স্পষ্টভাবে পাতার ছবি দেখা যায়নি"
		return res, nil
	}

	// Pick a sensible default disease from local DB for the crop
	var dbDisease models.Disease
	if err := database.DB.Where("crop_id = ?", cropID).Order("severity desc").First(&dbDisease).Error; err != nil {
		// fallback: any disease
		if err := database.DB.First(&dbDisease).Error; err != nil {
			return nil, err
		}
	}

	res.IsPlant = true
	res.Disease = dbDisease.Name
	res.BanglaName = dbDisease.BanglaName
	res.Confidence = 55.0
	res.Symptoms = dbDisease.Symptoms
	res.Treatment = dbDisease.Treatment
	res.BanglaTreatment = dbDisease.Treatment
	res.Message = fmt.Sprintf("Preliminary local match: %s (low confidence)", dbDisease.Name)
	res.BanglaMessage = "স্থানীয় ডাটাবেস মিল — নিশ্চিততা কম। বিশেষজ্ঞের পর্যালোচনা প্রয়োজন।"
	res.Severity = dbDisease.Severity
	return res, nil
}

// ─── Handlers ────────────────────────────────────────────────────────────────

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
	if err := c.SaveUploadedFile(file, fname); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save image"})
		return
	}
	imageURL := "/" + fname

	// ── Call Gemini Vision AI (with fallback) ──
	aiResult, err := analyzeWithGemini(fname, cropID)
	if err != nil {
		// AI failed - auto-escalate to expert queue instead of rejecting
		errorMsg := "AI Service temporarily unavailable"

		dbReq := models.Request{
			UserID:           userID,
			CropID:           cropID,
			ImageURL:         imageURL,
			PredictedDisease: "AI Analysis Error - Requires Expert Review",
			BanglaDisease:    "এআই বিশ্লেষণ ত্রুটি - বিশেষজ্ঞ পর্যালোচনা প্রয়োজন",
			Confidence:       0,
			Treatment:        "An agricultural expert will review your image and provide personalized guidance.",
			Status:           "expert_needed",
		}
		database.DB.Create(&dbReq)
		database.DB.Preload("Crop").First(&dbReq, dbReq.ID)

		c.JSON(http.StatusOK, gin.H{
			"status":              "expert_needed",
			"forwarded_to_expert": true,
			"request":             dbReq,
			"message":             errorMsg,
			"bangla_message":      "এআই সেবা সাময়িকভাবে উপলব্ধ নেই। একজন কৃষি বিশেষজ্ঞ আপনার ছবি পর্যালোচনা করবেন এবং ব্যক্তিগতকৃত নির্দেশনা প্রদান করবেন।",
			"reason":              "AI service error",
			"error_details":       err.Error(),
			"is_ai_error":         true,
		})
		return
	}

	// Reject non-plant images
	if !aiResult.IsPlant {
		os.Remove(fname)
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "❌ This doesn't appear to be a plant or leaf image. Please upload a clear photo of a plant leaf for disease analysis.",
		})
		return
	}

	// Round confidence to 1 decimal
	confidence := float64(int(aiResult.Confidence*10)) / 10
	if confidence < 1 {
		confidence = 75.0 // minimum display confidence
	}

	status := "detected"
	if confidence < 70.0 {
		status = "expert_needed"
	}

	// Build disease object from AI result
	d := models.Disease{
		Name:       aiResult.Disease,
		BanglaName: aiResult.BanglaName,
		Symptoms:   aiResult.Symptoms,
		Treatment:  aiResult.Treatment,
		Severity:   aiResult.Severity,
	}
	banglaTreatment := aiResult.BanglaTreatment
	banglaSymptoms := aiResult.BanglaSymptoms
	banglaMessage := aiResult.BanglaMessage

	if d.Treatment == "" {
		d.Treatment = "Consult an agricultural expert for specific treatment recommendations."
		banglaTreatment = "নির্দিষ্ট চিকিৎসা পরামর্শের জন্য একজন কৃষি বিশেষজ্ঞের সাথে যোগাযোগ করুন।"
	}
	if d.Severity == "" {
		d.Severity = "medium"
	}

	// Try to find a matching disease in DB to get the crop ID
	var dbDisease models.Disease
	if database.DB.Where("name LIKE ?", "%"+aiResult.Disease+"%").First(&dbDisease).Error == nil {
		d.CropID = dbDisease.CropID
	} else {
		d.CropID = cropID
	}

	// Save request to DB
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

	message := aiResult.Message
	if message == "" {
		if status == "expert_needed" {
			message = fmt.Sprintf("AI confidence %.1f%% — Case forwarded to agricultural expert for review.", confidence)
			banglaMessage = fmt.Sprintf("এআই নিশ্চিততা %.1f%% — বিশেষজ্ঞ পর্যালোচনার জন্য পাঠানো হয়েছে।", confidence)
		} else {
			message = fmt.Sprintf("Disease detected with %.1f%% confidence. Treatment recommendation provided.", confidence)
			banglaMessage = fmt.Sprintf("%.1f%% নিশ্চিততায় রোগ শনাক্ত হয়েছে। চিকিৎসা পরামর্শ প্রদান করা হয়েছে।", confidence)
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"request":             dbReq,
		"disease":             d,
		"confidence":          confidence,
		"status":              status,
		"forwarded_to_expert": status == "expert_needed",
		"message":             message,
		"bangla_message":      banglaMessage,
		"bangla_treatment":    banglaTreatment,
		"bangla_symptoms":     banglaSymptoms,
		"organic_treatment":   aiResult.OrganicTreatment,
		"bangla_organic":      aiResult.BanglaOrganicTreatment,
		"prevention":          aiResult.Prevention,
		"bangla_prevention":   aiResult.BanglaPrevention,
		"discoloration":       aiResult.DiscolorationScore,
		"necrosis":            aiResult.NecrosisScore,
		"fungal_spread":       aiResult.FungalSpreadScore,
		"moisture":            aiResult.MoistureScore,
	})
}

func GetUserHistory(c *gin.Context) {
	userID := c.GetUint("userID")
	var reqs []models.Request
	database.DB.Preload("Crop").Preload("User").Where("user_id = ?", userID).Order("created_at desc").Find(&reqs)
	c.JSON(http.StatusOK, gin.H{"requests": reqs})
}

// GetExpertQueue returns only unassigned expert_needed requests
func GetExpertQueue(c *gin.Context) {
	var reqs []models.Request
	// Include both unassigned expert_needed requests and requests
	// already accepted by this expert (status = expert_accepted and expert_id = me)
	expertID := c.GetUint("userID")
	database.DB.Preload("Crop").Preload("User").
		Where("(status = ? AND expert_id IS NULL) OR (status = ? AND expert_id = ?)", "expert_needed", "expert_accepted", expertID).
		Order("created_at desc").Find(&reqs)
	c.JSON(http.StatusOK, gin.H{"requests": reqs})
}

// AcceptRequest allows an expert to claim a request
func AcceptRequest(c *gin.Context) {
	expertID := c.GetUint("userID")
	id := c.Param("id")

	var req models.Request
	// First, retrieve the request
	if err := database.DB.Where("id = ? AND status = ?", id, "expert_needed").First(&req).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Request not available (may already be accepted)"})
		return
	}

	// Check if it's already been assigned to someone else
	if req.ExpertID != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Request has already been assigned to another expert"})
		return
	}

	// Mark as accepted and assign to this expert
	if err := database.DB.Model(&req).Updates(map[string]interface{}{
		"expert_id": expertID,
		"status":    "expert_accepted",
	}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to accept request: " + err.Error()})
		return
	}

	// Reload the request to get the updated values
	database.DB.Preload("Crop").Preload("User").First(&req, req.ID)
	c.JSON(http.StatusOK, gin.H{"message": "Request accepted", "request": req})
}

// ResolveRequest allows ONLY the assigned expert to resolve a request
func ResolveRequest(c *gin.Context) {
	expertID := c.GetUint("userID")
	id := c.Param("id")
	var input struct {
		ExpertNotes string `json:"expert_notes"`
		Treatment   string `json:"treatment"`
	}
	c.ShouldBindJSON(&input)

	// Verify expert is the one assigned to this request
	var req models.Request
	if err := database.DB.Where("id = ?", id).First(&req).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Request not found"})
		return
	}

	if req.ExpertID == nil || *req.ExpertID != expertID {
		c.JSON(http.StatusForbidden, gin.H{"error": "You are not assigned to this request"})
		return
	}

	database.DB.Model(&req).Updates(map[string]interface{}{
		"status":       "resolved",
		"expert_notes": input.ExpertNotes,
		"treatment":    input.Treatment,
	})
	c.JSON(http.StatusOK, gin.H{"message": "Request resolved"})
}

func EscalateRequest(c *gin.Context) {
	userID := c.GetUint("userID")
	id := c.Param("id")

	var req models.Request
	if err := database.DB.Where("id = ? AND user_id = ?", id, userID).First(&req).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Request not found"})
		return
	}

	if req.Status == "detected" {
		req.Status = "expert_needed"
		database.DB.Save(&req)
		c.JSON(http.StatusOK, gin.H{"message": "Request escalated to expert queue", "request": req})
	} else {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Request cannot be escalated"})
	}
}

func AdminGetRequests(c *gin.Context) {
	var reqs []models.Request
	if err := database.DB.Preload("Crop").Preload("User").Order("created_at desc").Find(&reqs).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch requests"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"requests": reqs})
}

// GetExpertHistory returns requests handled by the authenticated expert (accepted and resolved)
func GetExpertHistory(c *gin.Context) {
	expertID := c.GetUint("userID")
	var reqs []models.Request
	database.DB.Preload("Crop").Preload("User").
		Where("expert_id = ?", expertID).
		Order("created_at desc").Find(&reqs)
	c.JSON(http.StatusOK, gin.H{"requests": reqs})
}

func AdminDeleteRequest(c *gin.Context) {
	id := c.Param("id")
	var req models.Request
	if err := database.DB.First(&req, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Request not found"})
		return
	}

	// Delete file from disk if ImageURL exists and is valid
	if req.ImageURL != "" {
		filename := filepath.Base(req.ImageURL)
		if filename != "" && filename != "." && filename != "/" {
			filePath := filepath.Join("uploads", filename)
			if _, err := os.Stat(filePath); err == nil {
				os.Remove(filePath)
			}
		}
	}

	// Delete from database
	if err := database.DB.Delete(&req).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete request"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Request deleted successfully"})
}

// GetDiseases retrieves all diseases from the database with their associated crops
func GetDiseases(c *gin.Context) {
	var diseases []models.Disease
	if err := database.DB.Preload("Crop").Order("name").Find(&diseases).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch diseases"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"diseases": diseases})
}
