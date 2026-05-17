package handlers

import (
	"agro-gsc/database"
	"agro-gsc/models"
	"net/http"
	
	"github.com/gin-gonic/gin"
)

type PriceWithTrend struct {
	models.MarketPrice
	Trend      string  `json:"trend"`
	ChangeAmt  float64 `json:"change_amt"`
}

func GetMarketPrices(c *gin.Context) {
	market := c.Query("market")
	cropID := c.Query("crop_id")

	q := database.DB.Preload("Crop")
	if market != "" {
		q = q.Where("market_name LIKE ?", "%"+market+"%")
	}
	if cropID != "" {
		q = q.Where("crop_id = ?", cropID)
	}

	var prices []models.MarketPrice
	q.Order("market_name, crop_id").Find(&prices)

	trends := []string{"up", "up", "down", "stable", "up", "down", "stable", "up"}
	changes := []float64{2.5, 1.0, -3.0, 0, 4.0, -1.5, 0, 3.5}
	result := make([]PriceWithTrend, len(prices))
	for i, p := range prices {
		idx := int(p.CropID) % len(trends)
		result[i] = PriceWithTrend{
			MarketPrice: p,
			Trend:       trends[idx],
			ChangeAmt:   changes[idx],
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"prices":  result,
		"markets": []string{"Dhaka (ঢাকা)", "Chattogram (চট্টগ্রাম)", "Sylhet (সিলেট)", "Rajshahi (রাজশাহী)", "Khulna (খুলনা)"},
	})
}
