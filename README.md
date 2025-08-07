# AI-Powered School Management System

A comprehensive, production-ready school management system powered by artificial intelligence, built with modern microservice architecture.

## 🚀 Features

### 🧍 User & Role Management
- Multi-role authentication (Admin, Teacher, Student, Parent, etc.)
- Two-factor authentication (2FA)
- Role-based permissions
- User profiles and management

### 🎓 Student Management
- Student enrollment and profiles
- Academic progress tracking
- Attendance monitoring
- Medical records and special needs

### 👨‍🏫 Teacher & Staff Management
- Staff profiles and qualifications
- Subject assignments
- Performance evaluation
- Payroll management

### 🧾 Fee & Finance Management
- Fee structure setup
- Payment processing
- Invoice generation
- Financial reporting

### 📚 Academic Management
- Course and curriculum management
- Lesson planning
- AI-powered timetable generation
- Academic year management

### 📊 Exams & Grading
- Exam scheduling
- Grade management
- Report card generation
- Performance analytics

### 🧠 AI Features
- Performance prediction
- Attendance risk analysis
- Intelligent timetable optimization
- AI chat assistant
- Behavioral pattern recognition

### 💬 Communication
- Real-time notifications
- Parent-teacher communication
- Announcement system
- SMS and email integration

## 🏗️ Architecture

### Microservices
- **Frontend**: React with TypeScript, Redux, Tailwind CSS
- **Backend**: Node.js with Express, PostgreSQL
- **AI Service**: Python with Flask, scikit-learn
- **Database**: PostgreSQL with Redis for caching
- **Real-time**: Socket.IO for live updates

### Technologies Used
- **Frontend**: React 18, TypeScript, Redux Toolkit, Tailwind CSS, Framer Motion
- **Backend**: Node.js, Express, Sequelize ORM, JWT Authentication
- **AI/ML**: Python, Flask, scikit-learn, pandas, numpy
- **Database**: PostgreSQL, Redis
- **DevOps**: Docker, Docker Compose

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- Python (v3.8 or higher)
- PostgreSQL
- Redis (optional, for caching)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ai-school-management-system
   ```

2. **Install dependencies**
   ```bash
   # Frontend dependencies
   npm install
   
   # Backend dependencies
   cd server
   npm install
   cd ..
   
   # AI service dependencies
   cd ai-service
   pip install -r requirements.txt
   cd ..
   ```

3. **Set up environment variables**
   ```bash
   # Copy environment files
   cp server/.env.example server/.env
   ```

4. **Set up PostgreSQL**
   - Install PostgreSQL
   - Create database: `school_management`
   - Update database credentials in `server/.env`

5. **Run with Docker (Recommended)**
   ```bash
   docker-compose up -d
   ```

6. **Or run manually**
   ```bash
   # Start all services
   npm run dev
   ```

### Database Setup
The application will automatically create and sync database tables on startup.

## 📖 Usage

### Default Login Credentials
- **Admin**: admin@school.com / password123
- **Teacher**: teacher@school.com / password123
- **Student**: student@school.com / password123
- **Parent**: parent@school.com / password123

### Dashboard Features
- Role-specific dashboards
- Real-time analytics
- AI-powered insights
- Quick actions and shortcuts

### AI Assistant
- Natural language queries
- Performance analysis
- Attendance predictions
- Timetable optimization
- Personalized recommendations

## 🔧 Configuration

### Environment Variables
- `DB_HOST`: Database host
- `DB_PORT`: Database port
- `DB_NAME`: Database name
- `DB_USER`: Database username
- `DB_PASSWORD`: Database password
- `JWT_SECRET`: JWT secret key
- `REDIS_HOST`: Redis host (optional)
- `SMTP_*`: Email configuration
- `TWILIO_*`: SMS configuration

### AI Configuration
- The AI service uses machine learning models for predictions
- Models are trained automatically based on historical data
- Customize AI parameters in `ai-service/config.py`

## 🧪 Testing

```bash
# Run frontend tests
npm test

# Run backend tests
cd server && npm test

# Run AI service tests
cd ai-service && python -m pytest
```

## 📦 Deployment

### Docker Deployment
```bash
# Build and deploy
docker-compose -f docker-compose.prod.yml up -d
```

### Manual Deployment
1. Set up production environment variables
2. Build frontend: `npm run build`
3. Start backend: `cd server && npm start`
4. Start AI service: `cd ai-service && python app.py`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Email: support@schoolmanagement.ai
- Documentation: [Link to detailed docs]

## 🎯 Roadmap

- [ ] Mobile app (React Native)
- [ ] Advanced AI features
- [ ] Integration with external systems
- [ ] Multi-language support
- [ ] Advanced reporting and analytics
- [ ] Video conferencing integration
- [ ] Learning Management System (LMS)
- [ ] Parent mobile app
- [ ] Biometric attendance
- [ ] Transport management GPS tracking