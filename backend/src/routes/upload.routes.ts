import { Router } from 'express';
import { uploadImages } from '../controllers/upload.controller';
import { authenticateToken } from '../middlewares/auth.middleware';
import { upload } from '../middlewares/upload.middleware';

const router = Router();

router.post('/images', authenticateToken, upload.array('images', 5), uploadImages);

export default router;
