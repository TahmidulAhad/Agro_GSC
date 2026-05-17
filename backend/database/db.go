package database

import (
	"agro-gsc/models"
	"log"
	"math/rand"
	"time"

	"github.com/glebarez/sqlite"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var DB *gorm.DB

func InitDB() {
	var err error
	DB, err = gorm.Open(sqlite.Open("agro_gsc.db"), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Silent),
	})
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	DB.AutoMigrate(
		&models.User{},
		&models.Crop{},
		&models.Disease{},
		&models.MarketPrice{},
		&models.Request{},
		&models.ChatMessage{},
	)

	seedData()
	log.Println("✅ Database initialized and seeded")
}

func seedData() {
	var count int64
	DB.Model(&models.Crop{}).Count(&count)
	if count > 0 {
		return
	}

	// Crops
	crops := []models.Crop{
		{Name: "Rice (ধান)", Category: "Cereal", Emoji: "🌾"},
		{Name: "Potato (আলু)", Category: "Vegetable", Emoji: "🥔"},
		{Name: "Wheat (গম)", Category: "Cereal", Emoji: "🌿"},
		{Name: "Corn (ভুট্টা)", Category: "Cereal", Emoji: "🌽"},
		{Name: "Jute (পাট)", Category: "Fiber", Emoji: "🌱"},
		{Name: "Tomato (টমেটো)", Category: "Vegetable", Emoji: "🍅"},
		{Name: "Brinjal (বেগুন)", Category: "Vegetable", Emoji: "🍆"},
		{Name: "Onion (পেঁয়াজ)", Category: "Spice", Emoji: "🧅"},
		{Name: "General / Others (অন্যান্য)", Category: "General", Emoji: "🌿"},
	}
	DB.Create(&crops)

	// Diseases
	diseases := []models.Disease{
		{CropID: 1, Name: "Rice Blast", BanglaName: "ধানের ব্লাস্ট", Symptoms: "Diamond-shaped gray-white lesions with brown borders on leaves and panicle neck", Treatment: "Apply Tricyclazole 75WP @0.6g/L water. Remove & destroy infected plants. Ensure proper field drainage.", Severity: "high"},
		{CropID: 1, Name: "Rice Tungro Virus", BanglaName: "ধান টুংরো", Symptoms: "Yellow-orange leaf discoloration, stunted growth, reduced tillering", Treatment: "Control green leafhopper vector with Imidacloprid 70WG. Use resistant varieties (BRRI dhan47).", Severity: "high"},
		{CropID: 1, Name: "Brown Spot", BanglaName: "বাদামী দাগ রোগ", Symptoms: "Oval brown spots with pale yellow halos on leaves; dark brown seed discoloration", Treatment: "Apply Mancozeb 75WP @2.5g/L. Improve soil nutrition with potassium. Treat seed with Carbendazim.", Severity: "medium"},
		{CropID: 1, Name: "Bacterial Leaf Blight", BanglaName: "ব্যাকটেরিয়াল ব্লাইট", Symptoms: "Water-soaked yellowish margins on leaf tips that turn necrotic and straw-colored", Treatment: "Use copper-based bactericides. Avoid excess nitrogen. Remove infected plants and improve drainage.", Severity: "high"},
		{CropID: 2, Name: "Late Blight", BanglaName: "আলুর নাবি ধ্বসা", Symptoms: "Dark water-soaked lesions on leaves/stems with white fungal growth on undersides; brown tuber rot", Treatment: "Apply Metalaxyl+Mancozeb immediately. Destroy infected tubers. Plant certified disease-free seed.", Severity: "high"},
		{CropID: 2, Name: "Early Blight", BanglaName: "আগাম ধ্বসা", Symptoms: "Dark brown circular target-board pattern spots with yellow rings on older leaves", Treatment: "Apply Chlorothalonil 75WP @2g/L every 7-10 days. Remove lower infected leaves.", Severity: "medium"},
		{CropID: 2, Name: "Black Scurf", BanglaName: "কালো পচা", Symptoms: "Black sclerotia on tuber surface; stem canker causing wilting", Treatment: "Treat seed tubers with Thiabendazole before planting. Use certified disease-free seed lots.", Severity: "medium"},
		{CropID: 3, Name: "Wheat Blast", BanglaName: "গমের ব্লাস্ট", Symptoms: "Bleached or partially bleached heads with shriveled/sterile grains; dark lesions on rachis", Treatment: "Apply Trifloxystrobin+Tebuconazole immediately. Use resistant varieties like BARI Gom-33. Avoid late planting.", Severity: "high"},
		{CropID: 3, Name: "Yellow Rust", BanglaName: "হলুদ মরিচা", Symptoms: "Yellow-orange pustules arranged in stripes along leaf veins", Treatment: "Apply Propiconazole 25EC @0.5mL/L. Plant resistant varieties. Monitor from December.", Severity: "medium"},
		{CropID: 4, Name: "Northern Leaf Blight", BanglaName: "ভুট্টার পাতা পোড়া", Symptoms: "Long cigar-shaped gray-green lesions (5-15cm) running parallel to leaf veins", Treatment: "Apply Mancozeb 75WP at early infection stage. Plant resistant hybrid varieties.", Severity: "medium"},
		{CropID: 4, Name: "Corn Smut", BanglaName: "ভুট্টার শস্য পচা", Symptoms: "Large silver-gray galls on kernels, tassels and leaves that turn black and powdery", Treatment: "Remove and destroy infected plant parts before galls rupture. Use certified disease-free seeds.", Severity: "high"},
		{CropID: 5, Name: "Jute Stem Rot", BanglaName: "পাটের কাণ্ড পচা", Symptoms: "Water-soaked lesions on stem with brown discoloration leading to plant collapse", Treatment: "Apply Carbendazim 50WP. Improve field drainage. Avoid dense planting (>8 seeds/meter row).", Severity: "high"},
	}
	DB.Create(&diseases)

	// Market Prices
	markets := []string{"Dhaka (ঢাকা)", "Chattogram (চট্টগ্রাম)", "Sylhet (সিলেট)", "Rajshahi (রাজশাহী)", "Khulna (খুলনা)"}
	basePrices := map[uint][2]float64{
		1: {48, 58}, 2: {30, 38}, 3: {42, 50},
		4: {32, 40}, 5: {58, 70}, 6: {65, 80},
		7: {42, 55}, 8: {100, 125},
	}
	rng := rand.New(rand.NewSource(42))
	for _, market := range markets {
		for cropID, prices := range basePrices {
			v := rng.Float64()*10 - 5
			DB.Create(&models.MarketPrice{
				MarketName: market,
				CropID:     cropID,
				Wholesale:  prices[0] + v,
				Retail:     prices[1] + v,
				Unit:       "BDT/kg",
				FetchedAt:  time.Now(),
			})
		}
	}

	// Demo users
	fp, _ := bcrypt.GenerateFromPassword([]byte("farmer123"), bcrypt.DefaultCost)
	ep, _ := bcrypt.GenerateFromPassword([]byte("expert123"), bcrypt.DefaultCost)
	DB.Create(&models.User{Name: "Rahim Uddin", Phone: "01711000001", Role: "farmer", Location: "Mymensingh", PasswordHash: string(fp)})
	DB.Create(&models.User{Name: "Dr. Abdul Karim", Phone: "01811000001", Role: "expert", Location: "Dhaka", PasswordHash: string(ep)})

	// Seed mock requests for Rahim Uddin (UserID: 1)
	expertID := uint(2)
	DB.Create(&models.Request{
		UserID:           1, // Rahim Uddin
		CropID:           2, // Potato
		ImageURL:         "",
		PredictedDisease: "Potato Late Blight",
		BanglaDisease:    "আলুর নাবি ধ্বসা রোগ",
		Confidence:       94.5,
		Treatment:        "Apply Metalaxyl+Mancozeb immediately.",
		Status:           "detected",
	})
	DB.Create(&models.Request{
		UserID:           1, // Rahim Uddin
		CropID:           1, // Rice
		ImageURL:         "",
		PredictedDisease: "Rice Blast",
		BanglaDisease:    "ধানের ব্লাস্ট রোগ",
		Confidence:       64.2,
		Treatment:        "Apply Tricyclazole 75WP.",
		Status:           "expert_needed",
	})
	DB.Create(&models.Request{
		UserID:           1, // Rahim Uddin
		CropID:           3, // Wheat
		ImageURL:         "",
		PredictedDisease: "Wheat Blast",
		BanglaDisease:    "গমের ব্লাস্ট রোগ",
		Confidence:       88.1,
		Treatment:        "Apply Trifloxystrobin+Tebuconazole.",
		Status:           "resolved",
		ExpertID:         &expertID, // Dr. Abdul Karim
		ExpertNotes:      "Adjusted dosage: Use 1.5g per Liter of water instead of 2.0g. Keep fields clear of stagnant water.",
	})

	log.Println("✅ Seed data inserted")
}
