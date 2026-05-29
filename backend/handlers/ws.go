package handlers

import (
	"agro-gsc/config"
	"agro-gsc/database"
	"agro-gsc/models"
	"fmt"
	"log"
	"net/http"
	"strconv"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true },
}

type wsClient struct {
	conn      *websocket.Conn
	userID    uint
	userName  string
	requestID string
}

var (
	rooms   = make(map[string][]*wsClient)
	roomsMu sync.Mutex
)

func ChatWS(c *gin.Context) {
	reqID := c.Param("requestId")
	tokenStr := c.Query("token")

	cfg := config.Get()
	token, err := jwt.Parse(tokenStr, func(t *jwt.Token) (interface{}, error) {
		return []byte(cfg.JWTSecret), nil
	})
	if err != nil || !token.Valid {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid token"})
		return
	}
	claims := token.Claims.(jwt.MapClaims)
	userID := uint(claims["user_id"].(float64))

	var user models.User
	database.DB.First(&user, userID)

	var req models.Request
	if err := database.DB.First(&req, reqID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Request not found"})
		return
	}

	// Restrict access: only the farmer (owner) or the assigned expert can join
	if user.ID != req.UserID {
		if req.ExpertID == nil || *req.ExpertID != user.ID {
			c.JSON(http.StatusForbidden, gin.H{"error": "Access denied: You are not assigned to this request"})
			return
		}
	}

	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		log.Println("WS upgrade error:", err)
		return
	}

	client := &wsClient{conn: conn, userID: userID, userName: user.Name, requestID: reqID}
	roomsMu.Lock()
	rooms[reqID] = append(rooms[reqID], client)
	roomsMu.Unlock()

	// Send history
	var history []models.ChatMessage
	database.DB.Where("request_id = ?", reqID).Order("created_at").Find(&history)
	for _, msg := range history {
		var sender models.User
		database.DB.First(&sender, msg.SenderID)
		conn.WriteJSON(gin.H{"type": "history", "sender_name": sender.Name, "message": msg.Message, "timestamp": msg.CreatedAt})
	}

	// Welcome msg
	conn.WriteJSON(gin.H{"type": "system", "message": fmt.Sprintf("Welcome %s! You are connected to the consultation room.", user.Name)})

	defer func() {
		conn.Close()
		roomsMu.Lock()
		cls := rooms[reqID]
		for i, cl := range cls {
			if cl == client {
				rooms[reqID] = append(cls[:i], cls[i+1:]...)
				break
			}
		}
		roomsMu.Unlock()
	}()

	for {
		var msg struct{ Message string `json:"message"` }
		if err := conn.ReadJSON(&msg); err != nil {
			break
		}

		// Re-fetch request status to enforce resolved = read-only
		var latestReq models.Request
		database.DB.First(&latestReq, reqID)
		if latestReq.Status == "resolved" {
			conn.WriteJSON(gin.H{"type": "system", "message": "This consultation has been resolved. Chat is now read-only."})
			continue
		}

		rID, err := strconv.ParseUint(reqID, 10, 32)
		if err != nil {
			log.Println("Invalid reqID:", reqID)
			continue
		}
		chatMsg := models.ChatMessage{RequestID: uint(rID), SenderID: userID, Message: msg.Message}
		if err := database.DB.Create(&chatMsg).Error; err != nil {
			log.Println("Failed to save chat message:", err)
		}

		broadcast := gin.H{
			"type": "message", "sender_name": client.userName,
			"message": msg.Message, "timestamp": time.Now(),
		}
		roomsMu.Lock()
		for _, cl := range rooms[reqID] {
			cl.conn.WriteJSON(broadcast)
		}
		roomsMu.Unlock()
	}
}
