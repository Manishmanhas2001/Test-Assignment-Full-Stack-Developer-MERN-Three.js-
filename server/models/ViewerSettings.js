import mongoose from 'mongoose';

const viewerSettingsSchema = new mongoose.Schema(
  {
    backgroundColor: {
      type: String,
      required: [true, 'Background color is required'],
      default: '#18181b',
      trim: true,
      match: [
        /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/,
        'Background color must be a valid hex color (e.g. #18181b)',
      ],
    },
    wireframe: {
      type: Boolean,
      required: true,
      default: false,
    },
    modelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Model',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const ViewerSettings = mongoose.model('ViewerSettings', viewerSettingsSchema);

export default ViewerSettings;
