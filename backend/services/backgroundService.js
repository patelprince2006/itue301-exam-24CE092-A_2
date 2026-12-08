const EventEmitter = require('events');

class CourierEventBus extends EventEmitter {}

const eventBus = new CourierEventBus();
const MAX_ACTIVITY_LOGS = 100;
const activityLogs = [];

const pushActivity = (entry) => {
  activityLogs.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  });
  if (activityLogs.length > MAX_ACTIVITY_LOGS) {
    activityLogs.length = MAX_ACTIVITY_LOGS;
  }
};

// Simulate non-blocking async processing (email/SMS dispatch, audit persistence)
const runAsyncTask = (taskName, handler) => {
  setImmediate(async () => {
    const start = process.hrtime.bigint();
    try {
      await handler();
      const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
      console.log(`[BackgroundService] ${taskName} completed in ${durationMs.toFixed(2)}ms`);
    } catch (err) {
      console.error(`[BackgroundService] Error in ${taskName}:`, err.message);
      pushActivity({
        type: 'error',
        title: `Background job failed: ${taskName}`,
        detail: err.message,
      });
    }
  });
};

eventBus.on('parcel:booked', (payload) => {
  runAsyncTask(`parcel:booked:${payload.trackingId}`, async () => {
    // Non-blocking notification & dispatch queue simulation
    await new Promise((resolve) => setTimeout(resolve, 15));
    pushActivity({
      type: 'parcel_booked',
      title: `Parcel ${payload.trackingId} booked`,
      detail: `${payload.serviceType.toUpperCase()} (${payload.weightKg} kg, INR ${payload.charge}) to ${payload.destinationCity}`,
      actorEmail: payload.customerEmail,
    });
  });
});

eventBus.on('parcel:statusUpdated', (payload) => {
  runAsyncTask(`parcel:statusUpdated:${payload.trackingId}`, async () => {
    await new Promise((resolve) => setTimeout(resolve, 10));
    pushActivity({
      type: 'status_updated',
      title: `Parcel ${payload.trackingId} marked ${payload.newStatus}`,
      detail: `Updated from ${payload.previousStatus} to ${payload.newStatus} by ${payload.agentName || 'Agent'}`,
      actorEmail: payload.agentEmail,
    });
  });
});

eventBus.on('parcel:cancelled', (payload) => {
  runAsyncTask(`parcel:cancelled:${payload.trackingId}`, async () => {
    await new Promise((resolve) => setTimeout(resolve, 10));
    pushActivity({
      type: 'parcel_cancelled',
      title: `Parcel ${payload.trackingId} cancelled`,
      detail: `Booking cancelled by ${payload.cancelledBy}`,
      actorEmail: payload.actorEmail,
    });
  });
});

eventBus.on('hub:mutated', (payload) => {
  runAsyncTask(`hub:mutated:${payload.action}`, async () => {
    pushActivity({
      type: 'hub_updated',
      title: `Hub ${payload.hubName} ${payload.action}`,
      detail: `${payload.city} (${payload.pincode}) — Cache invalidated`,
      actorEmail: payload.adminEmail,
    });
  });
});

eventBus.on('error', (err) => {
  console.error('[BackgroundService] Unhandled EventEmitter error:', err.message);
});

const getRecentActivities = (limit = 25) => activityLogs.slice(0, limit);

module.exports = {
  eventBus,
  getRecentActivities,
};
