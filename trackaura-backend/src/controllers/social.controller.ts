import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import User from '../models/User';
import Friendship from '../models/Friendship';
import { sendSuccess, sendError } from '../utils/response.utils';
import mongoose from 'mongoose';

/**
 * POST /api/social/request
 * Send a friend request by email.
 */
export const sendFriendRequest = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { email } = req.body;

    if (!email) { sendError(res, 'Email is required', 400); return; }

    const recipient = await User.findOne({ email: email.toLowerCase() });
    if (!recipient) { sendError(res, 'User not found', 404); return; }

    if (recipient._id.toString() === userId) {
      sendError(res, 'You cannot send a friend request to yourself', 400);
      return;
    }

    // Check if a request already exists in either direction
    const existing = await Friendship.findOne({
      $or: [
        { requesterId: userId, recipientId: recipient._id },
        { requesterId: recipient._id, recipientId: userId }
      ]
    });

    if (existing) {
      sendError(res, 'A friend request or friendship already exists via this email', 400);
      return;
    }

    const friendship = await Friendship.create({
      requesterId: userId,
      recipientId: recipient._id,
      status: 'pending'
    });

    sendSuccess(res, friendship, 'Friend request sent', 201);
  } catch (err) {
    sendError(res, 'Failed to send friend request', 500, err);
  }
};

/**
 * POST /api/social/accept/:id
 * Accept a friend request.
 */
export const acceptFriendRequest = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { id } = req.params;

    const friendship = await Friendship.findOneAndUpdate(
      { _id: id, recipientId: userId, status: 'pending' },
      { status: 'accepted' },
      { new: true }
    );

    if (!friendship) { sendError(res, 'Pending request not found', 404); return; }

    sendSuccess(res, friendship, 'Friend request accepted');
  } catch (err) {
    sendError(res, 'Failed to accept request', 500, err);
  }
};

/**
 * GET /api/social/requests
 * Get pending incoming friend requests.
 */
export const getPendingRequests = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const requests = await Friendship.find({ recipientId: userId, status: 'pending' })
      .populate('requesterId', 'name email avatar level');
      
    sendSuccess(res, requests, 'Pending requests fetched');
  } catch (err) {
    sendError(res, 'Failed to fetch pending requests', 500, err);
  }
};

/**
 * GET /api/social/leaderboard
 * Computes a leaderboard among accepted friends (including the user).
 */
export const getLeaderboard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    // Get all accepted friendships
    const friendships = await Friendship.find({
      $or: [
        { requesterId: userId, status: 'accepted' },
        { recipientId: userId, status: 'accepted' }
      ]
    }).lean();

    // Extract friend IDs
    const friendIds = friendships.map(f => {
      const requester = String(f.requesterId);
      const recipient = String(f.recipientId);
      return requester === userId ? new mongoose.Types.ObjectId(recipient) : new mongoose.Types.ObjectId(requester);
    });

    // Include the user themselves in the leaderboard
    friendIds.push(new mongoose.Types.ObjectId(userId));

    // Fetch user details for the leaderboard
    const users = await User.find({ _id: { $in: friendIds } })
      .select('name avatar level totalXP currentStreak')
      .lean();

    // Sort heavily by XP and then Streak to define ranking
    users.sort((a, b) => {
      if (b.totalXP !== a.totalXP) return b.totalXP - a.totalXP;
      return b.currentStreak - a.currentStreak;
    });

    // Format output
    const leaderboard = users.map((u, index) => ({
      ...u,
      rank: index + 1,
      isMe: String(u._id) === userId
    }));

    sendSuccess(res, { leaderboard, friendsCount: friendIds.length - 1 }, 'Friends leaderboard fetched');
  } catch (err) {
    sendError(res, 'Failed to fetch leaderboard', 500, err);
  }
};
