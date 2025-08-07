import os
import json
import numpy as np
import pandas as pd
from flask import Flask, request, jsonify
from flask_cors import CORS
import psycopg2
from datetime import datetime, timedelta
import logging
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
import joblib
import warnings
warnings.filterwarnings('ignore')

app = Flask(__name__)
CORS(app)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Database configuration
DB_CONFIG = {
    'host': os.environ.get('DB_HOST', 'localhost'),
    'database': os.environ.get('DB_NAME', 'school_management'),
    'user': os.environ.get('DB_USER', 'postgres'),
    'password': os.environ.get('DB_PASSWORD', 'password'),
    'port': os.environ.get('DB_PORT', '5432')
}

class SchoolAI:
    def __init__(self):
        self.models = {}
        self.scalers = {}
        self.load_models()
    
    def get_db_connection(self):
        try:
            conn = psycopg2.connect(**DB_CONFIG)
            return conn
        except Exception as e:
            logger.error(f"Database connection error: {e}")
            return None
    
    def load_models(self):
        """Load pre-trained models or initialize new ones"""
        model_paths = {
            'attendance_predictor': 'models/attendance_model.pkl',
            'performance_predictor': 'models/performance_model.pkl',
            'fee_defaulter_predictor': 'models/fee_defaulter_model.pkl'
        }
        
        for model_name, path in model_paths.items():
            try:
                if os.path.exists(path):
                    self.models[model_name] = joblib.load(path)
                    logger.info(f"Loaded model: {model_name}")
                else:
                    self.models[model_name] = RandomForestClassifier(n_estimators=100, random_state=42)
                    logger.info(f"Initialized new model: {model_name}")
            except Exception as e:
                logger.error(f"Error loading model {model_name}: {e}")
                self.models[model_name] = RandomForestClassifier(n_estimators=100, random_state=42)
    
    def predict_attendance_risk(self, student_id):
        """Predict if a student is at risk of poor attendance"""
        try:
            conn = self.get_db_connection()
            if not conn:
                return None
            
            # Get student attendance data
            query = """
            SELECT 
                s.id,
                COUNT(CASE WHEN a.status = 'present' THEN 1 END) as present_days,
                COUNT(CASE WHEN a.status = 'absent' THEN 1 END) as absent_days,
                COUNT(CASE WHEN a.status = 'late' THEN 1 END) as late_days,
                COUNT(*) as total_days
            FROM students s
            LEFT JOIN attendance a ON s.id = a.student_id
            WHERE s.id = %s AND a.date >= %s
            GROUP BY s.id
            """
            
            start_date = datetime.now() - timedelta(days=30)
            
            with conn.cursor() as cur:
                cur.execute(query, (student_id, start_date))
                result = cur.fetchone()
            
            if result:
                present_days, absent_days, late_days, total_days = result[1:5]
                
                if total_days > 0:
                    attendance_rate = present_days / total_days
                    late_rate = late_days / total_days
                    
                    # Simple risk assessment
                    risk_score = 0
                    if attendance_rate < 0.75:
                        risk_score += 0.4
                    if late_rate > 0.2:
                        risk_score += 0.3
                    if absent_days > 5:
                        risk_score += 0.3
                    
                    return {
                        'risk_level': 'high' if risk_score > 0.6 else 'medium' if risk_score > 0.3 else 'low',
                        'risk_score': risk_score,
                        'attendance_rate': attendance_rate,
                        'recommendations': self._get_attendance_recommendations(risk_score)
                    }
            
            return {'risk_level': 'low', 'risk_score': 0, 'attendance_rate': 1.0, 'recommendations': []}
        
        except Exception as e:
            logger.error(f"Error predicting attendance risk: {e}")
            return None
        finally:
            if conn:
                conn.close()
    
    def predict_academic_performance(self, student_id):
        """Predict student's academic performance and suggest improvements"""
        try:
            conn = self.get_db_connection()
            if not conn:
                return None
            
            # Get student performance data
            query = """
            SELECT 
                AVG(g.percentage) as avg_grade,
                COUNT(*) as total_assignments,
                AVG(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as attendance_rate,
                s.grade_level
            FROM students s
            LEFT JOIN grades g ON s.id = g.student_id
            LEFT JOIN attendance a ON s.id = a.student_id
            WHERE s.id = %s
            GROUP BY s.id, s.grade_level
            """
            
            with conn.cursor() as cur:
                cur.execute(query, (student_id,))
                result = cur.fetchone()
            
            if result:
                avg_grade, total_assignments, attendance_rate, grade_level = result
                
                # Performance prediction logic
                predicted_grade = self._calculate_predicted_grade(avg_grade, attendance_rate, total_assignments)
                
                return {
                    'current_average': avg_grade or 0,
                    'predicted_final_grade': predicted_grade,
                    'performance_trend': self._get_performance_trend(avg_grade),
                    'recommendations': self._get_performance_recommendations(avg_grade, attendance_rate),
                    'strengths': self._identify_strengths(student_id),
                    'weaknesses': self._identify_weaknesses(student_id)
                }
            
            return None
        
        except Exception as e:
            logger.error(f"Error predicting academic performance: {e}")
            return None
        finally:
            if conn:
                conn.close()
    
    def generate_timetable(self, class_id, constraints=None):
        """AI-powered timetable generation"""
        try:
            conn = self.get_db_connection()
            if not conn:
                return None
            
            # Get class subjects and teachers
            query = """
            SELECT 
                c.id as course_id,
                c.course_name,
                c.teacher_id,
                u.first_name || ' ' || u.last_name as teacher_name
            FROM courses c
            JOIN teachers t ON c.teacher_id = t.id
            JOIN users u ON t.user_id = u.id
            WHERE c.status = 'active'
            """
            
            with conn.cursor() as cur:
                cur.execute(query)
                courses = cur.fetchall()
            
            # Generate optimal timetable using constraint satisfaction
            timetable = self._generate_optimal_timetable(courses, constraints)
            
            return timetable
        
        except Exception as e:
            logger.error(f"Error generating timetable: {e}")
            return None
        finally:
            if conn:
                conn.close()
    
    def _calculate_predicted_grade(self, current_avg, attendance_rate, total_assignments):
        """Calculate predicted final grade based on current performance"""
        if current_avg is None:
            return 0
        
        # Weight factors
        grade_weight = 0.7
        attendance_weight = 0.2
        consistency_weight = 0.1
        
        # Calculate consistency factor
        consistency_factor = min(total_assignments / 10, 1.0) if total_assignments else 0
        
        predicted = (current_avg * grade_weight + 
                    (attendance_rate * 100 * attendance_weight) +
                    (consistency_factor * 100 * consistency_weight))
        
        return min(predicted, 100)
    
    def _get_performance_trend(self, avg_grade):
        """Determine performance trend"""
        if avg_grade is None:
            return 'insufficient_data'
        elif avg_grade >= 90:
            return 'excellent'
        elif avg_grade >= 80:
            return 'good'
        elif avg_grade >= 70:
            return 'satisfactory'
        elif avg_grade >= 60:
            return 'needs_improvement'
        else:
            return 'critical'
    
    def _get_attendance_recommendations(self, risk_score):
        """Get recommendations for attendance improvement"""
        if risk_score > 0.6:
            return [
                "Schedule a meeting with parents to discuss attendance issues",
                "Implement attendance monitoring system",
                "Provide counseling support to understand underlying issues",
                "Create incentive programs for regular attendance"
            ]
        elif risk_score > 0.3:
            return [
                "Send regular attendance reminders",
                "Monitor attendance patterns closely",
                "Provide additional support during difficult periods"
            ]
        else:
            return ["Maintain current attendance levels", "Continue positive reinforcement"]
    
    def _get_performance_recommendations(self, avg_grade, attendance_rate):
        """Get recommendations for performance improvement"""
        recommendations = []
        
        if avg_grade is None or avg_grade < 70:
            recommendations.extend([
                "Provide additional tutoring support",
                "Implement personalized learning plans",
                "Regular assessment and feedback sessions"
            ])
        
        if attendance_rate < 0.8:
            recommendations.extend([
                "Address attendance issues as they impact performance",
                "Provide make-up sessions for missed classes"
            ])
        
        return recommendations
    
    def _identify_strengths(self, student_id):
        """Identify student's academic strengths"""
        # This would analyze subject-wise performance
        return ["Mathematics", "Science"]  # Placeholder
    
    def _identify_weaknesses(self, student_id):
        """Identify student's academic weaknesses"""
        # This would analyze subject-wise performance
        return ["English", "History"]  # Placeholder
    
    def _generate_optimal_timetable(self, courses, constraints):
        """Generate optimal timetable using AI algorithms"""
        # This is a simplified version - in production, you'd use more sophisticated algorithms
        days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
        time_slots = ['9:00-10:00', '10:00-11:00', '11:30-12:30', '12:30-1:30', '2:30-3:30']
        
        timetable = {}
        course_index = 0
        
        for day in days:
            timetable[day] = {}
            for slot in time_slots:
                if course_index < len(courses):
                    course = courses[course_index]
                    timetable[day][slot] = {
                        'course_id': course[0],
                        'course_name': course[1],
                        'teacher_name': course[3]
                    }
                    course_index += 1
                else:
                    timetable[day][slot] = None
        
        return timetable

