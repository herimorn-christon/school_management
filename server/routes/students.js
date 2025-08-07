import express from 'express';
import Student from '../models/Student.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Get all students
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10, gradeLevel, section, status = 'active', search } = req.query;
    const offset = (page - 1) * limit;

    const filters = {
      gradeLevel,
      section,
      status,
      search,
      limit: parseInt(limit),
      offset: parseInt(offset)
    };

    const students = await Student.findAll(filters);
    const totalCount = await Student.count(filters);

    res.json({
      students,
      totalCount,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalCount / limit)
    });
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get student by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(student);
  } catch (error) {
    console.error('Error fetching student:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new student
router.post('/', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (error) {
    console.error('Error creating student:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update student
router.put('/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const student = await Student.update(req.params.id, req.body);
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(student);
  } catch (error) {
    console.error('Error updating student:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete student
router.delete('/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const student = await Student.delete(req.params.id);
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Error deleting student:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Promote students
router.post('/promote', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { studentIds, newGradeLevel, newSection } = req.body;

    const promotedStudents = await Student.promote(studentIds, newGradeLevel, newSection);

    res.json({ 
      message: 'Students promoted successfully',
      promotedStudents
    });
  } catch (error) {
    console.error('Error promoting students:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;