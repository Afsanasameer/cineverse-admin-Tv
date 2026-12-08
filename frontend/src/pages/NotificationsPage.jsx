import { useState } from 'react';
import { createNotification, deleteNotification } from '../api/adminApi';

export default function NotificationsPage({ notifications, onRefresh }) {
  const [form, setForm] = useState({ title: '', message: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) return;
    await createNotification({ ...form, active: true });
    setForm({ title: '', message: '' });
    onRefresh();
  };

  const handleDelete = async (id) => {
    await deleteNotification(id);
    onRefresh();
  };

  return (
    <div className="page">
      <h1 className="page-title">TV Notifications</h1>
      <div className="card">
        <form onSubmit={handleSubmit} className="form">
          <input
            type="text"
            placeholder="Notification Title"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <textarea
            placeholder="Message for TV viewers"
            required
            rows={3}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
          />
          <button type="submit">Send Notification</button>
        </form>

        <ul className="list">
          {notifications.map((n) => (
            <li key={n.id} className="list-item">
              <div>
                <strong>{n.title}</strong>
                <p>{n.message}</p>
              </div>
              <button className="danger" onClick={() => handleDelete(n.id)}>Delete</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
