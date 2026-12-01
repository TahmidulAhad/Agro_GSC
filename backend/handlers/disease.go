package handlers

import (
	"agro-gsc/database"
	"agro-gsc/models"
	"bytes"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"mime/multipart"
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
	// Top3 is set only by analyzeWithLocalModel (Gemini never sends it).
	Top3 []leafTopPrediction `json:"top3,omitempty"`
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

// ─── Local leaf-disease ML model (FastAPI, ml-leaf/) ────────────────────────
// The model knows TOMATO leaves only (5 classes). It is tried FIRST for
// Tomato detections; on any failure DetectDisease falls back to Gemini.
//
// Contract with ml-leaf/ POST /predict (multipart field "image"):
//   {"disease": "...", "bangla_name": "...", "confidence": 0-100,
//    "severity": "low|medium|high", "top3": [{"disease": "...", "confidence": 0-100}]}
// Only the disease label + confidence come from the CNN. Everything else
// below (Bangla texts, severity, the 4 scores) is curated static text, NOT
// model output — say so honestly in any demo/viva.

// tomatoCropID is Tomato in the seeded DB (backend/database/db.go, seedData):
// crops are seeded in order Rice=1, Potato=2, Wheat=3, Corn=4, Jute=5,
// Tomato=6, Brinjal=7, Onion=8, General=9.
const tomatoCropID uint = 6

// leafTopPrediction is one entry of the local model's top-3 list.
type leafTopPrediction struct {
	Disease    string  `json:"disease"`
	Confidence float64 `json:"confidence"`
}

// leafMLPrediction is the JSON returned by the local ML service.
type leafMLPrediction struct {
	Disease    string              `json:"disease"`
	BanglaName string              `json:"bangla_name"`
	Confidence float64             `json:"confidence"`
	Severity   string              `json:"severity"`
	Top3       []leafTopPrediction `json:"top3"`
}

// leafClassInfo is CURATED static text per class (not model output).
type leafClassInfo struct {
	Name             string // canonical English display name
	BanglaName       string
	Symptoms         string // English, 1-2 lines
	BanglaSymptoms   string
	Treatment        string // English, 1-2 lines
	BanglaTreatment  string
	OrganicTreatment string // English, 1 line
	BanglaOrganic    string
	Prevention       string // English, 1-2 lines
	BanglaPrevention string
	Severity         string // low | medium | high
}

// leafClassMap is keyed by the NORMALISED disease name (see
// normalizeLeafDisease). Only these 5 classes exist.
var leafClassMap = map[string]leafClassInfo{
	"healthy": {
		Name:             "Healthy Plant",
		BanglaName:       "সুস্থ গাছ",
		Symptoms:         "No spots, rot or discoloration visible on the leaf; the plant looks healthy.",
		BanglaSymptoms:   "পাতায় কোনো দাগ, পচন বা বিবর্ণতা দেখা যাচ্ছে না; গাছ সুস্থ আছে।",
		Treatment:        "No treatment needed. Continue regular watering and care.",
		BanglaTreatment:  "কোনো চিকিৎসার প্রয়োজন নেই; নিয়মিত পরিচর্যা চালিয়ে যান।",
		OrganicTreatment: "No organic treatment needed.",
		BanglaOrganic:    "কোনো জৈব চিকিৎসার প্রয়োজন নেই।",
		Prevention:       "Ensure good sunlight and airflow; inspect the leaves regularly.",
		BanglaPrevention: "পর্যাপ্ত আলো ও বাতাস চলাচল নিশ্চিত করুন এবং নিয়মিত গাছ পর্যবেক্ষণ করুন।",
		Severity:         "low",
	},
	"bacterial spot": {
		Name:             "Bacterial Spot",
		BanglaName:       "ব্যাকটেরিয়াজনিত দাগ রোগ",
		Symptoms:         "Small water-soaked spots on the leaves that later turn brown and dry.",
		BanglaSymptoms:   "পাতায় ছোট ছোট পানিভেজা দাগ দেখা যায়, যা পরে বাদামি হয়ে যায়।",
		Treatment:        "Remove infected leaves; apply a copper-based bactericide (e.g. copper oxychloride) as per label instructions.",
		BanglaTreatment:  "আক্রান্ত পাতা ছিঁড়ে ফেলুন; কপার-ভিত্তিক ব্যাকটেরিয়ানাশক (যেমন কপার অক্সিক্লোরাইড) নির্দেশনা অনুযায়ী প্রয়োগ করুন।",
		OrganicTreatment: "Spray neem oil solution; use Trichoderma-enriched compost and keep the leaves dry.",
		BanglaOrganic:    "নিম তেলের দ্রবণ স্প্রে করুন; পাতা শুকনো রাখুন।",
		Prevention:       "Use treated seed, water at the base of the plant, and avoid wetting the leaves.",
		BanglaPrevention: "বীজ শোধন করুন, গাছের গোড়ায় পানি দিন এবং পাতা ভেজা রাখবেন না।",
		Severity:         "medium",
	},
	"early blight": {
		Name:             "Early Blight",
		BanglaName:       "আগাম ধ্বসা",
		Symptoms:         "Dark brown circular spots with concentric rings on older leaves.",
		BanglaSymptoms:   "পুরোনো পাতায় বাদামি গোল দাগ দেখা যায়, যার মধ্যে চক্রাকার বলয় থাকে।",
		Treatment:        "Remove infected leaves; apply Mancozeb or Chlorothalonil as per label instructions.",
		BanglaTreatment:  "আক্রান্ত পাতা সরিয়ে ফেলুন; ম্যানকোজেব বা ক্লোরোথালোনিল নির্দেশনা অনুযায়ী প্রয়োগ করুন।",
		OrganicTreatment: "Spray neem oil or baking-soda solution; mulch the soil and remove the lower leaves.",
		BanglaOrganic:    "নিম তেল স্প্রে করুন; গোড়ায় খড় বা মালচ দিন।",
		Prevention:       "Practise crop rotation, keep the lower leaves clear, and apply balanced fertiliser.",
		BanglaPrevention: "ফসলের আবর্তন করুন, গাছের নিচের পাতা পরিষ্কার রাখুন এবং সুষম সার দিন।",
		Severity:         "medium",
	},
	"late blight": {
		Name:             "Late Blight",
		BanglaName:       "নাবি ধ্বসা",
		Symptoms:         "Dark water-soaked lesions on leaves and stems, sometimes with white fungal growth underneath.",
		BanglaSymptoms:   "পাতা ও কাণ্ডে পানিভেজা গাঢ় দাগ দেখা যায়; পাতার নিচে সাদা ছত্রাকের আস্তরণ থাকতে পারে।",
		Treatment:        "Remove and destroy infected plants quickly; apply Metalaxyl+Mancozeb as per label instructions.",
		BanglaTreatment:  "আক্রান্ত গাছ দ্রুত সরিয়ে ধ্বংস করুন; মেটালাক্সিল+ম্যানকোজেব নির্দেশনা অনুযায়ী প্রয়োগ করুন।",
		OrganicTreatment: "Remove infected parts at once; spray neem oil as a preventive measure and improve drainage.",
		BanglaOrganic:    "আক্রান্ত অংশ দ্রুত সরান; প্রতিরোধে নিম তেল স্প্রে করুন।",
		Prevention:       "Use disease-free seed, avoid waterlogging, and avoid dense planting.",
		BanglaPrevention: "রোগমুক্ত বীজ ব্যবহার করুন, জমিতে পানি জমতে দেবেন না এবং ঘন চাষ এড়িয়ে চলুন।",
		Severity:         "high",
	},
	"leaf mold": {
		Name:             "Leaf Mold",
		BanglaName:       "পাতার ছত্রাক রোগ (লিফ মোল্ড)",
		Symptoms:         "Yellow spots on the upper leaf surface with grey-green fungal growth underneath.",
		BanglaSymptoms:   "পাতার উপরে হলুদ দাগ এবং নিচে ধূসর-সবুজ ছত্রাকের আস্তরণ দেখা যায়।",
		Treatment:        "Remove infected leaves; apply Chlorothalonil or a copper-based fungicide as per label instructions.",
		BanglaTreatment:  "আক্রান্ত পাতা সরিয়ে ফেলুন; ক্লোরোথালোনিল বা কপার-ভিত্তিক ছত্রাকনাশক নির্দেশনা অনুযায়ী প্রয়োগ করুন।",
		OrganicTreatment: "Improve airflow and reduce humidity; spray neem oil solution on the affected leaves.",
		BanglaOrganic:    "বাতাস চলাচল বাড়ান; আক্রান্ত পাতায় নিম তেল স্প্রে করুন।",
		Prevention:       "Keep good airflow, avoid wetting the leaves, and space the plants well apart.",
		BanglaPrevention: "বাতাস চলাচল ভালো রাখুন, পাতা ভেজা রাখবেন না এবং গাছের মধ্যে পর্যাপ্ত ফাঁক রাখুন।",
		Severity:         "high",
	},
}

// normalizeLeafDisease maps whatever label spelling the model returns onto a
// leafClassMap key: "Tomato___Bacterial_spot", "Tomato Bacterial Spot" and
// "bacterial spot" all become "bacterial spot"; "Healthy Plant" -> "healthy".
func normalizeLeafDisease(name string) string {
	s := strings.ToLower(strings.TrimSpace(name))
	s = strings.ReplaceAll(s, "_", " ")
	s = strings.TrimPrefix(s, "tomato ")
	s = strings.TrimSuffix(s, " plant")
	s = strings.Join(strings.Fields(s), " ")
	return s
}

// leafModelURL returns the local ML service base URL from ML_LEAF_URL,
// defaulting to http://localhost:8001 (ml-leaf/ FastAPI on port 8001).
func leafModelURL() string {
	if u := strings.TrimSpace(os.Getenv("ML_LEAF_URL")); u != "" {
		return strings.TrimSuffix(u, "/")
	}
	return "http://localhost:8001"
}

// analyzeWithLocalModel POSTs the already-saved upload as multipart to the
// local ML service (/predict) and maps the JSON onto the existing
// geminiAIResult struct, so DetectDisease can use it unchanged.
// Any failure (service down, 503, bad JSON, unknown class) returns an error
// and the caller falls back to analyzeWithGemini.
func analyzeWithLocalModel(imagePath string, cropID uint) (*geminiAIResult, error) {
	f, err := os.Open(imagePath)
	if err != nil {
		return nil, fmt.Errorf("failed to open image for local model: %w", err)
	}
	defer f.Close()

	body := &bytes.Buffer{}
	w := multipart.NewWriter(body)
	part, err := w.CreateFormFile("image", filepath.Base(imagePath))
	if err != nil {
		return nil, fmt.Errorf("failed to build local model request: %w", err)
	}
	if _, err := io.Copy(part, f); err != nil {
		return nil, fmt.Errorf("failed to build local model request: %w", err)
	}
	if err := w.Close(); err != nil {
		return nil, fmt.Errorf("failed to build local model request: %w", err)
	}

	req, err := http.NewRequest(http.MethodPost, leafModelURL()+"/predict", body)
	if err != nil {
		return nil, fmt.Errorf("failed to build local model request: %w", err)
	}
	req.Header.Set("Content-Type", w.FormDataContentType())

	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("local leaf model request failed: %w", err)
	}
	defer resp.Body.Close()
	respBody, _ := io.ReadAll(resp.Body)
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("local leaf model error %d: %s", resp.StatusCode, strings.TrimSpace(string(respBody)))
	}

	var pred leafMLPrediction
	if err := json.Unmarshal(respBody, &pred); err != nil {
		return nil, fmt.Errorf("failed to parse local leaf model response: %w", err)
	}

	info, ok := leafClassMap[normalizeLeafDisease(pred.Disease)]
	if !ok {
		return nil, fmt.Errorf("local leaf model returned unknown disease %q", pred.Disease)
	}

	// Confidence is 0-100 like Gemini. If a future service returns a 0-1
	// fraction instead, scale it (a top-1 confidence below 1% is not
	// plausible for a 5-class softmax, so this cannot misfire).
	confidence := pred.Confidence
	if confidence > 0 && confidence <= 1 {
		confidence *= 100
	}

	// The CNN cannot tell a non-leaf photo from a leaf, so IsPlant is
	// always true here. The existing confidence < 70 -> expert_needed
	// rule below is the safety net for weak predictions.
	return &geminiAIResult{
		IsPlant:                true,
		Disease:                info.Name,
		BanglaName:             info.BanglaName,
		Confidence:             confidence,
		Symptoms:               info.Symptoms,
		BanglaSymptoms:         info.BanglaSymptoms,
		Treatment:              info.Treatment,
		BanglaTreatment:        info.BanglaTreatment,
		OrganicTreatment:       info.OrganicTreatment,
		BanglaOrganicTreatment: info.BanglaOrganic,
		Prevention:             info.Prevention,
		BanglaPrevention:       info.BanglaPrevention,
		// The 4 Gemini-only visual scores do not exist for the CNN; the
		// frontend renders 0 with its || fallback (20/10/15/40).
		DiscolorationScore: 0,
		NecrosisScore:      0,
		FungalSpreadScore:  0,
		MoistureScore:      0,
		Severity:           info.Severity,
		Top3:               pred.Top3,
		Message:            fmt.Sprintf("Local ML model detected %s with %.1f%% confidence.", info.Name, confidence),
		BanglaMessage:      fmt.Sprintf("স্থানীয় এমএল মডেল %.1f%% নিশ্চিততায় %s শনাক্ত করেছে।", confidence, info.BanglaName),
	}, nil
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

	// ── Call the local leaf-disease model FIRST for Tomato (crop 6) ──
	// The CNN knows tomato leaves only. If it is down / errors, fall back
	// to the existing Gemini path (kept fully intact); if Gemini is
	// unavailable too, the existing expert_needed path below still applies.
	// (err is already declared above by c.FormFile; reuse it here.)
	var aiResult *geminiAIResult
	source := "gemini"
	if cropID == tomatoCropID {
		aiResult, err = analyzeWithLocalModel(fname, cropID)
		if err == nil {
			source = "local_model"
		} else {
			log.Printf("Local leaf model unavailable (%v); falling back to Gemini", err)
			aiResult, err = analyzeWithGemini(fname, cropID)
		}
	} else {
		aiResult, err = analyzeWithGemini(fname, cropID)
	}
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
	// The 75% minimum display confidence is a Gemini-path quirk (Gemini
	// sometimes returns 0 for a real detection). It does NOT apply to the
	// local model: a CNN confidence is a real softmax value, and flooring
	// it would mislabel a weak prediction as a confident detection.
	if source != "local_model" && confidence < 1 {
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
	if source == "local_model" {
		// Local-model path: scope the lookup to the selected crop. An
		// unscoped LIKE on "Late Blight" would match the SEEDED Potato
		// row (CropID 2) and misattribute a tomato result. No tomato
		// diseases are seeded yet, so this normally misses and the
		// curated static text above stands; if tomato rows are ever
		// seeded, their English symptoms/treatment enrich the answer.
		if database.DB.Where("crop_id = ? AND name LIKE ?", cropID, "%"+aiResult.Disease+"%").First(&dbDisease).Error == nil {
			if dbDisease.Symptoms != "" {
				d.Symptoms = dbDisease.Symptoms
			}
			if dbDisease.Treatment != "" {
				d.Treatment = dbDisease.Treatment
			}
		}
		d.CropID = cropID
	} else if database.DB.Where("name LIKE ?", "%"+aiResult.Disease+"%").First(&dbDisease).Error == nil {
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

	resp := gin.H{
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
		// "source" tells the frontend (and the demo) which engine
		// answered: "local_model" or "gemini". The frontend ignores
		// unknown fields, so this changes no existing behaviour.
		"source": source,
	}
	if source == "local_model" {
		resp["top3"] = aiResult.Top3
	}
	c.JSON(http.StatusOK, resp)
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
