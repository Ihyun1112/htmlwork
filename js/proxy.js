// npm init -y
// npm install express cors
// node proxy.js

const express = require("express");
const cors = require("cors");
// const dotenv = require("dotenv");

// dotenv.config();

const app = express();

//setting
// Live Server 주소만 허용
app.use(cors({
    origin: "http://127.0.0.1:5500",
    methods: ["POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

//주소 처리
// EXAONE API 프록시
app.post("/api/chat", async (req, res) => {
    try {
        const APIKEY =req.get("Authorization");
        console.log(APIKEY);
        const response = await fetch(
            "https://api.exaone.ai/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Authorization": `${APIKEY}`,
                    "Content-Type": "application/json"
                    // "Authorization": `Bearer sk-vnfNOqTEh-3R6ALJPM04i0y8xN5j0_PrRWkyUbBy1bU`
                },
                body: JSON.stringify(req.body)
            }
        );

        const data = await response.json();

        res.status(response.status).json(data);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "EXAONE API 요청 실패"
        });
    }
});

// 실행함수
app.listen(3000, () => {
    console.log("Proxy server running at http://localhost:3000");
});