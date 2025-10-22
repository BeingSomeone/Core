import mongoose from 'mongoose';

const buttonSchema = new mongoose.Schema({
  id: { type: String },
  text: { type: String, default: 'Create Ticket' },
  emoji: { type: String, default: '🎟️' },
  categoryId: { type: String, default: null },
  staffRoles: [{ type: String }],
  openMessage: { type: String, default: 'Support will be with you shortly. Please be patient.' },
  maxTickets: { type: Number, default: 1 }
}, { _id: false });

const panelSchema = new mongoose.Schema({
  messageId: { type: String },
  channelId: { type: String },
  title: { type: String, default: 'Support Ticket' },
  description: { type: String, default: 'Click a button below to create a ticket' },
  embedColor: { type: String, default: '#5865F2' },
  buttons: { type: [buttonSchema], default: [] }
}, { _id: false });

const ticketEntrySchema = new mongoose.Schema({
  ticketId: { type: Number },
  channelId: { type: String },
  userId: { type: String },
  panelIndex: { type: Number, default: 0 },
  buttonIndex: { type: Number, default: 0 },
  reason: { type: String, default: null },
  status: { type: String, enum: ['open','closed'], default: 'open' },
  createdAt: { type: Date, default: Date.now },
  closedAt: { type: Date, default: null },
  closedBy: { type: String, default: null },
  closeReason: { type: String, default: null }
}, { _id: false });

const ticketSchema = new mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  enabled: { type: Boolean, default: true },
  categoryId: { type: String, default: null },
  supportRoleId: { type: String, default: null },
  nextTicketNumber: { type: Number, default: 1 },
  panels: { type: [panelSchema], default: [] },
  tickets: { type: [ticketEntrySchema], default: [] },
  transcriptChannel: { type: String, default: null },
  updatedAt: { type: Date, default: Date.now }
});

export default mongoose.model('TicketConfig', ticketSchema);
