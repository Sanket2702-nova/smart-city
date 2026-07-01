import Complaint from '../models/Complaint.js';
import Department from '../models/Department.js';
import User from '../models/User.js';

// Seed default departments if database is empty
const seedDatabase = async () => {
  try {
    const deptCount = await Department.countDocuments();
    if (deptCount === 0) {
      console.log('Seeding default departments...');
      await Department.create([
        { name: 'garbage', headEmail: 'sanitation.head@smartcity.gov', phone: '+919999988881' },
        { name: 'road', headEmail: 'roads.head@smartcity.gov', phone: '+919999988882' },
        { name: 'traffic', headEmail: 'traffic.head@smartcity.gov', phone: '+919999988883' },
        { name: 'water', headEmail: 'water.head@smartcity.gov', phone: '+919999988884' },
        { name: 'light', headEmail: 'lights.head@smartcity.gov', phone: '+919999988885' }
      ]);
    }

    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('Seeding default accounts (password: password123)...');
      // Create admin
      const admin = await User.create({
        name: 'Anita Sharma',
        email: 'admin@smartcity.gov',
        password: 'password123',
        role: 'admin',
        phone: '+919800000001'
      });

      // Create department officer
      const officer = await User.create({
        name: 'Ramesh Kumar',
        email: 'officer@smartcity.gov',
        password: 'password123',
        role: 'officer',
        phone: '+919800000002'
      });

      // Create citizen
      const citizen = await User.create({
        name: 'Rahul Patel',
        email: 'citizen@gmail.com',
        password: 'password123',
        role: 'citizen',
        phone: '+919800000003'
      });

      // Seed mock complaints
      const depts = await Department.find();
      const garbageDept = depts.find(d => d.name === 'garbage');
      const roadDept = depts.find(d => d.name === 'road');

      await Complaint.create([
        {
          title: 'Overflowing dustbin in market area',
          description: 'The garbage bin near Santacruz market is overflowing and spreading bad odor.',
          category: 'garbage',
          priority: 'medium',
          status: 'pending',
          location: {
            address: 'Santacruz Market, Mumbai',
            latitude: 19.0815,
            longitude: 72.8402
          },
          citizenId: citizen._id,
          imageUrl: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=500'
        },
        {
          title: 'Deep pothole causing accidents',
          description: 'Large potholes on Link Road highway are dangerous for bikers.',
          category: 'road',
          priority: 'high',
          status: 'assigned',
          location: {
            address: 'Link Road, Andheri West, Mumbai',
            latitude: 19.1197,
            longitude: 72.8277
          },
          citizenId: citizen._id,
          departmentId: roadDept._id,
          officerId: officer._id,
          imageUrl: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=500'
        },
        {
          title: 'Broken street light at junction',
          description: 'Streetlight is completely broken for 3 days, causing dark spot risks.',
          category: 'light',
          priority: 'medium',
          status: 'resolved',
          location: {
            address: 'Juhu Tara Road, Juhu, Mumbai',
            latitude: 19.0988,
            longitude: 72.8264
          },
          citizenId: citizen._id,
          resolutionDetails: {
            completionNotes: 'Replaced bulb and rewired power conduit.',
            completionImageUrl: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=500',
            resolvedAt: new Date()
          }
        }
      ]);
      console.log('Seeding finished successfully.');
    }
  } catch (err) {
    console.error(`DB Seeding Error: ${err.message}`);
  }
};

// Execute seeding check on startup
setTimeout(seedDatabase, 3000);

// @desc    Create a new complaint
// @route   POST /api/complaints
// @access  Private (Citizen)
export const createComplaint = async (req, res) => {
  const { title, description, category, location, imageUrl, priority } = req.body;

  try {
    // Find department automatically by matching category
    const dept = await Department.findOne({ name: category });

    const complaint = await Complaint.create({
      title,
      description,
      category,
      priority: priority || 'medium',
      status: 'pending',
      location,
      imageUrl: imageUrl || '',
      citizenId: req.user.id,
      departmentId: dept ? dept._id : null
    });

    res.status(201).json({ success: true, complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get list of complaints based on role
// @route   GET /api/complaints
// @access  Private
export const getComplaints = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'citizen') {
      // Citizens only see their own complaints
      query = { citizenId: req.user.id };
    } else if (req.user.role === 'officer') {
      // Officers only see complaints assigned directly to them
      query = { officerId: req.user.id };
    }

    const complaints = await Complaint.find(query)
      .populate('citizenId', 'name email phone')
      .populate('officerId', 'name email phone')
      .populate('departmentId', 'name headEmail phone')
      .sort({ createdAt: -1 });

    res.json({ success: true, complaints });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get specific complaint detail
// @route   GET /api/complaints/:id
// @access  Private
export const getComplaintById = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('citizenId', 'name email phone')
      .populate('officerId', 'name email phone')
      .populate('departmentId', 'name headEmail phone');

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Citizen check protection
    if (req.user.role === 'citizen' && complaint.citizenId._id.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this complaint' });
    }

    res.json({ success: true, complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update complaint status & resolution details
// @route   PATCH /api/complaints/:id/status
// @access  Private (Officer / Admin)
export const updateComplaintStatus = async (req, res) => {
  const { status, completionNotes, completionImageUrl } = req.body;

  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Role check protection
    if (req.user.role === 'officer' && complaint.officerId && complaint.officerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to resolve this complaint' });
    }

    complaint.status = status || complaint.status;

    if (status === 'resolved') {
      complaint.resolutionDetails = {
        completionNotes: completionNotes || '',
        completionImageUrl: completionImageUrl || '',
        resolvedAt: new Date()
      };
    }

    await complaint.save();
    res.json({ success: true, complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Assign complaint to department/officer
// @route   PATCH /api/complaints/:id/assign
// @access  Private (Admin)
export const assignComplaint = async (req, res) => {
  const { departmentId, officerId, priority } = req.body;

  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    complaint.departmentId = departmentId || complaint.departmentId;
    complaint.officerId = officerId || complaint.officerId;
    complaint.priority = priority || complaint.priority;
    complaint.status = 'assigned';

    await complaint.save();
    res.json({ success: true, complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete complaint record
// @route   DELETE /api/complaints/:id
// @access  Private (Admin)
export const deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    res.json({ success: true, message: 'Complaint deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get dashboard summary metrics
// @route   GET /api/complaints/stats/kpis
// @access  Private
export const getDashboardKPIs = async (req, res) => {
  try {
    const total = await Complaint.countDocuments();
    const pending = await Complaint.countDocuments({ status: 'pending' });
    const assigned = await Complaint.countDocuments({ status: 'assigned' });
    const inProgress = await Complaint.countDocuments({ status: 'in-progress' });
    const resolved = await Complaint.countDocuments({ status: 'resolved' });
    const activeUsers = await User.countDocuments();

    res.json({
      success: true,
      stats: {
        total,
        pending,
        assigned,
        inProgress,
        resolved,
        activeUsers
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
