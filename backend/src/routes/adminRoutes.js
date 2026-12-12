const path = require('path');
const fs = require('fs');
const express = require('express');
const multer = require('multer');
const adminController = require('../controllers/adminController');
const { authenticate, requireRole } = require('../middleware/auth');
const { aiLimiter } = require('../middleware/rateLimiter');

const uploadDir = process.env.VERCEL
  ? '/tmp/ctet-pyq-uploads'
  : path.join(__dirname, '../../uploads/pyq');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['application/pdf', 'text/plain', 'application/json', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only PDF, TXT, JSON, or Word documents are allowed.'));
  },
});

const router = express.Router();
router.use(authenticate, requireRole('ADMIN'));

router.get('/overview', adminController.getOverview);
router.get('/candidates', adminController.listCandidates);
router.post('/candidates', adminController.createCandidate);
router.patch('/candidates/:id/status', adminController.toggleCandidateStatus);

router.get('/appeals', adminController.listAppeals);
router.post('/appeals/:id/admit', adminController.admitAppeal);
router.post('/appeals/:id/reject', adminController.rejectAppeal);

router.get('/questions', adminController.listQuestions);
router.post('/questions', adminController.createQuestion);
router.put('/questions/:id', adminController.updateQuestion);
router.delete('/questions/:id', adminController.deleteQuestion);

router.get('/subjects', adminController.listSubjectsAndTopics);
router.post('/topics', adminController.createTopic);

router.post('/ai/generate', aiLimiter, adminController.generateAIQuestions);
router.get('/ai/logs', adminController.listGenerationLogs);

router.put('/settings', adminController.updateSettings);

router.post('/pyq-documents', upload.single('file'), adminController.uploadPYQDocument);
router.get('/pyq-documents', adminController.listPYQDocuments);

module.exports = router;
