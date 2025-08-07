-- Seed Data for School Management System

-- All user passwords are 'password123'
-- Hash generated with bcrypt, 12 rounds: $2b$12$5egd2ojAyYvlsOF967LVBewkG.RfMzcU8MvD5iStv2J..WM.HmHDC

-- Insert Academic Year
INSERT INTO academic_years (id, year_name, start_date, end_date, is_current) VALUES
(uuid_generate_v4(), '2024-2025', '2024-04-01', '2025-03-31', true);

-- Insert Departments
INSERT INTO departments (id, name, code, description) VALUES
(uuid_generate_v4(), 'Mathematics', 'MATH', 'Mathematics Department'),
(uuid_generate_v4(), 'Science', 'SCI', 'Science Department'),
(uuid_generate_v4(), 'English', 'ENG', 'English Department'),
(uuid_generate_v4(), 'History', 'HIST', 'History Department'),
(uuid_generate_v4(), 'Physical Education', 'PE', 'Physical Education Department');

-- Insert sample users
INSERT INTO users (id, username, email, password_hash, role, first_name, last_name, phone, status) VALUES
(uuid_generate_v4(), 'admin', 'admin@school.com', '$2b$12$5egd2ojAyYvlsOF967LVBewkG.RfMzcU8MvD5iStv2J..WM.HmHDC', 'admin', 'System', 'Administrator', '+1234567890', 'active'),
(uuid_generate_v4(), 'teacher1', 'teacher@school.com', '$2b$12$5egd2ojAyYvlsOF967LVBewkG.RfMzcU8MvD5iStv2J..WM.HmHDC', 'teacher', 'John', 'Smith', '+1234567891', 'active'),
(uuid_generate_v4(), 'student1', 'student@school.com', '$2b$12$5egd2ojAyYvlsOF967LVBewkG.RfMzcU8MvD5iStv2J..WM.HmHDC', 'student', 'Alice', 'Johnson', '+1234567892', 'active'),
(uuid_generate_v4(), 'parent1', 'parent@school.com', '$2b$12$5egd2ojAyYvlsOF967LVBewkG.RfMzcU8MvD5iStv2J..WM.HmHDC', 'parent', 'Robert', 'Johnson', '+1234567893', 'active');

-- Note: Password for all users is 'password123'
