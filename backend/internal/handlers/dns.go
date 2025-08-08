package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"dns-profiler/internal/models"
	"dns-profiler/internal/services"
)

type DNSHandler struct {
	dnsService *services.DNSService
}

func NewDNSHandler(dnsService *services.DNSService) *DNSHandler {
	return &DNSHandler{
		dnsService: dnsService,
	}
}

func (h *DNSHandler) TestDNSLatency(c *gin.Context) {
	var req models.DNSTestRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":   "Invalid request format",
			"details": err.Error(),
		})
		return
	}

	if len(req.DNSServers) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "At least one DNS server is required",
		})
		return
	}

	if req.Domain == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Domain is required",
		})
		return
	}

	result, err := h.dnsService.TestDNSLatency(&req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "Failed to perform DNS test",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, result)
}

func (h *DNSHandler) TestEDNS(c *gin.Context) {
	var req models.EDNSTestRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":   "Invalid request format",
			"details": err.Error(),
		})
		return
	}

	if len(req.DNSServers) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "At least one DNS server is required",
		})
		return
	}

	if req.Domain == "" {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Domain is required",
		})
		return
	}

	result, err := h.dnsService.TestEDNS(&req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "Failed to perform EDNS test",
			"details": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, result)
}
