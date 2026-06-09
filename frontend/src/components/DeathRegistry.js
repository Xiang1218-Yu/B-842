import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useToast, ToastContainer } from './Toast';
import { useConfirmDialog } from './ConfirmDialog';

function DeathRegistry() {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    id_number: '',
    death_date: '',
    cause: '',
    family_contact: '',
    family_phone: ''
  });

  const toast = useToast();
  const { showConfirm, ConfirmDialog } = useConfirmDialog();

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const response = await api.get('/deaths.php');
      if (response.data.success) {
        setRecords(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch death records:', error);
      if (error.response?.status === 401) {
        navigate('/');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingRecord) {
        await api.put(`/deaths.php?id=${editingRecord.id}`, formData);
      } else {
        await api.post('/deaths.php', formData);
      }
      closeModal();
      fetchRecords();
      toast.success(editingRecord ? '记录已更新' : '记录已添加');
    } catch (error) {
      console.error('Failed to save record:', error);
      if (error.response?.status === 401) {
        navigate('/');
        return;
      }
      toast.error('保存失败，请重试');
    }
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    setFormData(record);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    const confirmed = await showConfirm({
      title: '删除记录',
      message: '确定要删除此记录吗？此操作无法撤销。',
      type: 'danger',
      confirmText: '删除',
      cancelText: '取消'
    });

    if (!confirmed) return;

    try {
      await api.delete(`/deaths.php?id=${id}`);
      fetchRecords();
      toast.success('记录已删除');
    } catch (error) {
      console.error('Failed to delete record:', error);
      if (error.response?.status === 401) {
        navigate('/');
        return;
      }
      toast.error('删除失败，请重试');
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingRecord(null);
    setFormData({
      name: '',
      id_number: '',
      death_date: '',
      cause: '',
      family_contact: '',
      family_phone: ''
    });
  };

  return (
    <div>
      <ToastContainer toasts={toast.toasts} removeToast={toast.removeToast} />
      <ConfirmDialog />

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">死亡人口登记</h2>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition"
        >
          + 新增登记
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-800 text-white">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">姓名</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">身份证号</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">死亡日期</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">死因</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">家属联系人</th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {records.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                    暂无登记记录
                  </td>
                </tr>
              ) : (
                records.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{record.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">{record.id_number}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">{record.death_date}</td>
                    <td className="px-6 py-4 text-gray-600">{record.cause}</td>
                    <td className="px-6 py-4 text-gray-600">
                      <div>{record.family_contact}</div>
                      <div className="text-sm text-gray-400">{record.family_phone}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleEdit(record)}
                        className="text-blue-600 hover:text-blue-900 mr-4"
                      >
                        编辑
                      </button>
                      <button
                        onClick={() => handleDelete(record.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        删除
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-gray-800 mb-6">
              {editingRecord ? '编辑登记信息' : '新增死亡登记'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">逝者姓名 *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">身份证号 *</label>
                <input
                  type="text"
                  required
                  value={formData.id_number}
                  onChange={(e) => setFormData({ ...formData, id_number: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">死亡日期 *</label>
                <input
                  type="date"
                  required
                  value={formData.death_date}
                  onChange={(e) => setFormData({ ...formData, death_date: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">死亡原因</label>
                <textarea
                  value={formData.cause}
                  onChange={(e) => setFormData({ ...formData, cause: e.target.value })}
                  rows="2"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">家属联系人</label>
                <input
                  type="text"
                  value={formData.family_contact}
                  onChange={(e) => setFormData({ ...formData, family_contact: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">家属电话</label>
                <input
                  type="tel"
                  value={formData.family_phone}
                  onChange={(e) => setFormData({ ...formData, family_phone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              <div className="flex space-x-4 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-lg transition"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg transition"
                >
                  保存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default DeathRegistry;
