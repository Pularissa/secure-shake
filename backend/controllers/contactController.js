const TrustedContact = require('../models/TrustedContact');
const User = require('../models/User');

const getContacts = async (req, res) => {
  try {
    const userId = req.userId;
    const contacts = await TrustedContact.find({ userId });
    res.json(contacts);
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({ error: error.message });
  }
};

const addContact = async (req, res) => {
  try {
    const userId = req.userId;
    const { name, phone, relationship, email } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ error: 'Name and phone are required' });
    }

    const contact = new TrustedContact({
      userId,
      name,
      phone,
      relationship,
      email
    });

    await contact.save();
    console.log(`[v0] Contact added for user ${userId}: ${name}`);

    // Add contact ID to user's emergencyContacts array
    await User.findByIdAndUpdate(
      userId,
      { $push: { emergencyContacts: contact._id } },
      { new: true }
    );

    res.status(201).json({
      message: 'Contact added successfully',
      contact
    });
  } catch (error) {
    console.error('Add contact error:', error);
    res.status(500).json({ error: error.message });
  }
};

const updateContact = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const { name, phone, relationship, email } = req.body;

    const contact = await TrustedContact.findOne({ _id: id, userId });
    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    contact.name = name || contact.name;
    contact.phone = phone || contact.phone;
    contact.relationship = relationship || contact.relationship;
    contact.email = email || contact.email;

    await contact.save();
    console.log(`[v0] Contact updated: ${id}`);

    res.json({
      message: 'Contact updated successfully',
      contact
    });
  } catch (error) {
    console.error('Update contact error:', error);
    res.status(500).json({ error: error.message });
  }
};

const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const contact = await TrustedContact.findOne({ _id: id, userId });
    if (!contact) {
      return res.status(404).json({ error: 'Contact not found' });
    }

    await TrustedContact.deleteOne({ _id: id });
    console.log(`[v0] Contact deleted: ${id}`);

    // Remove contact ID from user's emergencyContacts array
    await User.findByIdAndUpdate(
      userId,
      { $pull: { emergencyContacts: id } },
      { new: true }
    );

    res.json({ message: 'Contact deleted successfully' });
  } catch (error) {
    console.error('Delete contact error:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getContacts,
  addContact,
  updateContact,
  deleteContact
};
