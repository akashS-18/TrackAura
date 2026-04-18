import User from '../models/User';
import { generateNotification } from './notification.service';

const CHECK_INTERVAL = 1000 * 60 * 60; // 1 hour

/**
 * Initializes a background worker that runs periodically to trigger
 * AI Smart Notifications natively for active users.
 */
export function startNotificationScheduler() {
  console.log('🤖 Starting Smart Notification Scheduler...');
  
  // Run once immediately, then on interval
  setTimeout(() => {
    runNotificationCycle();
  }, 5000);

  setInterval(runNotificationCycle, CHECK_INTERVAL);
}

/**
 * Iterates through active users and invokes generateNotification
 * to evaluate burnout, streak risk, low consistency, etc.
 */
async function runNotificationCycle() {
  try {
    const activeUsers = await User.find({ isVerified: true }).select('_id');
    
    for (const user of activeUsers) {
      try {
        await generateNotification(user._id.toString());
      } catch (err) {
        console.error(`Failed to generate scheduled notification for user ${user._id}:`, err);
      }
    }
  } catch (error) {
    console.error('Notification scheduler cycle failed:', error);
  }
}
