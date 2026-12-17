const Notification = require('../models/Notification');

const createNotification = async ({
  user,
  type,
  title,
  message,
  link = '/dashboard',
  relatedUser = null,
}) => {
  try {
    await Notification.create({
      user,
      type,
      title,
      message,
      link,
      relatedUser,
    });
  } catch (err) {
    console.error('Notification creation error:', err.message);
  }
};

module.exports = createNotification;
