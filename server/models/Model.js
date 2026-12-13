import mongoose from 'mongoose';

const modelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Model name is required'],
      trim: true,
      maxlength: [120, 'Model name cannot exceed 120 characters'],
    },
    originalFileName: {
      type: String,
      required: [true, 'Original file name is required'],
      trim: true,
    },
    storedFileName: {
      type: String,
      required: [true, 'Stored file name is required'],
      trim: true,
    },
    fileUrl: {
      type: String,
      required: [true, 'File URL is required'],
      trim: true,
    },
    fileType: {
      type: String,
      enum: {
        values: ['glb', 'gltf'],
        message: 'File type must be either glb or gltf',
      },
      required: [true, 'File type is required'],
      lowercase: true,
    },
    fileSize: {
      type: Number,
      required: [true, 'File size is required'],
      min: [1, 'File size must be greater than 0'],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

const Model = mongoose.model('Model', modelSchema);

export default Model;
