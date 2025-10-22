import mongoose from 'mongoose';

const voiceMasterSchema = new mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  enabled: { type: Boolean, default: false },
  joinChannelId: { type: String, default: null },
  activeChannels: [{
    channelId: { type: String },
    ownerId: { type: String },
    createdAt: { type: Date, default: Date.now },
    bannedUsers: [String]
  }],
  defaultSettings: {
    userLimit: { type: Number, default: 0 },
    bitrate: { type: Number, default: 64 },
    channelName: { type: String, default: '{username}\'s VC' }
  },
  updatedAt: { type: Date, default: Date.now }
});

export default mongoose.model('VoiceMasterConfig', voiceMasterSchema);
