import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    contacts: 0,
    deaths: 0,
    population: 0,
    events: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/stats.php');
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      // Handle 401 unauthorized - redirect to login
      if (error.response?.status === 401) {
        navigate('/');
      }
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { title: '联系人数量', value: stats.contacts, color: 'bg-blue-500', icon: '👥' },
    { title: '死亡登记', value: stats.deaths, color: 'bg-gray-600', icon: '📋' },
    { title: '总人口', value: stats.population, color: 'bg-green-500', icon: '🏘️' },
    { title: '公告数量', value: stats.events, color: 'bg-purple-500', icon: '📢' },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">系统概览</h2>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((card, index) => (
            <div key={index} className={`${card.color} rounded-xl shadow-lg p-6 text-white transform hover:scale-105 transition duration-200`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm mb-1">{card.title}</p>
                  <p className="text-4xl font-bold">{card.value}</p>
                </div>
                <div className="text-5xl opacity-80">{card.icon}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">快捷操作</h3>
          <div className="space-y-3">
            <button
              onClick={() => navigate('/contacts')}
              className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-blue-50 rounded-lg transition cursor-pointer"
            >
              ➕ 添加新联系人
            </button>
            <button
              onClick={() => navigate('/death-registry')}
              className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-blue-50 rounded-lg transition cursor-pointer"
            >
              📝 登记死亡信息
            </button>
            <button
              onClick={() => navigate('/events')}
              className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-blue-50 rounded-lg transition cursor-pointer"
            >
              📢 发布公告
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">最近活动</h3>
          <div className="space-y-3">
            <div className="flex items-center text-sm text-gray-600">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-3"></span>
              <span>系统运行正常</span>
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
              <span>数据库连接成功</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
