import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a department name'],
    unique: true,
  },
  headEmail: {
    type: String,
    required: [true, 'Please add department head email'],
  },
  phone: {
    type: String,
    required: [true, 'Please add department contact phone'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Department = mongoose.model('Department', departmentSchema);
export default Department;
