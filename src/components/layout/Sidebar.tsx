import React from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Home,
  Users,
  GraduationCap,
  BookOpen,
  Calendar,
  ClipboardList,
  BarChart3,
  DollarSign,
  MessageSquare,
  Settings,
  Brain,
  Library,
  Bus,
  Heart,
  Building,
  Trophy,
  FileText,
  Shield,
  Calculator,
  UserCheck,
  Clock,
  Map,
  Stethoscope,
  Home as HomeIcon,
  PartyPopper,
  Wifi,
  Video,
  Award,
  Briefcase,
  Globe
} from 'lucide-react';
import { RootState } from '../../store';

const Sidebar: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);

  const getMenuItems = () => {
    const commonItems = [
      { icon: Home, label: 'Dashboard', path: '/dashboard' },
      { icon: Brain, label: 'AI Assistant', path: '/ai-assistant' },
      { icon: MessageSquare, label: 'Communications', path: '/communications' },
    ];

    const roleBasedItems = {
      admin: [
        { icon: Users, label: 'User Management', path: '/users' },
        { icon: GraduationCap, label: 'Students', path: '/students' },
        { icon: UserCheck, label: 'Teachers & Staff', path: '/teachers' },
        { icon: BookOpen, label: 'Courses', path: '/courses' },
        { icon: Calendar, label: 'Timetable', path: '/timetable' },
        { icon: ClipboardList, label: 'Attendance', path: '/attendance' },
        { icon: BarChart3, label: 'Grades & Exams', path: '/grades' },
        { icon: DollarSign, label: 'Fee Management', path: '/fees' },
        { icon: Library, label: 'Library', path: '/library' },
        { icon: Bus, label: 'Transport', path: '/transport' },
        { icon: Building, label: 'Hostel', path: '/hostel' },
        { icon: Heart, label: 'Health & Wellness', path: '/health' },
        { icon: Trophy, label: 'Events & Activities', path: '/events' },
        { icon: FileText, label: 'Documents', path: '/documents' },
        { icon: Calculator, label: 'Accounting', path: '/accounting' },
        { icon: Video, label: 'Learning Management', path: '/lms' },
        { icon: Shield, label: 'Security & Settings', path: '/security' },
        { icon: BarChart3, label: 'Reports', path: '/reports' },
        { icon: Globe, label: 'Multi-School', path: '/multi-school' },
        { icon: Settings, label: 'Settings', path: '/settings' },
      ],
      teacher: [
        { icon: GraduationCap, label: 'My Students', path: '/my-students' },
        { icon: BookOpen, label: 'My Courses', path: '/my-courses' },
        { icon: Calendar, label: 'My Schedule', path: '/my-schedule' },
        { icon: ClipboardList, label: 'Attendance', path: '/attendance' },
        { icon: BarChart3, label: 'Gradebook', path: '/gradebook' },
        { icon: FileText, label: 'Lesson Plans', path: '/lesson-plans' },
        { icon: ClipboardList, label: 'Assignments', path: '/assignments' },
        { icon: Video, label: 'Online Classes', path: '/online-classes' },
        { icon: Award, label: 'Performance', path: '/performance' },
        { icon: BarChart3, label: 'Reports', path: '/reports' },
      ],
      student: [
        { icon: BookOpen, label: 'My Courses', path: '/my-courses' },
        { icon: Calendar, label: 'My Schedule', path: '/my-schedule' },
        { icon: ClipboardList, label: 'Attendance', path: '/my-attendance' },
        { icon: BarChart3, label: 'My Grades', path: '/my-grades' },
        { icon: FileText, label: 'Assignments', path: '/assignments' },
        { icon: Video, label: 'Online Learning', path: '/online-learning' },
        { icon: Library, label: 'Library', path: '/library' },
        { icon: DollarSign, label: 'Fee Status', path: '/fee-status' },
        { icon: Bus, label: 'Transport', path: '/transport' },
        { icon: Trophy, label: 'Events', path: '/events' },
        { icon: Heart, label: 'Health Records', path: '/health' },
      ],
      parent: [
        { icon: GraduationCap, label: 'My Children', path: '/my-children' },
        { icon: ClipboardList, label: 'Attendance', path: '/attendance' },
        { icon: BarChart3, label: 'Academic Progress', path: '/progress' },
        { icon: DollarSign, label: 'Fee Management', path: '/fees' },
        { icon: Calendar, label: 'School Calendar', path: '/calendar' },
        { icon: MessageSquare, label: 'Teacher Communication', path: '/messages' },
        { icon: Bus, label: 'Transport Tracking', path: '/transport' },
        { icon: Trophy, label: 'Events', path: '/events' },
        { icon: Heart, label: 'Health Records', path: '/health' },
        { icon: FileText, label: 'Documents', path: '/documents' },
      ],
      accountant: [
        { icon: DollarSign, label: 'Fee Management', path: '/fees' },
        { icon: Calculator, label: 'Accounting', path: '/accounting' },
        { icon: BarChart3, label: 'Financial Reports', path: '/financial-reports' },
        { icon: Briefcase, label: 'Payroll', path: '/payroll' },
        { icon: FileText, label: 'Invoices', path: '/invoices' },
        { icon: Settings, label: 'Settings', path: '/settings' },
      ],
      librarian: [
        { icon: Library, label: 'Library Management', path: '/library' },
        { icon: BookOpen, label: 'Book Inventory', path: '/book-inventory' },
        { icon: Users, label: 'Issue/Return', path: '/issue-return' },
        { icon: BarChart3, label: 'Library Reports', path: '/library-reports' },
        { icon: Settings, label: 'Settings', path: '/settings' },
      ],
    };

    return [
      ...commonItems,
      ...(roleBasedItems[user?.role as keyof typeof roleBasedItems] || []),
    ];
  };

  return (
    <aside className="bg-gray-900 text-white w-64 min-h-screen overflow-y-auto">
      <div className="p-4">
        <div className="flex items-center space-x-2 mb-8">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Brain className="h-8 w-8 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">AI School</h1>
            <p className="text-gray-400 text-sm">Management System</p>
          </div>
        </div>

        <nav className="space-y-2">
          {getMenuItems().map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              <item.icon className="h-5 w-5" />
              <span className="text-sm font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;