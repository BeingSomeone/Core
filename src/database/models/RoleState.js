import mongoose from 'mongoose';

const roleStateSchema = new mongoose.Schema({
  guildId: { type: String, required: true },
  roleId: { type: String, required: true },
  name: { type: String, required: true },
  color: { type: Number, default: 0 },
  hoist: { type: Boolean, default: false },
  position: { type: Number, default: 0 },
  permissions: { type: String, required: true },
  mentionable: { type: Boolean, default: false },
  icon: { type: String },
  unicodeEmoji: { type: String },
  deletedBy: { type: String },
  deletedAt: { type: Date, default: Date.now },
  recovered: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('RoleState', roleStateSchema);
