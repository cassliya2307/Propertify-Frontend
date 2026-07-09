export const messagesService = {
  /** Fetch messaging threads */
  list: async () => {
    return {
      success: true,
      data: [
        { id: '1', partner: 'Lawyer Audit Officer', lastMsg: 'I have attached coordinate survey validation.', time: '2h ago', unread: true },
        { id: '2', partner: 'Seller Duplex Owner', lastMsg: 'GPS peg schedules verified.', time: '1d ago', unread: false },
      ]
    };
  },

  /** Send message to a thread */
  send: async (payload) => {
    return {
      success: true,
      data: { sender: 'me', text: payload.text, time: 'Now' }
    };
  }
};

export default messagesService;
