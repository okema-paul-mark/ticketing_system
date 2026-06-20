import { Router } from 'express';
import hqAuthController from '../controllers/hqAuthController';

const router = Router();

router.post('/register', hqAuthController.register);
router.post('/login', hqAuthController.login);

export default router;
