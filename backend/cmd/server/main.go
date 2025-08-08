package main

import (
	"log"
	"net/http"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	"dns-profiler/internal/handlers"
	"dns-profiler/internal/services"
)

func main() {
	dnsService := services.NewDNSService()
	configService := services.NewConfigService()

	dnsHandler := handlers.NewDNSHandler(dnsService)
	configHandler := handlers.NewConfigHandler(configService)

	r := gin.Default()

	config := cors.DefaultConfig()
	config.AllowOrigins = []string{"http://localhost:5173", "http://localhost:3000"}
	config.AllowMethods = []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"}
	config.AllowHeaders = []string{"Origin", "Content-Type", "Accept", "Authorization"}
	r.Use(cors.New(config))

	api := r.Group("/api")
	{
		dns := api.Group("/dns")
		{
			dns.POST("/test", dnsHandler.TestDNSLatency)
			dns.POST("/edns", dnsHandler.TestEDNS)
		}

		config := api.Group("/config")
		{
			config.POST("/ios", configHandler.GenerateIOSConfig)
			config.GET("/ios", configHandler.GenerateIOSConfig)
		}
	}

	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":  "ok",
			"message": "DNS Profiler API is running",
		})
	})

	log.Println("DNS Profiler API server starting on :8080")
	if err := r.Run(":8080"); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}
