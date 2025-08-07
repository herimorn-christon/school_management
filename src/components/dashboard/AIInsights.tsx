import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Brain, TrendingUp, Users, AlertTriangle, CheckCircle } from 'lucide-react';
import { RootState } from '../../store';
import { getAttendanceRisk, getPerformancePrediction } from '../../store/slices/aiSlice';

const AIInsights: React.FC = () => {
  const dispatch = useDispatch();
  const { attendanceRisk, performancePrediction, isLoading } = useSelector(
    (state: RootState) => state.ai
  );

  useEffect(() => {
    // Load AI insights for demo
    dispatch(getAttendanceRisk('student-1'));
    dispatch(getPerformancePrediction('student-1'));
  }, [dispatch]);

  const insights = [
    {
      title: 'Attendance Risk Analysis',
      icon: AlertTriangle,
      color: 'bg-orange-500',
      data: attendanceRisk,
      description: 'AI-powered early warning system for attendance issues',
    },
    {
      title: 'Performance Prediction',
      icon: TrendingUp,
      color: 'bg-blue-500',
      data: performancePrediction,
      description: 'Predictive analytics for student academic performance',
    },
    {
      title: 'Engagement Insights',
      icon: Users,
      color: 'bg-green-500',
      data: { score: 85, trend: 'positive' },
      description: 'Real-time student engagement monitoring',
    },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
      <div className="flex items-center mb-6">
        <div className="p-2 bg-purple-100 rounded-lg mr-3">
          <Brain className="h-6 w-6 text-purple-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">AI Insights Dashboard</h3>
          <p className="text-sm text-gray-600">Real-time analytics and predictions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {insights.map((insight, index) => (
          <motion.div
            key={insight.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="bg-gray-50 rounded-lg p-4 border border-gray-100"
          >
            <div className="flex items-start">
              <div className={`p-2 rounded-lg ${insight.color} mr-3`}>
                <insight.icon className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 mb-1">{insight.title}</h4>
                <p className="text-xs text-gray-600 mb-3">{insight.description}</p>
                
                {insight.data && (
                  <div className="space-y-2">
                    {insight.data.risk_level && (
                      <div className="flex items-center">
                        <span className="text-sm text-gray-600">Risk Level:</span>
                        <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                          insight.data.risk_level === 'low' ? 'bg-green-100 text-green-800' :
                          insight.data.risk_level === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {insight.data.risk_level}
                        </span>
                      </div>
                    )}
                    {insight.data.current_average && (
                      <div className="flex items-center">
                        <span className="text-sm text-gray-600">Current Avg:</span>
                        <span className="ml-2 font-medium">{insight.data.current_average.toFixed(1)}%</span>
                      </div>
                    )}
                    {insight.data.score && (
                      <div className="flex items-center">
                        <span className="text-sm text-gray-600">Score:</span>
                        <span className="ml-2 font-medium">{insight.data.score}%</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <div className="flex items-center">
          <CheckCircle className="h-5 w-5 text-blue-600 mr-2" />
          <div>
            <p className="text-sm font-medium text-blue-900">AI Recommendations</p>
            <p className="text-xs text-blue-700 mt-1">
              Based on current data analysis, consider implementing targeted interventions for at-risk students
              and maintaining current engagement strategies for high-performing classes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIInsights;