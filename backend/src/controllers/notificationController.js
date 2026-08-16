const Notification = require('../models/Notification');

// ─── Get Notifications For Current User ───────────────────────────────────────
exports.getNotifications = async (req, res) => {
  const userId = req.user._id;
  const userRole = req.user.role;

  const notifications = await Notification.find({
    $or: [
      { recipient: userId },
      { recipient: null, targetRole: 'all' },
      { recipient: null, targetRole: userRole },
    ],
  })
    .sort({ createdAt: -1 })
    .limit(20);

  const notificationsWithReadStatus = notifications.map((n) => {
    const isRead = n.readBy ? n.readBy.some((id) => id.toString() === userId.toString()) : false;
    return {
      _id: n._id,
      title: n.title,
      message: n.message,
      type: n.type,
      link: n.link,
      read: isRead,
      createdAt: n.createdAt,
    };
  });

  const unreadCount = notificationsWithReadStatus.filter((n) => !n.read).length;

  res.status(200).json({
    success: true,
    unreadCount,
    notifications: notificationsWithReadStatus,
  });
};

// ─── Mark Notification As Read ────────────────────────────────────────────────
exports.markAsRead = async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;

  await Notification.findByIdAndUpdate(id, {
    $addToSet: { readBy: userId },
  });

  res.status(200).json({ success: true, message: 'Notification marked as read.' });
};

// ─── Mark All As Read ─────────────────────────────────────────────────────────
exports.markAllAsRead = async (req, res) => {
  const userId = req.user._id;
  const userRole = req.user.role;

  await Notification.updateMany(
    {
      $or: [
        { recipient: userId },
        { recipient: null, targetRole: 'all' },
        { recipient: null, targetRole: userRole },
      ],
    },
    { $addToSet: { readBy: userId } }
  );

  res.status(200).json({ success: true, message: 'All notifications marked as read.' });
};

// ─── Create Announcement / Broadcast Notification (Teacher/Admin) ─────────────
exports.createNotification = async (req, res) => {
  const { title, message, type, targetRole, recipientId, link } = req.body;

  if (!title || !message) {
    return res.status(400).json({ success: false, message: 'Title and message are required.' });
  }

  const notification = await Notification.create({
    title,
    message,
    type: type || 'announcement',
    targetRole: targetRole || 'all',
    recipient: recipientId || null,
    link: link || '',
  });

  res.status(201).json({
    success: true,
    message: 'Notification sent successfully.',
    notification,
  });
};
