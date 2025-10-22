import mongoose from 'mongoose';

const whitelistStateSchema = new mongoose.Schema({
  guildId: { type: String, required: true },
  whitelistedUsers: [{ type: String }],
  whitelistedRoles: [{ type: String }],
  whitelistedChannels: [{ type: String }],
  updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('WhitelistState', whitelistStateSchema);
