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
		AllowOrigins:     []string{"http://localhost:5173", "http://localhost:3000"},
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
		api.GET("/market/prices", handlers.GetMarketPrices)

		p := api.Group("/")
		p.Use(middleware.AuthRequired())
		{
			p.GET("/me", handlers.GetMe)
			p.POST("/detect", handlers.DetectDisease)
			p.GET("/history", handlers.GetUserHistory)
			p.GET("/expert/queue", handlers.GetExpertQueue)
			p.PUT("/requests/:id/resolve", handlers.ResolveRequest)
		}
	}

	r.GET("/ws/chat/:requestId", handlers.ChatWS)
	return r
}
