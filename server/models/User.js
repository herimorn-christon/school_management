import pool from '../config/database.js';
import bcrypt from 'bcrypt';

class User {
  static async findAll(filters = {}) {
    let query = 'SELECT * FROM users WHERE 1=1';
    const values = [];
    let paramCount = 0;

    if (filters.role) {
      paramCount++;
      query += ` AND role = $${paramCount}`;
      values.push(filters.role);
    }

    if (filters.status) {
      paramCount++;
      query += ` AND status = $${paramCount}`;
      values.push(filters.status);
    }

    if (filters.search) {
      paramCount++;
      query += ` AND (first_name ILIKE $${paramCount} OR last_name ILIKE $${paramCount} OR email ILIKE $${paramCount})`;
      values.push(`%${filters.search}%`);
    }

    query += ' ORDER BY created_at DESC';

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
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    return result.rows[0];
  }

  static async findByEmail(email) {
    const trimmedEmail = email.trim();
    console.log('[User.findByEmail] Looking up user by email:', trimmedEmail);
    const result = await pool.query('SELECT * FROM users WHERE email ILIKE $1', [trimmedEmail]);
    console.log('[User.findByEmail] Query result:', result.rows[0]);
    return result.rows[0];
  }

  static async findByUsername(username) {
    const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    return result.rows[0];
  }

  static async create(userData) {
    const {
      username,
      email,
      password,
      role,
      firstName,
      lastName,
      phone,
      address,
      dateOfBirth,
      gender,
      emergencyContact,
      emergencyPhone,
      bloodGroup
    } = userData;

    const hashedPassword = await bcrypt.hash(password, 12);

    const query = `
      INSERT INTO users (
        username, email, password_hash, role, first_name, last_name,
        phone, address, date_of_birth, gender, emergency_contact,
        emergency_phone, blood_group
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING *
    `;

    const values = [
      username,
      email,
      hashedPassword,
      role,
      firstName,
      lastName,
      phone,
      address,
      dateOfBirth,
      gender,
      emergencyContact,
      emergencyPhone,
      bloodGroup
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async update(id, userData) {
    const fields = [];
    const values = [];
    let paramCount = 0;

    Object.keys(userData).forEach(key => {
      if (userData[key] !== undefined && key !== 'id') {
        paramCount++;
        fields.push(`${key} = $${paramCount}`);
        values.push(userData[key]);
      }
    });

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    paramCount++;
    values.push(id);

    const query = `
      UPDATE users 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramCount}
      RETURNING *
    `;

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async delete(id) {
    const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING *', [id]);
    return result.rows[0];
  }

  static async updateLastLogin(id) {
    const query = 'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

 static async verifyPassword(plainPassword, hashedPassword) {
  if (!plainPassword || !hashedPassword) {
    console.warn('[User.verifyPassword] Empty password input');
    return false;
  }

  // Stronger sanitization: remove invisible characters
  const cleanedPassword = plainPassword.normalize().replace(/\p{C}+/gu, '').trim();

  console.log('[User.verifyPassword] Cleaned password:', cleanedPassword);
  console.log('[User.verifyPassword] Hashed password:', hashedPassword);

  try {
    const match = await bcrypt.compare(cleanedPassword, hashedPassword);
    console.log('[User.verifyPassword] Password match:', match);
    return match;
  } catch (error) {
    console.error('[User.verifyPassword] Error comparing passwords:', error);
    return false;
  }
}


  static async changePassword(id, newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    const query = 'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *';
    const result = await pool.query(query, [hashedPassword, id]);
    return result.rows[0];
  }

  static async count(filters = {}) {
    let query = 'SELECT COUNT(*) FROM users WHERE 1=1';
    const values = [];
    let paramCount = 0;

    if (filters.role) {
      paramCount++;
      query += ` AND role = $${paramCount}`;
      values.push(filters.role);
    }

    if (filters.status) {
      paramCount++;
      query += ` AND status = $${paramCount}`;
      values.push(filters.status);
    }

    const result = await pool.query(query, values);
    return parseInt(result.rows[0].count);
  }
}

export default User;

// Run this in a Node.js REPL or script
// const bcrypt = require('bcrypt');
// bcrypt.hash('password123', 12).then(console.log);