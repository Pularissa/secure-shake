const express = require('express');
const authMiddleware = require('../middleware/auth');
const {
  getTriggers,
  saveTrigger,
  updateTrigger,
  deleteTrigger
} = require('../controllers/triggerController');

const router = express.Router();

router.use(authMiddleware);

router.get('/', getTriggers);
router.post('/', saveTrigger);
router.put('/:id', updateTrigger);
router.delete('/:id', deleteTrigger);

module.exports = router;

