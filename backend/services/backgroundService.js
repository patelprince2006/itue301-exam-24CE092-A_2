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

const getRecentActivities = (limit = 25) => activityLogs.slice(0, limit);

module.exports = {
  pushActivity,
  getRecentActivities,
};
