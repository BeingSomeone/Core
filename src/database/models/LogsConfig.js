import mongoose from 'mongoose';

const logsSchema = new mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  channelLogs: { type: String, default: null },
  memberLogs: { type: String, default: null },
  messageLogs: { type: String, default: null },
  modLogs: { type: String, default: null },
  roleLogs: { type: String, default: null },
  serverLogs: { type: String, default: null },
  voiceLogs: { type: String, default: null },
  ignoredChannels: [{ type: String }],
  ignoredRoles: [{ type: String }],
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('LogsConfig', logsSchema);