# Initialize AI service
ai_service = SchoolAI()

# API Routes
@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'timestamp': datetime.now().isoformat()})

@app.route('/api/ai/attendance-risk/<student_id>', methods=['GET'])
def get_attendance_risk(student_id):
    result = ai_service.predict_attendance_risk(student_id)
    if result:
        return jsonify(result)
    return jsonify({'error': 'Unable to predict attendance risk'}), 500

@app.route('/api/ai/performance-prediction/<student_id>', methods=['GET'])
def get_performance_prediction(student_id):
    result = ai_service.predict_academic_performance(student_id)
    if result:
        return jsonify(result)
    return jsonify({'error': 'Unable to predict academic performance'}), 500

@app.route('/api/ai/generate-timetable', methods=['POST'])
def generate_timetable():
    data = request.json
    class_id = data.get('class_id')
    constraints = data.get('constraints', {})
    
    result = ai_service.generate_timetable(class_id, constraints)
    if result:
        return jsonify(result)
    return jsonify({'error': 'Unable to generate timetable'}), 500

@app.route('/api/ai/chat', methods=['POST'])
def ai_chat():
    data = request.json
    message = data.get('message', '')
    context = data.get('context', {})
    
    # Simple chatbot responses - in production, you'd use a more sophisticated NLP model
    responses = {
        'attendance': "I can help you track and improve student attendance. Would you like me to analyze attendance patterns?",
        'grades': "I can analyze academic performance and provide insights. What specific information do you need?",
        'timetable': "I can generate optimized timetables for your classes. Do you have any specific constraints?",
        'help': "I'm your AI assistant for school management. I can help with attendance tracking, performance analysis, timetable generation, and more!"
    }
    
    # Simple keyword matching
    response = responses.get('help', "I'm here to help with your school management needs. Can you be more specific about what you need?")
    
    for keyword, resp in responses.items():
        if keyword in message.lower():
            response = resp
            break
    
    return jsonify({'response': response, 'timestamp': datetime.now().isoformat()})

if __name__ == '__main__':
    # Create models directory if it doesn't exist
    os.makedirs('models', exist_ok=True)
    
    app.run(host='0.0.0.0', port=5000, debug=True)