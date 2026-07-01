import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a complaint title'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Please add a complaint description'],
  },
  category: {
    type: String,
    required: [true, 'Please specify a category'],
    enum: [
      'garbage',
      'water',
      'road',
      'light',
      'traffic',
      'parking',
      'toilet',
      'sewage',
      'pollution',
      'others',
    ],
  },
  priority: {
    type: String,
    enum: ['critical', 'high', 'medium', 'low'],
    default: 'medium',
  },
  status: {
    type: String,
    enum: ['pending', 'assigned', 'in-progress', 'resolved'],
    default: 'pending',
  },
  location: {
    address: {
      type: String,
      required: [true, 'Please add a location address'],
    },
    latitude: {
      type: Number,
      required: [true, 'Please add coordinates latitude'],
    },
    longitude: {
      type: Number,
      required: [true, 'Please add coordinates longitude'],
    },
  },
  imageUrl: {
    type: String,
    default: '',
  },
  citizenId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  officerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  departmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
  },
  resolutionDetails: {
    completionNotes: {
      type: String,
      default: '',
    },
    completionImageUrl: {
      type: String,
      default: '',
    },
    resolvedAt: {
      type: Date,
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Complaint = mongoose.model('Complaint', complaintSchema);
export default Complaint;
