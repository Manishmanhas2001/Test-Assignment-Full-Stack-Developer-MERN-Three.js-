import { Router } from 'express';
import {
  deleteModel,
  getModels,
  uploadModel,
} from '../controllers/modelController.js';
import { uploadSingleModel } from '../middleware/uploadMiddleware.js';

const router = Router();

router.post('/upload', uploadSingleModel, uploadModel);
router.get('/', getModels);
router.delete('/:id', deleteModel);

export default router;
