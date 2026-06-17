// emotion.controller.js
// Handles emotion detection from user text
// Calls Python AI service (DistilBERT) on port 8000
// Falls back to keyword matching if Python service is down

const axios = require('axios');
const { sendSuccess, sendError } = require('../utils/response.util');

// Python AI service URL (from .env)
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// ── Fallback: Emotion keyword mappings ──
// Used ONLY when Python AI service is unreachable
const emotionKeywords = {
    excited: ['excited', 'thrilled', 'amazing', 'awesome', 'pumped', 'can\'t wait', 'woohoo', 'yay'],
    happy: ['happy', 'joyful', 'cheerful', 'great', 'wonderful', 'smile', 'glad', 'love'],
    relaxed: ['relaxed', 'calm', 'peaceful', 'chill', 'serene', 'quiet', 'easy', 'rest'],
    adventurous: ['adventure', 'explore', 'discover', 'thrill', 'daring', 'bold', 'wild', 'extreme'],
    sad: ['sad', 'down', 'upset', 'depressed', 'unhappy', 'lonely', 'miss', 'blue'],
    stressed: ['stressed', 'anxious', 'worried', 'nervous', 'tense', 'overwhelmed', 'pressure'],
    romantic: ['romantic', 'love', 'date', 'couple', 'together', 'honeymoon', 'special'],
    curious: ['curious', 'wonder', 'interested', 'learn', 'know', 'explore', 'discover']
};

// Emoji to emotion mapping (fallback)
const emojiMappings = {
    '😊': 'happy', '😃': 'happy', '😄': 'happy',
    '🤩': 'excited', '🎉': 'excited',
    '😎': 'relaxed', '😌': 'relaxed', '🧘': 'relaxed',
    '🏔️': 'adventurous', '⛰️': 'adventurous', '🎿': 'adventurous',
    '😢': 'sad', '😔': 'sad',
    '😰': 'stressed',
    '❤️': 'romantic', '💕': 'romantic',
    '🤔': 'curious', '🧐': 'curious'
};


// ─────────────────────────────────────────────
// POST /api/v1/emotion/detect
// Detects emotion from user text or emoji
// Body: { text: "I'm so excited for this trip!" }
// Returns: { emotion: "excited", confidence: 0.95 }
// ─────────────────────────────────────────────
const detectEmotion = async (req, res) => {
    try {
        const { text } = req.body;

        if (!text || text.trim().length === 0) {
            return sendError(res, 400, 'Text is required for emotion detection.');
        }

        // ── Try Python AI Service First ──
        try {
            const aiResponse = await axios.post(
                `${AI_SERVICE_URL}/predict-emotion`,
                { text: text },
                { timeout: 10000 }   // 10 second timeout
            );

            const aiData = aiResponse.data;

            // Python service returned successfully
            console.log(`✅ AI Emotion: "${aiData.top}" (score: ${aiData.score}) for: "${text.substring(0, 50)}..."`);

            return sendSuccess(res, 200, 'Emotion detected by AI.', {
                emotion: aiData.top,
                confidence: aiData.score,
                method: 'ai',
                allEmotions: aiData.all || []
            });

        } catch (aiError) {
            // Python service is down or errored — use fallback
            console.log(`⚠️ AI service unavailable, using fallback. Error: ${aiError.message}`);
        }

        // ── Fallback: Keyword + Emoji Matching ──
        const inputText = text.toLowerCase().trim();

        // Check emojis first
        for (const [emoji, emotion] of Object.entries(emojiMappings)) {
            if (text.includes(emoji)) {
                return sendSuccess(res, 200, 'Emotion detected from emoji (fallback).', {
                    emotion: emotion,
                    confidence: 0.85,
                    method: 'emoji_fallback',
                    allEmotions: []
                });
            }
        }

        // Keyword matching
        let bestEmotion = 'neutral';
        let bestScore = 0;

        for (const [emotion, keywords] of Object.entries(emotionKeywords)) {
            let matchCount = 0;
            for (const keyword of keywords) {
                if (inputText.includes(keyword)) {
                    matchCount++;
                }
            }
            const score = matchCount / keywords.length;
            if (score > bestScore) {
                bestScore = score;
                bestEmotion = emotion;
            }
        }

        const confidence = bestScore > 0 ? Math.min(bestScore + 0.5, 0.95) : 0.3;

        return sendSuccess(res, 200, 'Emotion detected (fallback).', {
            emotion: bestEmotion,
            confidence: parseFloat(confidence.toFixed(2)),
            method: bestScore > 0 ? 'keyword_fallback' : 'default_fallback',
            allEmotions: []
        });

    } catch (error) {
        console.error('❌ Emotion detection error:', error.message);
        return sendError(res, 500, 'Server error during emotion detection.');
    }
};

module.exports = { detectEmotion };
