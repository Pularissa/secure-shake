const EmergencyTrigger = require('../models/EmergencyTrigger');
const User = require('../models/User');

const getTriggers = async (req, res) => {
  try {
    const userId = req.userId;
    const triggers = await EmergencyTrigger.find({ userId });
    res.json(triggers);
  } catch (error) {
    console.error('Get triggers error:', error);
    res.status(500).json({ error: error.message });
  }
};

const saveTrigger = async (req, res) => {
  try {
    const userId = req.userId;
    const { triggerType, tapCount, sensitivity } = req.body;

    if (!triggerType) {
      return res.status(400).json({ error: 'Trigger type is required' });
    }

    // Check if trigger already exists for this user
    let trigger = await EmergencyTrigger.findOne({ userId, triggerType });

    if (trigger) {
      // Update existing trigger
      trigger.tapCount = tapCount || trigger.tapCount;
      trigger.sensitivity = sensitivity || trigger.sensitivity;
      await trigger.save();
      console.log(`[v0] Trigger updated for user ${userId}: ${triggerType}`);
    } else {
      // Create new trigger
      trigger = new EmergencyTrigger({
        userId,
        triggerType,
        tapCount: tapCount || 3,
        sensitivity: sensitivity || 5
      });
      await trigger.save();
      console.log(`[v0] Trigger saved for user ${userId}: ${triggerType}`);

      // Add trigger ID to user's emergencyTriggers array
      await User.findByIdAndUpdate(
        userId,
        { $push: { emergencyTriggers: trigger._id } },
        { new: true }
      );
    }

    res.status(201).json({
      message: 'Trigger saved successfully',
      trigger
    });
  } catch (error) {
    console.error('Save trigger error:', error);
    res.status(500).json({ error: error.message });
  }
};

const updateTrigger = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const { triggerType, tapCount, sensitivity, isActive } = req.body;

    const trigger = await EmergencyTrigger.findOne({ _id: id, userId });
    if (!trigger) {
      return res.status(404).json({ error: 'Trigger not found' });
    }

    trigger.triggerType = triggerType || trigger.triggerType;
    trigger.tapCount = tapCount !== undefined ? tapCount : trigger.tapCount;
    trigger.sensitivity = sensitivity || trigger.sensitivity;
    trigger.isActive = isActive !== undefined ? isActive : trigger.isActive;

    await trigger.save();
    console.log(`[v0] Trigger updated: ${id}`);

    res.json({
      message: 'Trigger updated successfully',
      trigger
    });
  } catch (error) {
    console.error('Update trigger error:', error);
    res.status(500).json({ error: error.message });
  }
};

const deleteTrigger = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const trigger = await EmergencyTrigger.findOne({ _id: id, userId });
    if (!trigger) {
      return res.status(404).json({ error: 'Trigger not found' });
    }

    await EmergencyTrigger.deleteOne({ _id: id });
    console.log(`[v0] Trigger deleted: ${id}`);

    // Remove trigger ID from user's emergencyTriggers array
    await User.findByIdAndUpdate(
      userId,
      { $pull: { emergencyTriggers: id } },
      { new: true }
    );

    res.json({ message: 'Trigger deleted successfully' });
  } catch (error) {
    console.error('Delete trigger error:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getTriggers,
  saveTrigger,
  updateTrigger,
  deleteTrigger
};
