# 🔧 Backend থেকে আসতে পারা প্রশ্ন ও উত্তর

---

## 1️⃣ Go/Backend Framework Questions

### Q1: কেন Go (Golang) ব্যবহার করেছেন backend-এর জন্য?

**Answer**:
Go এর **৫টি মূল সুবিধা**:

```
┌─────────────────────────────────────────────┐
│  Why Go for Backend?                        │
├─────────────────────────────────────────────┤
│ 1. Performance ⚡                           │
│    - Compiled language, C-এর মতো দ্রুত    │
│    - Runtime ~500MB vs Node.js ~50MB      │
│                                             │
│ 2. Concurrency 🔄                          │
│    - Goroutines (lightweight threads)      │
│    - 1000s concurrent connections handle  │
│                                             │
│ 3. Simplicity 📖                           │
│    - Syntax সহজ এবং পরিষ্কার              │
│    - Large standard library                │
│                                             │
│ 4. Scalability 📈                          │
│    - Horizontal scaling সহজ                │
│    - Microservices-friendly                │
│                                             │
│ 5. Deployment 🚀                           │
│    - Single binary (no dependencies)       │
│    - Docker containerization সহজ          │
└─────────────────────────────────────────────┘
```

**Comparison**:
```
Language    Concurrency  Speed   Memory   Deployment
─────────────────────────────────────────────────
Go          ⭐⭐⭐⭐⭐    ⭐⭐⭐⭐⭐  ⭐⭐⭐⭐   ⭐⭐⭐⭐⭐
Node.js     ⭐⭐⭐⭐     ⭐⭐⭐    ⭐⭐    ⭐⭐⭐
Python      ⭐⭐        ⭐⭐     ⭐⭐⭐   ⭐⭐⭐
Java        ⭐⭐⭐⭐     ⭐⭐⭐    ⭐      ⭐⭐⭐
```

---

### Q2: Go-এ goroutine কি এবং কেন গুরুত্বপূর্ণ?

**Answer**:
**Goroutine** হল lightweight thread:

```go
// Traditional approach (threads)
// 1 thread = ~1MB memory

// Go approach (goroutines)
// 1 goroutine = ~2KB memory
// So 1 million goroutines run করতে পারে!

// Example
package main

import (
	"fmt"
	"time"
)

func task(id int) {
	fmt.Printf("Task %d started\n", id)
	time.Sleep(2 * time.Second)
	fmt.Printf("Task %d completed\n", id)
}

func main() {
	// Create 1000 goroutines
	for i := 1; i <= 1000; i++ {
		go task(i) // Non-blocking, lightweight
	}
	
	time.Sleep(3 * time.Second) // Wait for completion
}
```

**Benefit**: 1000s requests একসাথে handle করতে পারি!

---

### Q3: Framework selection - কি framework ব্যবহার করেছেন?

**Answer**:
আমরা একটি lightweight framework ব্যবহার করেছি:

**Option 1: Gin (সবচেয়ে জনপ্রিয়)**
```go
package main

import "github.com/gin-gonic/gin"

func main() {
	router := gin.Default()
	
	router.GET("/api/soil-data", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"ph": 6.5,
			"moisture": 45,
		})
	})
	
	router.Run(":8080")
}
```

**Option 2: Echo (কম memory)**
```go
package main

import "github.com/labstack/echo/v4"

func main() {
	e := echo.New()
	
	e.GET("/api/soil-data", func(c echo.Context) error {
		return c.JSON(200, map[string]interface{}{
			"ph": 6.5,
			"moisture": 45,
		})
	})
	
	e.Start(":8080")
}
```

**Option 3: Standard Library (কোন dependency নেই)**
```go
package main

import (
	"encoding/json"
	"net/http"
)

func soilHandler(w http.ResponseWriter, r *http.Request) {
	data := map[string]interface{}{
		"ph": 6.5,
		"moisture": 45,
	}
	
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(data)
}

func main() {
	http.HandleFunc("/api/soil-data", soilHandler)
	http.ListenAndServe(":8080", nil)
}
```

