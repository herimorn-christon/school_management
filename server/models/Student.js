import pool from '../config/database.js';

class Student {
  static async findAll(filters = {}) {
    let query = `
      SELECT s.*, u.first_name, u.last_name, u.email, u.phone, u.avatar,
             c.class_name, c.grade_level, c.section,
             p.first_name as parent_first_name, p.last_name as parent_last_name
      FROM students s
      JOIN users u ON s.user_id = u.id
      LEFT JOIN classes c ON s.class_id = c.id
      LEFT JOIN parents par ON s.parent_id = par.id
      LEFT JOIN users p ON par.user_id = p.id
      WHERE u.status = 'active'
    `;
    
    const values = [];
    let paramCount = 0;

    if (filters.gradeLevel) {
      paramCount++;
      query += ` AND c.grade_level = $${paramCount}`;
      values.push(filters.gradeLevel);
    }

    if (filters.section) {
      paramCount++;
      query += ` AND c.section = $${paramCount}`;
      values.push(filters.section);
    }

    if (filters.status) {
      paramCount++;
      query += ` AND s.status = $${paramCount}`;
      values.push(filters.status);
    }

    if (filters.search) {
      paramCount++;
      query += ` AND (u.first_name ILIKE $${paramCount} OR u.last_name ILIKE $${paramCount} OR s.student_id ILIKE $${paramCount})`;
      values.push(`%${filters.search}%`);
    }

    query += ' ORDER BY s.created_at DESC';

    if (filters.limit) {
      paramCount++;
      query += ` LIMIT $${paramCount}`;
      values.push(filters.limit);
    }

    if (filters.offset) {
      paramCount++;
      query += ` OFFSET $${paramCount}`;
      values.push(filters.offset);
    }

    const result = await pool.query(query, values);
    return result.rows;
  }

  static async findById(id) {
    const query = `
      SELECT s.*, u.first_name, u.last_name, u.email, u.phone, u.avatar, u.date_of_birth, u.gender, u.address,
             c.class_name, c.grade_level, c.section,
             p.first_name as parent_first_name, p.last_name as parent_last_name, p.email as parent_email, p.phone as parent_phone
      FROM students s
      JOIN users u ON s.user_id = u.id
      LEFT JOIN classes c ON s.class_id = c.id
      LEFT JOIN parents par ON s.parent_id = par.id
      LEFT JOIN users p ON par.user_id = p.id
      WHERE s.id = $1
    `;
    
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async create(studentData) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // Create user first
      const userQuery = `
        INSERT INTO users (username, email, password_hash, role, first_name, last_name, phone, date_of_birth, gender, address)
        VALUES ($1, $2, $3, 'student', $4, $5, $6, $7, $8, $9)
        RETURNING id
      `;
      
      const userResult = await client.query(userQuery, [
        studentData.email,
        studentData.email,
        studentData.passwordHash || '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/VcSAg/9qm', // default password
        studentData.firstName,
        studentData.lastName,
        studentData.phone,
        studentData.dateOfBirth,
        studentData.gender,
        studentData.address
      ]);

      const userId = userResult.rows[0].id;

      // Generate student ID
      const countResult = await client.query('SELECT COUNT(*) FROM students');
      const studentCount = parseInt(countResult.rows[0].count);
      const studentId = `STU${String(studentCount + 1).padStart(6, '0')}`;
      const admissionNumber = `ADM${new Date().getFullYear()}${String(studentCount + 1).padStart(4, '0')}`;

      // Create student record
      const studentQuery = `
        INSERT INTO students (
          user_id, student_id, admission_number, admission_date, class_id,
          roll_number, parent_id, guardian_name, guardian_phone, guardian_email,
          medical_info, allergies, special_needs, transport_required, hostel_required,
          previous_school, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
        RETURNING *
      `;

      const studentResult = await client.query(studentQuery, [
        userId,
        studentId,
        admissionNumber,
        studentData.admissionDate || new Date(),
        studentData.classId,
        studentData.rollNumber,
        studentData.parentId,
        studentData.guardianName,
        studentData.guardianPhone,
        studentData.guardianEmail,
        studentData.medicalInfo,
        studentData.allergies,
        studentData.specialNeeds,
        studentData.transportRequired || false,
        studentData.hostelRequired || false,
        studentData.previousSchool,
        'active'
      ]);

      await client.query('COMMIT');
      return studentResult.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async update(id, studentData) {
    const fields = [];
    const values = [];
    let paramCount = 0;

    Object.keys(studentData).forEach(key => {
      if (studentData[key] !== undefined && key !== 'id') {
        paramCount++;
        fields.push(`${key} = $${paramCount}`);
        values.push(studentData[key]);
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    paramCount++;
    values.push(id);

    const query = `
      UPDATE students 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async delete(id) {
    const result = await pool.query('UPDATE students SET status = $1 WHERE id = $2 RETURNING *', ['inactive', id]);
    return result.rows[0];
  }

  static async count(filters = {}) {
    let query = `
      SELECT COUNT(*) 
      FROM students s
      JOIN users u ON s.user_id = u.id
      LEFT JOIN classes c ON s.class_id = c.id
      WHERE u.status = 'active'
    `;
    
    const values = [];
    let paramCount = 0;

    if (filters.gradeLevel) {
      paramCount++;
      query += ` AND c.grade_level = $${paramCount}`;
      values.push(filters.gradeLevel);
    }

    if (filters.status) {
      paramCount++;
      query += ` AND s.status = $${paramCount}`;
      values.push(filters.status);
    }

    const result = await pool.query(query, values);
    return parseInt(result.rows[0].count);
  }

  static async promote(studentIds, newGradeLevel, newSection) {
    const query = `
      UPDATE students 
      SET class_id = (
        SELECT id FROM classes 
        WHERE grade_level = $1 AND section = $2 
        LIMIT 1
      )
      WHERE id = ANY($3)
      RETURNING *
    `;
    
    const result = await pool.query(query, [newGradeLevel, newSection, studentIds]);
    return result.rows;
  }
}

export default Student;