import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

function Population() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total: 0,
    male: 0,
    female: 0,
    children: 0,
    adults: 0,
    seniors: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPopulationStats();
  }, []);

  const fetchPopulationStats = async () => {
    setLoading(true);
    try {
      const response = await api.get('/population.php');
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch population stats:', error);
      if (error.response?.status === 401) {
        navigate('/');
      }
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { title: '总人口', value: stats.total, color: 'bg-blue-500', icon: '👥' },
    { title: '男性人口', value: stats.male, color: 'bg-sky-500', icon: '👨' },
    { title: '女性人口', value: stats.female, color: 'bg-pink-500', icon: '👩' },
    { title: '儿童(0-14岁)', value: stats.children, color: 'bg-green-500', icon: '👶' },
    { title: '成年(15-64岁)', value: stats.adults, color: 'bg-amber-500', icon: '🧑' },
    { title: '老年(65岁+)', value: stats.seniors, color: 'bg-purple-500', icon: '👴' },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">人口统计</h2>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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

      <div className="mt-8 bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">统计说明</h3>
        <div className="space-y-2 text-gray-600 text-sm">
          <p>• 总人口：本村在册人口总数</p>
          <p>• 男性/女性人口：按性别分组统计</p>
          <p>• 儿童：0-14周岁</p>
          <p>• 成年：15-64周岁</p>
          <p>• 老年：65周岁及以上</p>
        </div>
      </div>
    </div>
  );
}

export default Population;