**আমরা বেছে নিয়েছি**: Gin (because it's fast, simple, and popular)

---

## 2️⃣ API Design Questions

### Q4: RESTful API কি এবং কেন ব্যবহার করেছেন?

**Answer**:
**REST** = **RE**presentational **S**tate **T**ransfer

```
HTTP Methods   Purpose       Example
─────────────────────────────────────────────
GET           Read/Fetch    GET /api/crops
POST          Create        POST /api/crops
PUT           Update        PUT /api/crops/:id
DELETE        Delete        DELETE /api/crops/:id
PATCH         Partial       PATCH /api/crops/:id
```

**আমাদের API endpoints**:

```go
// Soil endpoints
GET    /api/soil-data          // Get all soil data
POST   /api/soil-data          // Create new soil record
GET    /api/soil-data/:id      // Get specific soil data
PUT    /api/soil-data/:id      // Update soil data
DELETE /api/soil-data/:id      // Delete soil data

// Crop endpoints
GET    /api/crops              // List all crops
POST   /api/crops              // Create new crop
GET    /api/crops/:id          // Get crop details
PUT    /api/crops/:id          // Update crop
DELETE /api/crops/:id          // Delete crop

// User endpoints
POST   /api/auth/register      // User registration
POST   /api/auth/login         // User login
GET    /api/user/profile       // Get user profile
PUT    /api/user/profile       // Update profile

// Recommendation endpoints
GET    /api/recommendations    // Get recommendations
POST   /api/recommendations    // Generate recommendation
```

**কেন REST?**
- ✅ Standard, widely understood
- ✅ Stateless (scalable)
- ✅ Easy to test
- ✅ Caching friendly

---

### Q5: API response structure কেমন design করেছেন?

**Answer**:
**Consistent response format** ব্যবহার করেছি:

```go
// Success response
{
  "success": true,
  "status": 200,
  "message": "Data retrieved successfully",
  "data": {
    "id": 1,
    "pH": 6.5,
    "moisture": 45,
    "createdAt": "2026-06-01T10:30:00Z"
  }
}

// Error response
{
  "success": false,
  "status": 400,
  "message": "Invalid pH value",
  "error": {
    "field": "pH",
    "reason": "Must be between 0 and 14"
  }
}
```

**Go implementation**:

```go
package main

import "github.com/gin-gonic/gin"

type Response struct {
	Success bool        `json:"success"`
	Status  int         `json:"status"`
	Message string      `json:"message"`
	Data    interface{} `json:"data,omitempty"`
	Error   interface{} `json:"error,omitempty"`
}

func sendSuccess(c *gin.Context, data interface{}) {
	c.JSON(200, Response{
		Success: true,
		Status:  200,
		Message: "Success",
		Data:    data,
	})
}

func sendError(c *gin.Context, status int, message string, err interface{}) {
	c.JSON(status, Response{
		Success: false,
		Status:  status,
		Message: message,
		Error:   err,
	})
}
```

---

### Q6: API versioning কেন গুরুত্বপূর্ণ?

**Answer**:
**Versioning** দিয়ে backward compatibility রাখতে পারি:

```
URL-based versioning
GET /api/v1/crops         // Version 1
GET /api/v2/crops         // Version 2 (new features)

Header-based versioning
GET /api/crops
Header: API-Version: 2

Query parameter
GET /api/crops?version=2
```

**আমাদের approach**:

```go
import "github.com/gin-gonic/gin"

func main() {
	router := gin.Default()
	
	// API v1
	v1 := router.Group("/api/v1")
	{
		v1.GET("/crops", getCropsV1)
		v1.POST("/crops", createCropV1)
	}
	
	// API v2 (Future updates)
	v2 := router.Group("/api/v2")
	{
		v2.GET("/crops", getCropsV2)
		v2.POST("/crops", createCropV2)
	}
	
	router.Run(":8080")
}

func getCropsV1(c *gin.Context) {
	// Version 1 logic
}

func getCropsV2(c *gin.Context) {
	// Version 2 logic (improved)
}
```

**Benefits**:
- ✅ Old clients continue working
- ✅ New clients use improved API
- ✅ Smooth migration path

---

## 3️⃣ Database Questions

### Q7: Database structure কেমন design করেছেন?

**Answer**:
**ER Diagram** (Entity Relationship):

```
┌──────────────┐
│    Users     │
├──────────────┤
│ user_id  (PK)│
│ name         │
│ email        │
│ phone        │
│ address      │
│ created_at   │
└──────┬───────┘
       │
       │ 1-to-many
       │
       ▼
┌──────────────────┐
│     Farms        │
├──────────────────┤
│ farm_id (PK)     │
│ user_id (FK)     │
│ location         │
│ area_hectares    │
│ soil_type        │
└──────┬───────────┘
       │
       │ 1-to-many
       │
       ▼
┌──────────────────┐
│  Soil_Data       │
├──────────────────┤
│ soil_id (PK)     │
│ farm_id (FK)     │
│ ph_level         │
│ nitrogen         │
│ phosphorus       │
│ potassium        │
│ moisture         │
│ recorded_date    │
└──────────────────┘
```

---

### Q8: SQL queries এ optimization করেছেন?

**Answer**:
**Indexing এবং Query optimization**:

```sql
-- ❌ Slow query (full table scan)
SELECT * FROM soil_data 
WHERE ph_level > 7;

-- ✅ Fast query (with index)
CREATE INDEX idx_ph_level ON soil_data(ph_level);
SELECT id, ph_level, moisture 
FROM soil_data 
WHERE ph_level > 7;

-- ❌ Slow (multiple joins, no limit)
SELECT u.name, f.location, s.ph_level 
FROM users u
JOIN farms f ON u.user_id = f.user_id
JOIN soil_data s ON f.farm_id = s.farm_id;

-- ✅ Fast (optimized joins, with limit)
SELECT u.name, f.location, s.ph_level 
FROM users u
INNER JOIN farms f ON u.user_id = f.user_id
INNER JOIN soil_data s ON f.farm_id = s.farm_id
WHERE u.user_id = ?
LIMIT 100;

-- ❌ N+1 Query Problem
for each farm {
  SELECT * FROM soil_data WHERE farm_id = farm.id; // Query for each farm
}

-- ✅ Efficient (single query)
SELECT * FROM soil_data 
WHERE farm_id IN (SELECT farm_id FROM farms WHERE user_id = ?);
```

**Go implementation**:

```go
import "database/sql"

// Connection pooling
db, err := sql.Open("mysql", "user:pass@/dbname")
db.SetMaxOpenConns(25)    // Max open connections
db.SetMaxIdleConns(5)     // Reuse connections

// Prepared statements (prevent SQL injection)
stmt, err := db.Prepare("SELECT * FROM soil_data WHERE farm_id = ?")
rows, err := stmt.Query(farmID)

// Batch insert
tx, _ := db.Begin()
for _, soil := range soils {
	tx.Exec("INSERT INTO soil_data VALUES (?, ?, ?)", soil.pH, soil.Moisture, soil.FarmID)
}
tx.Commit()
```

---

### Q9: Database transaction কি এবং কেন দরকার?

**Answer**:
**Transaction** = multiple queries atomically execute হওয়া:

```go
// Problem without transaction
func CreateCropWithSoilData(farmID, cropName string, pH float64) error {
	// Insert crop
	cropID, err := insertCrop(farmID, cropName)
	if err != nil {
		// Crop inserted কিন্তু soil data insert fail হলে?
		return err
	}
	
	// Insert soil data
	err = insertSoilData(farmID, pH)
	if err != nil {
		// Crop আছে কিন্তু soil data নেই - inconsistent state!
		return err
	}
}

// Solution with transaction
func CreateCropWithSoilData(farmID, cropName string, pH float64) error {
	tx, err := db.Begin()
	if err != nil {
		return err
	}
	
	// Insert crop
	cropID, err := insertCropTx(tx, farmID, cropName)
	if err != nil {
		tx.Rollback() // Undo সব changes
		return err
	}
	
	// Insert soil data
	err = insertSoilDataTx(tx, farmID, pH)
	if err != nil {
		tx.Rollback() // Undo সব changes
		return err
	}
	
	// All successful, commit করা
	return tx.Commit().Error
}
```

---

## 4️⃣ Authentication & Authorization

### Q10: JWT authentication কিভাবে implement করেছেন?

**Answer**:
**JWT Token Flow**:

```
┌────────────────────────────────────────────────┐
│ 1. User sends login credentials               │
│    POST /api/auth/login                        │
│    { "email": "farmer@example.com",           │
│      "password": "secure123" }                │
└────────────┬─────────────────────────────────┘
             │
             ▼
┌────────────────────────────────────────────────┐
│ 2. Server validates credentials               │
│    - Hash password match check                │
│    - Generate JWT token                       │
└────────────┬─────────────────────────────────┘
             │
             ▼
┌────────────────────────────────────────────────┐
│ 3. Return JWT token to client                 │
│ {                                              │
│   "token": "eyJhbGciOiJIUzI1NiIs..."         │
│ }                                              │
└────────────┬─────────────────────────────────┘
             │
             ▼
┌────────────────────────────────────────────────┐
│ 4. Client stores token (localStorage)        │
│    and sends in future requests               │
│    Header: Authorization: Bearer <token>     │
└────────────┬─────────────────────────────────┘
             │
             ▼
┌────────────────────────────────────────────────┐
│ 5. Server verifies token                      │
│    - Check signature                          │
│    - Check expiration                         │
│    - Extract user info                        │
└────────────┬─────────────────────────────────┘
             │
             ▼
┌────────────────────────────────────────────────┐
│ 6. Grant access to protected resources       │
└────────────────────────────────────────────────┘
```

**Go implementation**:

```go
import "github.com/golang-jwt/jwt/v4"

type Claims struct {
	UserID int    `json:"user_id"`
	Email  string `json:"email"`
	jwt.StandardClaims
}

// Generate token
func GenerateToken(userID int, email string) (string, error) {
	claims := &Claims{
		UserID: userID,
		Email:  email,
		StandardClaims: jwt.StandardClaims{
			ExpiresAt: time.Now().Add(24 * time.Hour).Unix(),
			IssuedAt:  time.Now().Unix(),
		},
	}
	
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte("secret-key"))
}

// Verify token
func VerifyToken(tokenString string) (*Claims, error) {
	claims := &Claims{}
	
	token, err := jwt.ParseWithClaims(tokenString, claims, func(token *jwt.Token) (interface{}, error) {
		return []byte("secret-key"), nil
	})
	
	if !token.Valid {
		return nil, fmt.Errorf("invalid token")
	}
	
	return claims, err
}

// Middleware
func AuthMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		token := c.GetHeader("Authorization")
		if token == "" {
			c.JSON(401, gin.H{"error": "Missing token"})
			c.Abort()
			return
		}
		
		// Remove "Bearer " prefix
		token = token[7:]
		
		claims, err := VerifyToken(token)
		if err != nil {
			c.JSON(401, gin.H{"error": "Invalid token"})
			c.Abort()
			return
		}
		
		// Store user info in context
		c.Set("user_id", claims.UserID)
		c.Set("email", claims.Email)
		
		c.Next()
	}
}

// Protected route
router.GET("/api/user/profile", AuthMiddleware(), getUserProfile)
```

---

### Q11: Password hashing কিভাবে করেছেন?

**Answer**:
**bcrypt** ব্যবহার করেছি (never plain text!):

```go
import "golang.org/x/crypto/bcrypt"

// Hash password on registration
func HashPassword(password string) (string, error) {
	// Cost = computational difficulty
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	return string(hash), err
}

// Verify password on login
func VerifyPassword(hashedPassword, plainPassword string) bool {
	err := bcrypt.CompareHashAndPassword(
		[]byte(hashedPassword),
		[]byte(plainPassword),
	)
	return err == nil
}

// Usage
func Register(c *gin.Context) {
	var req struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	c.BindJSON(&req)
	
	// Hash password
	hashedPassword, _ := HashPassword(req.Password)
	
	// Store in database
	db.Exec("INSERT INTO users VALUES (?, ?)", req.Email, hashedPassword)
}

func Login(c *gin.Context) {
	var req struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	c.BindJSON(&req)
	
	// Get hashed password from database
	var hashedPassword string
	db.QueryRow("SELECT password FROM users WHERE email = ?", req.Email).Scan(&hashedPassword)
	
	// Compare passwords
	if !VerifyPassword(hashedPassword, req.Password) {
		c.JSON(401, gin.H{"error": "Invalid credentials"})
		return
	}
	
	// Generate token
	token, _ := GenerateToken(userID, req.Email)
	c.JSON(200, gin.H{"token": token})
}
```

**কেন bcrypt?**
- ✅ Slow (brute force attack প্রতিরোধ)
- ✅ Salt automatic add হয়
- ✅ Industry standard

---

### Q12: Role-based access control (RBAC) করেছেন?

**Answer**:
**User roles** define করেছি:

```go
type Role string

const (
	RoleFarmer    Role = "farmer"
	RoleAgronomist Role = "agronomist"
	RoleAdmin     Role = "admin"
)

type User struct {
	ID    int
	Email string
	Role  Role
}

// Middleware for role-based access
func RequireRole(allowedRoles ...Role) gin.HandlerFunc {
	return func(c *gin.Context) {
		userRole := c.GetString("user_role")
		
		allowed := false
		for _, role := range allowedRoles {
			if Role(userRole) == role {
				allowed = true
				break
			}
		}
		
		if !allowed {
			c.JSON(403, gin.H{"error": "Access denied"})
			c.Abort()
			return
		}
		
		c.Next()
	}
}

// Usage
// Only farmers can create their own data
router.POST("/api/soil-data", 
	AuthMiddleware(), 
	RequireRole(RoleFarmer), 
	createSoilData,
)

// Only agronomists can generate recommendations
router.POST("/api/recommendations",
	AuthMiddleware(),
	RequireRole(RoleAgronomist, RoleAdmin),
	generateRecommendation,
)
```

---

## 5️⃣ Error Handling & Validation

### Q13: Error handling কিভাবে করেছেন?

**Answer**:
**Custom error types** define করেছি:

```go
import "fmt"

type APIError struct {
	Code    int
	Message string
	Details string
}

func (e *APIError) Error() string {
	return fmt.Sprintf("Code: %d, Message: %s", e.Code, e.Message)
}

// Predefined errors
var (
	ErrNotFound = &APIError{
		Code:    404,
		Message: "Resource not found",
	}
	
	ErrInvalidInput = &APIError{
		Code:    400,
		Message: "Invalid input",
	}
	
	ErrUnauthorized = &APIError{
		Code:    401,
		Message: "Unauthorized access",
	}
	
	ErrDatabaseError = &APIError{
		Code:    500,
		Message: "Database error occurred",
	}
)

// Error handling in route
func getSoilData(c *gin.Context) {
	soilID := c.Param("id")
	
	var soil Soil
	err := db.First(&soil, soilID).Error
	
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			c.JSON(404, ErrNotFound)
			return
		}
		c.JSON(500, ErrDatabaseError)
		return
	}
	
	c.JSON(200, gin.H{"data": soil})
}

// Global error handler
func ErrorHandler() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Next()
		
		if len(c.Errors) > 0 {
			err := c.Errors.Last()
			
			if apiErr, ok := err.Err.(*APIError); ok {
				c.JSON(apiErr.Code, apiErr)
			} else {
				c.JSON(500, gin.H{
					"error": "Internal server error",
				})
			}
		}
	}
}
```

---

### Q14: Input validation কিভাবে করেছেন?

**Answer**:
**Struct tags** ব্যবহার করেছি validation-এর জন্য:

```go
import "github.com/go-playground/validator/v10"

type CreateSoilRequest struct {
	FarmID   int     `json:"farm_id" validate:"required"`
	pH       float64 `json:"ph" validate:"required,min=0,max=14"`
	Moisture float64 `json:"moisture" validate:"required,min=0,max=100"`
	Nitrogen int     `json:"nitrogen" validate:"required,min=0"`
}

var validate = validator.New()

func CreateSoil(c *gin.Context) {
	var req CreateSoilRequest
	
	if err := c.BindJSON(&req); err != nil {
		c.JSON(400, gin.H{"error": "Invalid JSON"})
		return
	}
	
	// Validate struct
	if err := validate.Struct(req); err != nil {
		validationErrors := err.(validator.ValidationErrors)
		
		errors := []map[string]string{}
		for _, err := range validationErrors {
			errors = append(errors, map[string]string{
				"field": err.Field(),
				"tag":   err.Tag(),
				"value": fmt.Sprintf("%v", err.Value()),
			})
		}
		
		c.JSON(400, gin.H{"errors": errors})
		return
	}
	
	// Process valid data
	// ...
}
```

**Validation tags**:
```
required      - Field must be present
min=N         - Numeric minimum
max=N         - Numeric maximum
email         - Email format
url           - URL format
len=N         - Exact length
startswith=   - Start with string
endswith=     - End with string
```

---

## 6️⃣ Caching & Performance

### Q15: Caching strategy কি ব্যবহার করেছেন?

**Answer**:
**Redis caching** implement করেছি:

```go
import "github.com/redis/go-redis/v9"

var redisClient *redis.Client

func init() {
	redisClient = redis.NewClient(&redis.Options{
		Addr: "localhost:6379",
	})
}

// Get soil data with caching
func GetSoilData(soilID int) (*Soil, error) {
	cacheKey := fmt.Sprintf("soil:%d", soilID)
	
	// Try to get from cache
	val, err := redisClient.Get(ctx, cacheKey).Result()
	if err == nil {
		// Found in cache
		var soil Soil
		json.Unmarshal([]byte(val), &soil)
		return &soil, nil
	}
	
	// Not in cache, get from database
	var soil Soil
	db.First(&soil, soilID)
	
	// Store in cache (expire after 1 hour)
	soilJSON, _ := json.Marshal(soil)
	redisClient.Set(ctx, cacheKey, soilJSON, time.Hour)
	
	return &soil, nil
}

// Invalidate cache on update
func UpdateSoilData(soil *Soil) error {
	// Update database
	db.Save(soil)
	
	// Invalidate cache
	cacheKey := fmt.Sprintf("soil:%d", soil.ID)
	redisClient.Del(ctx, cacheKey)
	
	return nil
}
```

---

### Q16: Rate limiting করেছেন কেন?

**Answer**:
**DOS attack প্রতিরোধ** এবং **fair usage**:

```go
import "github.com/gin-contrib/ratelimit"

func RateLimitMiddleware() gin.HandlerFunc {
	limiter := ratelimit.NewLimiter(10, 1*time.Minute) // 10 requests per minute
	
	return func(c *gin.Context) {
		if !limiter.Allow() {
			c.JSON(429, gin.H{
				"error": "Too many requests",
				"retry_after": "60 seconds",
			})
			c.Abort()
			return
		}
		c.Next()
	}
}

// Apply to routes
router.Use(RateLimitMiddleware())
```

---

## 7️⃣ Logging & Monitoring

### Q17: Logging কিভাবে implement করেছেন?

**Answer**:
**Structured logging** ব্যবহার করেছি:

```go
import "go.uber.org/zap"

// Initialize logger
var logger *zap.Logger

func init() {
	var err error
	logger, err = zap.NewProduction()
	if err != nil {
		panic(err)
	}
}

// Different log levels
func LogExample() {
	// Debug logs (only in development)
	logger.Debug("Processing soil data", 
		zap.Int("soilID", 123),
		zap.Float64("pH", 6.5),
	)
	
	// Info logs
	logger.Info("User logged in",
		zap.String("email", "farmer@example.com"),
	)
	
	// Warn logs
	logger.Warn("High pH level detected",
		zap.Float64("pH", 8.2),
	)
	
	// Error logs
	logger.Error("Database connection failed",
		zap.Error(err),
	)
}

// Middleware for request logging
func LoggingMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		startTime := time.Now()
		
		c.Next()
		
		duration := time.Since(startTime)
		logger.Info("HTTP Request",
			zap.String("method", c.Request.Method),
			zap.String("path", c.Request.URL.Path),
			zap.Int("status", c.Writer.Status()),
			zap.Duration("duration", duration),
		)
	}
}
```

---

## 8️⃣ Testing

### Q18: Unit testing কিভাবে করেছেন?

**Answer**:
**Go testing package** ব্যবহার করেছি:

```go
package main

import "testing"

// Function to test
func CalculatePHLevel(moisture, nitrogen int) float64 {
	// Logic
	return 6.5
}

// Test function
func TestCalculatePHLevel(t *testing.T) {
	tests := []struct {
		name       string
		moisture   int
		nitrogen   int
		expected   float64
	}{
		{
			name:     "Normal conditions",
			moisture: 45,
			nitrogen: 150,
			expected: 6.5,
		},
		{
			name:     "High moisture",
			moisture: 80,
			nitrogen: 150,
			expected: 7.2,
		},
	}
	
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := CalculatePHLevel(tt.moisture, tt.nitrogen)
			if result != tt.expected {
				t.Errorf("Expected %f, got %f", tt.expected, result)
			}
		})
	}
}

// Table-driven test
func TestValidatePH(t *testing.T) {
	cases := []struct {
		ph        float64
		isValid   bool
	}{
		{-1, false},   // Too low
		{0, true},
		{7, true},
		{14, true},
		{15, false},   // Too high
	}
	
	for _, tc := range cases {
		valid := ValidatePH(tc.ph)
		if valid != tc.isValid {
			t.Errorf("ValidatePH(%f) = %v, want %v", tc.ph, valid, tc.isValid)
		}
	}
}
```

---

### Q19: Integration testing করেছেন?

**Answer**:
**API endpoints test** করেছি:

```go
import (
	"bytes"
	"encoding/json"
	"net/http/httptest"
	"testing"
)

func TestCreateSoilDataAPI(t *testing.T) {
	router := SetupRouter() // Setup gin router
	
	// Create request body
	data := map[string]interface{}{
		"farm_id": 1,
		"ph": 6.5,
		"moisture": 45,
	}
	jsonData, _ := json.Marshal(data)
	
	// Create request
	req := httptest.NewRequest("POST", "/api/soil-data", 
		bytes.NewBuffer(jsonData))
	req.Header.Set("Content-Type", "application/json")
	
	// Execute request
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)
	
	// Assert response
	if w.Code != 201 {
		t.Errorf("Expected status 201, got %d", w.Code)
	}
	
	var response map[string]interface{}
	json.Unmarshal(w.Body.Bytes(), &response)
	
	if response["success"] != true {
		t.Error("Expected success: true")
	}
}
```

---

## 9️⃣ Deployment & Scaling

### Q20: Docker containerization করেছেন?

**Answer**:
**Dockerfile** তৈরি করেছি:

```dockerfile
# Multi-stage build
FROM golang:1.21 AS builder

WORKDIR /app
COPY . .

# Build binary
RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o main .

# Final stage (smaller image)
FROM alpine:latest

RUN apk --no-cache add ca-certificates

WORKDIR /root/

# Copy binary from builder
COPY --from=builder /app/main .

EXPOSE 8080

CMD ["./main"]
```

**Docker Compose** (development):

```yaml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "8080:8080"
    environment:
      - DATABASE_URL=mysql://root:password@db:3306/agro_gsc
    depends_on:
      - db
    networks:
      - agro-network

  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: password
      MYSQL_DATABASE: agro_gsc
    volumes:
      - mysql_data:/var/lib/mysql
    networks:
      - agro-network

  redis:
    image: redis:7
    ports:
      - "6379:6379"
    networks:
      - agro-network

volumes:
  mysql_data:

networks:
  agro-network:
    driver: bridge
```

---

### Q21: Database migration কিভাবে করেছেন?

**Answer**:
**Migration files** ব্যবহার করেছি:

```go
import "github.com/golang-migrate/migrate/v4"

// migrations/000001_create_users_table.up.sql
/*
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255),
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
*/

// migrations/000002_create_farms_table.up.sql
/*
CREATE TABLE farms (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  location VARCHAR(255),
  area_hectares DECIMAL(10, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
*/

// Go code to run migrations
func RunMigrations(db *sql.DB) error {
	m, err := migrate.NewWithDatabaseInstance(
		"file://migrations",
		"mysql",
		&mysql.Mysql{},
	)
	if err != nil {
		return err
	}
	return m.Up()
}
```

---

### Q22: Horizontal scaling কেমন করবেন?

**Answer**:
**Multiple instances + Load balancer**:

```
┌─────────────────────────────────────────┐
│      Load Balancer (Nginx)              │
│  Distributes traffic to multiple       │
│  backend instances                      │
└──────┬──────────────────────────────────┘
       │
   ┌───┴───┬─────────┬─────────┐
   │       │         │         │
   ▼       ▼         ▼         ▼
┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐
│ API │ │ API │ │ API │ │ API │
│  1  │ │  2  │ │  3  │ │  4  │
└──┬──┘ └──┬──┘ └──┬──┘ └──┬──┘
   │       │       │       │
   └───────┴───────┴───────┘
           │
      ┌────▼────┐
      │Database │
      │(shared) │
      └─────────┘
```

**Nginx config**:

```nginx
upstream backend {
  server backend1:8080;
  server backend2:8080;
  server backend3:8080;
  server backend4:8080;
}

server {
  listen 80;
  
  location / {
    proxy_pass http://backend;
    proxy_set_header Host $host;
  }
}
```

---

## 🔟 Security Best Practices

### Q23: CORS (Cross-Origin Resource Sharing) configure করেছেন?

**Answer**:
**CORS middleware** add করেছি:

```go
import "github.com/rs/cors"

func main() {
	router := gin.Default()
	
	// CORS configuration
	c := cors.New(cors.Options{
		AllowedOrigins:   []string{"http://localhost:3000", "https://agro-gsc.com"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE"},
		AllowedHeaders:   []string{"Content-Type", "Authorization"},
		ExposedHeaders:   []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           300,
	})
	
	router.Use(c)
	
	router.Run(":8080")
}
```

---

### Q24: SQL Injection prevention করেছেন?

**Answer**:
**Parameterized queries** ব্যবহার করেছি:

```go
// ❌ VULNERABLE (SQL Injection)
email := c.Query("email")
query := "SELECT * FROM users WHERE email = '" + email + "'"
db.Raw(query)

// ✅ SAFE (Parameterized)
email := c.Query("email")
var user User
db.Where("email = ?", email).First(&user)

// Using prepared statements
stmt, _ := db.Prepare("SELECT * FROM users WHERE email = ?")
stmt.QueryRow(email)
```

---

### Q25: HTTPS/TLS setup করেছেন?

**Answer**:
**SSL certificates** configure করেছি:

```go
func main() {
	router := gin.Default()
	
	// Setup routes
	setupRoutes(router)
	
	// Run with TLS
	router.RunTLS(
		":443",
		"path/to/cert.pem",
		"path/to/key.pem",
	)
}

// Or using Let's Encrypt (free)
import "golang.org/x/crypto/acme/autocert"

func main() {
	router := gin.Default()
	
	m := &autocert.Manager{
		Prompt: autocert.AcceptTOS,
		HostPolicy: autocert.HostWhitelist("agro-gsc.com"),
		Cache: autocert.DirCache("certs"),
	}
	
	server := &http.Server{
		Addr: ":443",
		TLSConfig: &tls.Config{GetCertificate: m.GetCertificate},
		Handler: router,
	}
	
	server.ListenAndServeTLS("", "")
}
```

---

## বিশেষ Questions

### Q26: GraphQL vs REST - কেন REST বেছে নিয়েছেন?

**Answer**:
**REST advantages আমাদের use case-এর জন্য**:

```
Feature         REST    GraphQL
─────────────────────────────
Simplicity      ✅      ❌
Caching         ✅      ❌
Learning curve  ✅      ❌
Real-time       ❌      ✅
Flexible queries❌      ✅
```

আমাদের project-এ:
- Simple CRUD operations
- Clear endpoint structure
- Easy to cache
- Smaller team

তাই REST যথেষ্ট ছিল।

---

### Q27: Microservices architecture করবেন কেন?

**Answer**:
ভবিষ্যতে যখন বড় হবে:

```
Monolith (Current)     Microservices (Future)
─────────────────────  ──────────────────────
Single binary          Multiple services
  - Users              - Auth Service
  - Soil data          - Soil Service
  - Crops              - Crop Service
  - Recommendations    - Recommendation Service
  - Notifications      - Notification Service

Benefits:
✅ Independent scaling
✅ Technology diversity
✅ Team independence
✅ Fault isolation
```

---

### Q28: Message Queue (RabbitMQ/Kafka) কেন ব্যবহার করবেন?

**Answer**:
**Async operations** এর জন্য:

```
Synchronous approach:
User creates crop → API waits for email sent → Response
(Slow if email service down)

Asynchronous approach:
User creates crop → API sends message to queue → Response
Message queue → Email service processes async
(Fast, decoupled)
```

---

### Q29: How do you handle file uploads?

**Answer**:
**File upload handling**:

```go
func UploadFarmImage(c *gin.Context) {
	// Get file from request
	file, err := c.FormFile("image")
	if err != nil {
		c.JSON(400, gin.H{"error": "No file"})
		return
	}
	
	// Validate file
	if file.Size > 5*1024*1024 { // 5MB limit
		c.JSON(400, gin.H{"error": "File too large"})
		return
	}
	
	// Validate file type
	ext := filepath.Ext(file.Filename)
	if ext != ".jpg" && ext != ".png" {
		c.JSON(400, gin.H{"error": "Invalid file type"})
		return
	}
	
	// Save file
	filename := fmt.Sprintf("%d-%s", time.Now().Unix(), file.Filename)
	if err := c.SaveUploadedFile(file, "uploads/"+filename); err != nil {
		c.JSON(500, gin.H{"error": "Failed to save"})
		return
	}
	
	// Store metadata in database
	db.Exec("INSERT INTO images VALUES (?, ?)", farmID, filename)
	
	c.JSON(200, gin.H{
		"filename": filename,
		"url": "/uploads/" + filename,
	})
}
```

---

### Q30: Background jobs কিভাবে handle করছেন?

**Answer**:
**Cron jobs / Scheduled tasks**:

```go
import "github.com/robfig/cron/v3"

func main() {
	c := cron.New()
	
	// Daily soil analysis at 6 AM
	c.AddFunc("0 6 * * *", func() {
		AnalyzeSoilData()
	})
	
	// Generate recommendations every Monday at 9 AM
	c.AddFunc("0 9 * * 1", func() {
		GenerateWeeklyRecommendations()
	})
	
	// Clean old logs every day
	c.AddFunc("@daily", func() {
		CleanOldLogs()
	})
	
	c.Start()
	select {} // Block forever
}

func AnalyzeSoilData() {
	// Query all farms
	// Analyze soil conditions
	// Generate alerts
	logger.Info("Daily soil analysis completed")
}
```

---

## 📊 Backend Summary Table

| বিষয় | Tools/Technologies |
|------|-------------------|
| **Language** | Go 1.21+ |
| **Framework** | Gin / Echo |
| **Database** | MySQL / PostgreSQL |
| **Caching** | Redis |
| **Authentication** | JWT + bcrypt |
| **Testing** | Go testing + Testify |
| **Logging** | Zap / Logrus |
| **API Doc** | Swagger/OpenAPI |
| **Deployment** | Docker + Docker Compose |
| **CI/CD** | GitHub Actions |
| **Monitoring** | Prometheus + Grafana |

---

**Backend Preparation Tips:**
✅ Code examples memorize করুন  
✅ Database queries optimize করার concepts বুঝুন  
✅ Security practices জানুন  
✅ Architecture decisions explain করতে পারুন  
✅ Performance metrics mention করুন  

Good luck! 🚀🔧
