import mongoose from 'mongoose';

const permissionOverwriteSchema = new mongoose.Schema({
  id: String,
  type: Number,
  allow: String,
  deny: String
}, { _id: false });

const channelStateSchema = new mongoose.Schema({
  guildId: { type: String, required: true },
  channelId: { type: String, required: true },
  name: { type: String, required: true },
  type: { type: Number, required: true },
  position: { type: Number, default: 0 },
  topic: { type: String },
  nsfw: { type: Boolean, default: false },
  bitrate: { type: Number },
  userLimit: { type: Number },
  rateLimitPerUser: { type: Number },
  parentId: { type: String },
  permissionOverwrites: [permissionOverwriteSchema],
  deletedBy: { type: String },
  deletedAt: { type: Date, default: Date.now },
  recovered: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('ChannelState', channelStateSchema);
