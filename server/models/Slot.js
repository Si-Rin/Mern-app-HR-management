import mongoose from 'mongoose';

export const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
export const TIMES = ['8:00-10:00', '10:00-12:00', '14:00-16:00', '16:00-18:00'];

const slotSchema = new mongoose.Schema({
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
    day: { type: String, enum: DAYS, required: true },
    time: { type: String, enum: TIMES, required: true },
    subject: { type: String, required: true },
    room: { type: String, required: true },
    group: { type: String, required: true },
});
slotSchema.index({ teacherId: 1, day: 1, time: 1 }, { unique: true });

export default mongoose.model('Slot', slotSchema);
