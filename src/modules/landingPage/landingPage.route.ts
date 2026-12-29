import { Router } from 'express';
import { authMiddleware } from '../../middleware/authMiddleware';
import { dashboardLimiter } from '../../middleware/rateLimiter';
import { upload } from '../../middleware/multer.middleware';
import { LandingPageController } from './landingPage.controller';

const router = Router();

router.use(authMiddleware('tenant_admin'), dashboardLimiter);

const landingUploadFields = upload.fields([
  { name: 'logoFile', maxCount: 1 },
  { name: 'heroImageFile', maxCount: 1 },
  { name: 'benefitsImageFile', maxCount: 1 },
]);

router.post('/upload-image', upload.single('image'), LandingPageController.uploadLandingImage);
router.get('/', LandingPageController.listLandingPages);
router.get('/:id', LandingPageController.getLandingPageById);
router.post('/', landingUploadFields, LandingPageController.createLandingPage);
router.patch('/:id', landingUploadFields, LandingPageController.updateLandingPage);
router.delete('/:id', LandingPageController.deleteLandingPage);

export const LandingPageRoutes = router;
