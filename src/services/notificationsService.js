export const notificationsService = {
  /** Fetch list of notifications */
  list: async () => {
    return {
      success: true,
      data: [
        { id: '1', category: 'Cases', title: 'New Case Assigned', message: 'You have been assigned Case VER-104.', time: '10m ago', read: false },
        { id: '2', category: 'Documents', title: 'Document Uploaded', message: 'Owner uploaded Survey Plan for PROP-002.', time: '1h ago', read: false },
        { id: '3', category: 'System', title: 'GPS Pegs Audit Pass', message: 'Coordinates pegged boundary survey matches validation registry.', time: '3h ago', read: true }
      ]
    };
  },

  /** Mark notification as read */
  markRead: async (id) => {
    return { success: true, data: { id, read: true } };
  },

  /** Mark all notifications as read */
  markAllRead: async () => {
    return { success: true };
  }
};

export default notificationsService;
