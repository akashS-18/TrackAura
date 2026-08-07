import { Response } from 'express';
import { sendSuccess, sendError } from '../utils/response.utils';
import { AuthRequest } from '../middlewares/auth.middleware';
import { getUserBadges } from '../services/badge.service';
import { BADGE_DEFINITIONS } from '../config/constants';

/**
 * GET /api/badges
 * Returns all badges with earned status for the authenticated user.
 */
export const getBadges = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    if (!userId) { sendError(res, 'User not authenticated', 401); return; }

    const badges = await getUserBadges(userId);
    sendSuccess(res, badges, 'Badges retrieved');
  } catch (err) {
    sendError(res, 'Failed to fetch badges', 500, err);
  }
};

/**
 * GET /api/badges/definitions
 * Returns all possible badge definitions (public, no auth needed).
 */
export const getBadgeDefinitions = async (_req: any, res: Response): Promise<void> => {
  sendSuccess(res, BADGE_DEFINITIONS, 'Badge definitions');
};
