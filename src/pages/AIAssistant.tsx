import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Send, Brain, User, Bot, Sparkles, TrendingUp, Users, Calendar } from 'lucide-react';
import { RootState } from '../store';
import { sendChatMessage } from '../store/slices/aiSlice';

const AIAssistant: React.FC = () => {
  const [message, setMessage] = useState('');
  const dispatch = useDispatch();
  const { chatMessages, isLoading } = useSelector((state: RootState) => state.ai);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      dispatch(sendChatMessage({ message }));
      setMessage('');
    }
  };

  const quickActions = [
    {
      icon: TrendingUp,
      title: 'Analyze Performance',
      description: 'Get insights on student academic performance',
      color: 'bg-blue-500',
    },
    {
      icon: Users,
      title: 'Attendance Patterns',
      description: 'Identify attendance trends and risks',
      color: 'bg-green-500',
    },
    {
      icon: Calendar,
      title: 'Generate Timetable',
      description: 'Create optimized class schedules',
      color: 'bg-purple-500',
    },
    {
      icon: Sparkles,
      title: 'Recommendations',
      description: 'Get AI-powered improvement suggestions',
      color: 'bg-orange-500',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <div className="flex justify-center mb-4">
          <div className="bg-gradient-to-r from-purple-500 to-blue-500 p-3 rounded-full">
            <Brain className="h-8 w-8 text-white" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-gray-900">AI Assistant</h1>
        <p className="text-gray-600 mt-2">
          Your intelligent school management companion powered by advanced AI
        </p>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        {quickActions.map((action, index) => (
          <motion.button
            key={action.title}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-left hover:shadow-md transition-shadow"
            onClick={() => setMessage(action.description)}
          >
            <div className="flex items-start">
              <div className={`p-3 rounded-lg ${action.color} mr-4`}>
                <action.icon className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{action.title}</h3>
                <p className="text-sm text-gray-600 mt-1">{action.description}</p>
              </div>
            </div>
          </motion.button>
        ))}
      </motion.div>

      {/* Chat Interface */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
      >
        <div className="bg-gradient-to-r from-purple-500 to-blue-500 p-4">
          <div className="flex items-center">
            <Bot className="h-6 w-6 text-white mr-3" />
            <div>
              <h3 className="font-semibold text-white">AI Chat Assistant</h3>
              <p className="text-sm text-purple-100">Ask me anything about school management</p>
            </div>
          </div>
        </div>

        <div className="h-96 overflow-y-auto p-4 space-y-4">
          {chatMessages.length === 0 ? (
            <div className="text-center py-8">
              <Brain className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Start a conversation with the AI assistant</p>
              <p className="text-sm text-gray-400 mt-2">
                Try asking about student performance, attendance tracking, or timetable optimization
              </p>
            </div>
          ) : (
            chatMessages.map((chat, index) => (
              <div key={index} className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="bg-blue-100 p-2 rounded-full">
                    <User className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="bg-blue-50 rounded-lg p-3 max-w-md">
                    <p className="text-sm text-gray-900">{chat.message}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="bg-purple-100 p-2 rounded-full">
                    <Bot className="h-4 w-4 text-purple-600" />
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 max-w-md">
                    <p className="text-sm text-gray-900">{chat.response}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(chat.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-gray-200 p-4">
          <form onSubmit={handleSubmit} className="flex space-x-3">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !message.trim()}
              className="bg-purple-500 text-white px-6 py-2 rounded-lg hover:bg-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="h-5 w-5" />
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default AIAssistant;