import pool from '../config/database.js';

class Teacher {
  static async findAll(filters = {}) {
    let query = `
      SELECT t.*, u.first_name, u.last_name, u.email, u.phone, u.avatar,
             d.name as department_name
      FROM teachers t
      JOIN users u ON t.user_id = u.id
      LEFT JOIN departments d ON t.department_id = d.id
      WHERE u.status = 'active'
    `;
    
    const values = [];
    let paramCount = 0;

    if (filters.department) {
      paramCount++;
      query += ` AND d.name = $${paramCount}`;
      values.push(filters.department);
    }

    if (filters.designation) {
      paramCount++;
      query += ` AND t.designation = $${paramCount}`;
      values.push(filters.designation);
    }

    if (filters.status) {
      paramCount++;
      query += ` AND t.status = $${paramCount}`;
      values.push(filters.status);
    }

    if (filters.search) {
      paramCount++;
      query += ` AND (u.first_name ILIKE $${paramCount} OR u.last_name ILIKE $${paramCount} OR t.employee_id ILIKE $${paramCount})`;
      values.push(`%${filters.search}%`);
    }

    query += ' ORDER BY t.created_at DESC';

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
      SELECT t.*, u.first_name, u.last_name, u.email, u.phone, u.avatar, u.date_of_birth, u.gender, u.address,
             d.name as department_name
      FROM teachers t
      JOIN users u ON t.user_id = u.id
      LEFT JOIN departments d ON t.department_id = d.id
      WHERE t.id = $1
    `;
    
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async create(teacherData) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // Create user first
      const userQuery = `
        INSERT INTO users (username, email, password_hash, role, first_name, last_name, phone, date_of_birth, gender, address)
        VALUES ($1, $2, $3, 'teacher', $4, $5, $6, $7, $8, $9)
        RETURNING id
      `;
      
      const userResult = await client.query(userQuery, [
        teacherData.email,
        teacherData.email,
        teacherData.passwordHash || '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/VcSAg/9qm', // default password
        teacherData.firstName,
        teacherData.lastName,
        teacherData.phone,
        teacherData.dateOfBirth,
        teacherData.gender,
        teacherData.address
      ]);

      const userId = userResult.rows[0].id;

      // Generate employee ID
      const countResult = await client.query('SELECT COUNT(*) FROM teachers');
      const teacherCount = parseInt(countResult.rows[0].count);
      const employeeId = `EMP${String(teacherCount + 1).padStart(6, '0')}`;

      // Create teacher record
      const teacherQuery = `
        INSERT INTO teachers (
          user_id, employee_id, department_id, designation, subjects,
          qualifications, experience_years, hire_date, salary,
          bank_account, pf_number, esi_number, specialization, status
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        RETURNING *
      `;

      const teacherResult = await client.query(teacherQuery, [
        userId,
        employeeId,
        teacherData.departmentId,
        teacherData.designation,
        teacherData.subjects,
        teacherData.qualifications,
        teacherData.experienceYears,
        teacherData.hireDate || new Date(),
        teacherData.salary,
        teacherData.bankAccount,
        teacherData.pfNumber,
        teacherData.esiNumber,
        teacherData.specialization,
        'active'
      ]);

      await client.query('COMMIT');
      return teacherResult.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async update(id, teacherData) {
    const fields = [];
    const values = [];
    let paramCount = 0;

    Object.keys(teacherData).forEach(key => {
      if (teacherData[key] !== undefined && key !== 'id') {
        paramCount++;
        fields.push(`${key} = $${paramCount}`);
        values.push(teacherData[key]);
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    paramCount++;
    values.push(id);

    const query = `
      UPDATE teachers 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async delete(id) {
    const result = await pool.query('UPDATE teachers SET status = $1 WHERE id = $2 RETURNING *', ['inactive', id]);
    return result.rows[0];
  }

  static async count(filters = {}) {
    let query = `
      SELECT COUNT(*) 
      FROM teachers t
      JOIN users u ON t.user_id = u.id
      LEFT JOIN departments d ON t.department_id = d.id
      WHERE u.status = 'active'
    `;
    
    const values = [];
    let paramCount = 0;

    if (filters.department) {
      paramCount++;
      query += ` AND d.name = $${paramCount}`;
      values.push(filters.department);
    }

    if (filters.status) {
      paramCount++;
      query += ` AND t.status = $${paramCount}`;
      values.push(filters.status);
    }

    const result = await pool.query(query, values);
    return parseInt(result.rows[0].count);
  }
}

export default Teacher;