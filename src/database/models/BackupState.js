import mongoose from 'mongoose';

const backupStateSchema = new mongoose.Schema({
  guildId: { type: String, required: true },
  backupId: { type: String, required: true, unique: true },
  name: { type: String },
  createdBy: { type: String, required: true },
  data: {
    name: String,
    icon: String,
    banner: String,
    description: String,
    verificationLevel: Number,
    explicitContentFilter: Number,
    defaultMessageNotifications: Number,
    afkChannel: String,
    afkTimeout: Number,
    systemChannel: String,
    roles: [{
      id: String,
      name: String,
      color: Number,
      hoist: Boolean,
      position: Number,
      permissions: String,
      mentionable: Boolean
    }],
    channels: [{
      id: String,
      name: String,
      type: Number,
      position: Number,
      topic: String,
      nsfw: Boolean,
      parentId: String,
      permissionOverwrites: [{
        id: String,
        type: Number,
        allow: String,
        deny: String
      }]
    }],
    emojis: [{
      name: String,
      url: String
    }]
  },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('BackupState', backupStateSchema);
