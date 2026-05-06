const express = require('express');
const authMiddleware = require('../middleware/auth');
const {
  triggerAlert,
  getAlertHistory,
  getAlertDetails,
  resendAlert
} = require('../controllers/alertController');

const router = express.Router();

router.use(authMiddleware);

router.post('/trigger', triggerAlert);
router.get('/history', getAlertHistory);
router.get('/:id', getAlertDetails);
router.post('/:id/resend', resendAlert);

module.exports = router;

