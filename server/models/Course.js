import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Teacher from './Teacher.js';

const Course = sequelize.define('Course', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  courseCode: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  courseName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  credits: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  gradeLevel: {
    type: DataTypes.STRING,
    allowNull: false
  },
  department: {
    type: DataTypes.STRING
  },
  teacherId: {
    type: DataTypes.UUID,
    references: {
      model: Teacher,
      key: 'id'
    }
  },
  schedule: {
    type: DataTypes.JSON
  },
  maxStudents: {
    type: DataTypes.INTEGER,
    defaultValue: 30
  },
  syllabus: {
    type: DataTypes.TEXT
  },
  prerequisites: {
    type: DataTypes.JSON
  },
  learningObjectives: {
    type: DataTypes.JSON
  },
  assessmentMethods: {
    type: DataTypes.JSON
  },
  resources: {
    type: DataTypes.JSON
  },
  startDate: {
    type: DataTypes.DATE
  },
  endDate: {
    type: DataTypes.DATE
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive', 'completed'),
    defaultValue: 'active'
  }
}, {
  tableName: 'courses',
  timestamps: true
});

// Associations
Course.belongsTo(Teacher, { foreignKey: 'teacherId', as: 'teacher' });

export default Course;