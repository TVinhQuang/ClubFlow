import { ApiError } from '../http.mjs';

export default [
  {
    method: 'GET',
    path: '/api/notifications',
    roles: ['executive', 'applicant', 'interviewer'],
    handle({ user, state }) {
      const notifications = (state.notifications || []).filter(n => n.userId === user.id);
      const unreadCount = notifications.filter(n => !n.read).length;
      return { notifications, unreadCount };
    }
  },
  {
    method: 'PATCH',
    path: '/api/notifications/:id/read',
    roles: ['executive', 'applicant', 'interviewer'],
    handle({ params, user, state }) {
      const notif = (state.notifications || []).find(n => n.id === params.id);
      if (!notif) throw new ApiError(404, 'NOT_FOUND', 'Không tìm thấy thông báo.');
      if (notif.userId !== user.id) throw new ApiError(403, 'FORBIDDEN', 'Bạn không có quyền cập nhật thông báo này.');
      notif.read = true;
      return { notification: notif };
    }
  }
];
