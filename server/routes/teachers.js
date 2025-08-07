import express from 'express';
import Teacher from '../models/Teacher.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Get all teachers
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10, department, designation, status = 'active', search } = req.query;
    const offset = (page - 1) * limit;

    const filters = {
      department,
      designation,
      status,
      search,
      limit: parseInt(limit),
      offset: parseInt(offset)
    };

    const teachers = await Teacher.findAll(filters);
    const totalCount = await Teacher.count(filters);

    res.json({
      teachers,
      totalCount,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalCount / limit)
    });
  } catch (error) {
    console.error('Error fetching teachers:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get teacher by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id);

    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    res.json(teacher);
  } catch (error) {
    console.error('Error fetching teacher:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new teacher
router.post('/', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const teacher = await Teacher.create(req.body);
    res.status(201).json(teacher);
  } catch (error) {
    console.error('Error creating teacher:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update teacher
router.put('/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const teacher = await Teacher.update(req.params.id, req.body);
    
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    res.json(teacher);
  } catch (error) {
    console.error('Error updating teacher:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete teacher
router.delete('/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const teacher = await Teacher.delete(req.params.id);
    
    if (!teacher) {
      return res.status(404).json({ message: 'Teacher not found' });
    }

    res.json({ message: 'Teacher deleted successfully' });
  } catch (error) {
    console.error('Error deleting teacher:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;