import { Response } from 'express';
import { sendSuccess, sendError } from '../utils/response.utils';
import { AuthRequest } from '../middlewares/auth.middleware';
import Notification from '../models/Notification';
import { generateNotification } from '../services/notification.service';

/**
 * POST /api/notifications/generate
 * Runs the full detection + Gemini flow for the authenticated user.
 */
export const generateUserNotification = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    if (!userId) { sendError(res, 'User not authenticated', 401); return; }

    // Throttle: don't generate if a notification was created in the last hour
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentNotification = await Notification.findOne({
      userId,
      createdAt: { $gte: oneHourAgo },
    });

    if (recentNotification) {
      sendSuccess(res, { notification: recentNotification, throttled: true }, 'Recent notification exists');
      return;
    }

    const notification = await generateNotification(userId);

    if (!notification) {
      sendSuccess(res, { notification: null }, 'No issues detected — you are on track!');
      return;
    }

    sendSuccess(res, { notification }, 'Notification generated', 201);
  } catch (err) {
    sendError(res, 'Failed to generate notification', 500, err);
  }
};

/**
 * GET /api/notifications
 * Returns the user's notifications sorted by newest first.
 */
export const getNotifications = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const notifications = await Notification.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(20);

    const unreadCount = await Notification.countDocuments({ userId: req.userId, isRead: false });

    sendSuccess(res, { notifications, unreadCount });
  } catch (err) {
    sendError(res, 'Failed to fetch notifications', 500, err);
  }
};

/**
 * PATCH /api/notifications/:id/read
 * Marks a notification as read.
 */
export const markAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { isRead: true },
      { new: true }
    );

    if (!notification) { sendError(res, 'Notification not found', 404); return; }

    sendSuccess(res, notification, 'Notification marked as read');
  } catch (err) {
    sendError(res, 'Failed to update notification', 500, err);
  }
};

/**
 * PATCH /api/notifications/read-all
 * Marks all notifications as read.
 */
export const markAllAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await Notification.updateMany(
      { userId: req.userId, isRead: false },
      { isRead: true }
    );

    sendSuccess(res, null, 'All notifications marked as read');
  } catch (err) {
    sendError(res, 'Failed to update notifications', 500, err);
  }
};

/**
 * DELETE /api/notifications/:id
 * Deletes a notification.
 */
export const deleteNotification = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!notification) { sendError(res, 'Notification not found', 404); return; }

    sendSuccess(res, null, 'Notification deleted');
  } catch (err) {
    sendError(res, 'Failed to delete notification', 500, err);
  }
};
