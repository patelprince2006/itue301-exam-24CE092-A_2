const parcelEvents = require('../events/parcelEvents');
const { pushActivity } = require('../services/backgroundService');

parcelEvents.on('parcel-booked', ({ trackingId, destinationCity, customerEmail }) => {
  setImmediate(async () => {
    try {
      const startTs = new Date().toISOString();
      console.log(`[NOTIFY] start - ${startTs} - ${trackingId}`);

      // Simulated asynchronous SMS notification delay (2 seconds)
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const doneTs = new Date().toISOString();
      console.log(`[NOTIFY] done - ${doneTs} - ${trackingId}`);

      pushActivity({
        type: 'parcel_booked',
        title: `SMS notification sent for ${trackingId}`,
        detail: `Dispatched booking confirmation to ${customerEmail || 'customer'} (${destinationCity})`,
        actorEmail: customerEmail,
      });
    } catch (err) {
      console.error(`[NOTIFY] error - ${new Date().toISOString()} - ${trackingId}:`, err.message);
    }
  });
});

parcelEvents.on('error', (err) => {
  console.error('[NOTIFY] EventEmitter error:', err.message);
});
