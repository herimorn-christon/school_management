import React from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  TrendingUp, 
  Calendar, 
  DollarSign,
  UserCheck,
  AlertTriangle
} from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ComponentType<any>;
  color: string;
  trend?: string;
  trendUp?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ 
  title, 
  value, 
  icon: Icon, 
  color, 
  trend, 
  trendUp 
}) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        {trend && (
          <p className={`text-sm mt-1 ${trendUp ? 'text-green-600' : 'text-red-600'}`}>
            {trend}
          </p>
        )}
      </div>
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
    </div>
  </motion.div>
);

const DashboardStats: React.FC = () => {
  const stats = [
    {
      title: 'Total Students',
      value: '1,234',
      icon: GraduationCap,
      color: 'bg-blue-500',
      trend: '+12% from last month',
      trendUp: true,
    },
    {
      title: 'Active Teachers',
      value: '89',
      icon: UserCheck,
      color: 'bg-green-500',
      trend: '+3 new this month',
      trendUp: true,
    },
    {
      title: 'Courses Offered',
      value: '45',
      icon: BookOpen,
      color: 'bg-purple-500',
      trend: '5 new courses',
      trendUp: true,
    },
    {
      title: 'Attendance Rate',
      value: '92.5%',
      icon: Calendar,
      color: 'bg-emerald-500',
      trend: '+2.1% improvement',
      trendUp: true,
    },
    {
      title: 'Fee Collection',
      value: '$89,432',
      icon: DollarSign,
      color: 'bg-yellow-500',
      trend: '85% collected',
      trendUp: true,
    },
    {
      title: 'Pending Issues',
      value: '12',
      icon: AlertTriangle,
      color: 'bg-red-500',
      trend: '-5 from yesterday',
      trendUp: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
        >
          <StatCard {...stat} />
        </motion.div>
      ))}
    </div>
  );
};

export default DashboardStats;