package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"dns-profiler/internal/models"
	"dns-profiler/internal/services"
)

type ConfigHandler struct {
	configService *services.ConfigService
}

func NewConfigHandler(configService *services.ConfigService) *ConfigHandler {
	return &ConfigHandler{
		configService: configService,
	}
}

func (h *ConfigHandler) GenerateIOSConfig(c *gin.Context) {
	var req models.IOSConfigRequest

	if c.Request.Method == "GET" {
		if err := c.ShouldBindQuery(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"error":   "Invalid request format",
				"details": err.Error(),
			})
			return
		}
	} else {
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{
				"error":   "Invalid request format",
				"details": err.Error(),
			})
			return
		}
	}

	if req.ProfileName == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Profile name is required",
		})
		return
	}

	if len(req.DNSServers) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "At least one DNS server is required",
		})
		return
	}

	result, err := h.configService.GenerateIOSConfig(&req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "Failed to generate iOS config",
			"details": err.Error(),
		})
		return
	}

	if c.Query("download") == "true" {
		c.Header("Content-Disposition", "attachment; filename=\""+result.FileName+"\"")
		c.Header("Content-Type", result.ContentType)
		c.String(http.StatusOK, result.ConfigData)
		return
	}

	c.JSON(http.StatusOK, result)
}
