import express from 'express';
import { uploadResume, getHistory } from '../controllers/resumeController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/upload', protect, uploadResume);
router.get('/history', protect, getHistory);

export default router;
