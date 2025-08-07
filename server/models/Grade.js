import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';
import Student from './Student.js';
import Course from './Course.js';
import Teacher from './Teacher.js';

const Grade = sequelize.define('Grade', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  studentId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: Student,
      key: 'id'
    }
  },
  courseId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: Course,
      key: 'id'
    }
  },
  assignmentName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  assignmentType: {
    type: DataTypes.ENUM('homework', 'quiz', 'exam', 'project', 'participation'),
    allowNull: false
  },
  pointsEarned: {
    type: DataTypes.DECIMAL(5, 2)
  },
  pointsPossible: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false
  },
  percentage: {
    type: DataTypes.DECIMAL(5, 2)
  },
  letterGrade: {
    type: DataTypes.STRING(2)
  },
  dateGraded: {
    type: DataTypes.DATE
  },
  teacherId: {
    type: DataTypes.UUID,
    references: {
      model: Teacher,
      key: 'id'
    }
  },
  notes: {
    type: DataTypes.TEXT
  },
  isPublished: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  weight: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 1.0
  }
}, {
  tableName: 'grades',
  timestamps: true
});

// Associations
Grade.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });
Grade.belongsTo(Course, { foreignKey: 'courseId', as: 'course' });
Grade.belongsTo(Teacher, { foreignKey: 'teacherId', as: 'teacher' });

export default Grade;