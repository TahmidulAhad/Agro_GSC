package routes

import (
	"agro-gsc/handlers"
	"agro-gsc/middleware"
	"net/http"
	"os"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func SetupRoutes() *gin.Engine {
	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:5173", "http://localhost:5174", "http://localhost:3000"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		AllowCredentials: true,
	}))

	os.MkdirAll("uploads", 0755)
	r.Static("/uploads", "./uploads")

	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok", "app": "Agro-GSC API", "version": "1.0.0"})
	})

	api := r.Group("/api")
	{
		auth := api.Group("/auth")
		auth.POST("/register", handlers.Register)
		auth.POST("/login", handlers.Login)

		api.GET("/crops", handlers.GetCrops)
		api.GET("/diseases", handlers.GetDiseases)
		api.GET("/market/prices", handlers.GetMarketPrices)

		p := api.Group("/")
		p.Use(middleware.AuthRequired())
		{
			p.GET("/me", handlers.GetMe)
			p.PUT("/users/profile", handlers.UpdateProfile)
			p.POST("/detect", handlers.DetectDisease)
			p.GET("/history", handlers.GetUserHistory)
			p.GET("/expert/queue", handlers.GetExpertQueue)
			p.GET("/expert/history", handlers.GetExpertHistory)
			p.POST("/requests/:id/accept", handlers.AcceptRequest)
			p.PUT("/requests/:id/resolve", handlers.ResolveRequest)
			p.POST("/requests/:id/escalate", handlers.EscalateRequest)
		}

		admin := api.Group("/admin")
		admin.Use(middleware.AuthRequired(), middleware.RequireRole("admin"))
		{
			admin.GET("/users", handlers.GetAllUsers)
			admin.PUT("/users/:id/role", handlers.UpdateUserRole)
			admin.DELETE("/users/:id", handlers.DeleteUser)
			admin.GET("/requests", handlers.AdminGetRequests)
			admin.DELETE("/requests/:id", handlers.AdminDeleteRequest)
		}
	}

	r.GET("/ws/chat/:requestId", handlers.ChatWS)
	return r
}
