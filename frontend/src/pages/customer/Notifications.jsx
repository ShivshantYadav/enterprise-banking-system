import React, { useEffect, useState } from 'react';
import { userAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Bell, CheckCheck, Info, AlertTriangle, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    userAPI.getNotifications()
      .then(r => setNotifications(r.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleMarkRead = async () => {
    try {
      await userAPI.markNotificationsRead();
      toast.success('All marked as read');
      load();
    } catch { toast.error('Failed'); }
  };

  const getIcon = (type) => {
    if (type?.includes('ALERT') || type?.includes('WARN')) return <AlertTriangle size={18} className="text-orange-500" />;
    if (type?.includes('SUCCESS') || type?.includes('APPROVED')) return <CheckCircle size={18} className="text-green-500" />;
    return <Info size={18} className="text-blue-500" />;
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-800" />
    </div>
  );

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-500 text-sm mt-1">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={handleMarkRead} className="flex items-center gap-2 btn-secondary text-sm">
            <CheckCheck size={16} /> Mark All Read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="card text-center py-16">
          <Bell size={48} className="text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No notifications yet</p>
          <p className="text-gray-400 text-sm mt-1">You'll see account updates and alerts here</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(n => (
            <div key={n.id}
              className={`card p-4 flex items-start gap-4 transition-colors
                ${!n.read ? 'border-l-4 border-l-primary-700 bg-primary-50/30' : ''}`}>
              <div className="mt-0.5 flex-shrink-0">{getIcon(n.type)}</div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${!n.read ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>{n.message}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {n.createdAt ? format(new Date(n.createdAt), 'dd MMM yyyy, hh:mm a') : ''}
                </p>
              </div>
              {!n.read && <span className="w-2 h-2 rounded-full bg-primary-700 flex-shrink-0 mt-1.5" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
