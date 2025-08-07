import sequelize from '../config/database.js';
import User from './User.js';
import Student from './Student.js';
import Teacher from './Teacher.js';

// Define all associations here
User.hasOne(Student, { foreignKey: 'userId', as: 'studentProfile' });
User.hasOne(Teacher, { foreignKey: 'userId', as: 'teacherProfile' });

const models = {
  User,
  Student,
  Teacher
};

export { sequelize, models };
export default models;