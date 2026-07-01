import express from 'express';
import { predictTriage, chatbotChat } from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/triage', protect, predictTriage);
router.post('/chatbot', protect, chatbotChat);

export default router;
