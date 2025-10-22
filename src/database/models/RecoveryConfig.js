import mongoose from 'mongoose';

const recoveryConfigSchema = new mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  enabled: { type: Boolean, default: false },
  autoRecoverChannels: { type: Boolean, default: true },
  autoRecoverRoles: { type: Boolean, default: true },
  recoveryLogs: [{
    type: { type: String, enum: ['channel', 'role', 'ban', 'kick'] },
    targetId: String,
    targetName: String,
    recoveredBy: String,
    timestamp: { type: Date, default: Date.now }
  }],
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('RecoveryConfig', recoveryConfigSchema);
