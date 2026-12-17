import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Send, MessageSquare, Users } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatRelativeTime } from '../utils/constants';

const ChatPage = () => {
  const { user } = useAuth();
  const { error: showError } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const partnerParam = searchParams.get('partner');

  const [conversations, setConversations] = useState([]);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingConvos, setLoadingConvos] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef(null);
  const selectedPartnerIdRef = useRef(null);

  useEffect(() => {
    selectedPartnerIdRef.current = selectedPartner?._id || null;
  }, [selectedPartner?._id]);

  const fetchConversations = useCallback(
    async (silent = false) => {
      try {
        const { data } = await api.get('/chat/conversations');
        const convos = data.conversations || [];
        setConversations(convos);

        if (partnerParam) {
          const matched = convos.find((c) => c.partner?._id === partnerParam);
          if (matched) setSelectedPartner(matched.partner);
        } else if (convos.length > 0 && !selectedPartnerIdRef.current) {
          setSelectedPartner(convos[0].partner);
        }
      } catch (err) {
        if (!silent) showError(err.response?.data?.message || 'Could not load conversations');
      } finally {
        if (!silent) setLoadingConvos(false);
      }
    },
    [partnerParam, showError]
  );

  useEffect(() => {
    fetchConversations(false);
  }, [fetchConversations]);

  const fetchMessages = useCallback(
    async (partnerId, silent = false) => {
      if (!partnerId) return;
      if (!silent) setLoadingMsgs(true);
      try {
        const { data } = await api.get(`/chat/${partnerId}`);
        setMessages(data.messages || []);
      } catch (err) {
        if (!silent) showError(err.response?.data?.message || 'Failed to load messages');
      } finally {
        if (!silent) setLoadingMsgs(false);
      }
    },
    [showError]
  );

  useEffect(() => {
    if (!selectedPartner?._id) return;
    fetchMessages(selectedPartner._id, false);
    const interval = setInterval(() => {
      fetchMessages(selectedPartner._id, true);
      fetchConversations(true);
    }, 4000);
    return () => clearInterval(interval);
  }, [selectedPartner?._id, fetchMessages, fetchConversations]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const selectThread = (partner) => {
    setSelectedPartner(partner);
    setSearchParams({ partner: partner._id });
    setConversations((prev) =>
      prev.map((c) => (c.partner._id === partner._id ? { ...c, unreadCount: 0 } : c))
    );
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedPartner) return;
    setSending(true);
    try {
      const { data } = await api.post(`/chat/${selectedPartner._id}`, {
        content: newMessage.trim(),
      });
      setMessages((prev) => [...prev, data.message]);
      setNewMessage('');
      setConversations((prev) =>
        prev.map((c) =>
          c.partner._id === selectedPartner._id
            ? { ...c, lastMessage: data.message }
            : c
        )
      );
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  if (loadingConvos) return <LoadingSpinner label="Loading partner chats..." />;

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Partner Chat</h1>
          <p>Coordinate plans, timings, and meetups with your accepted PairUp partners.</p>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: 72 }}>
        {conversations.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 52 }}>
            <MessageSquare
              size={38}
              color="var(--purple-700)"
              style={{ margin: '0 auto 14px' }}
            />
            <h2 style={{ marginBottom: 8 }}>No Accepted Partners Yet</h2>
            <p style={{ color: 'var(--grey-600)', marginBottom: 22, maxWidth: 460, margin: '0 auto 22px' }}>
              Chat unlocks automatically once a partner request is accepted. Find compatible
              people or check your pending requests!
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/find-partner" className="btn btn-primary">
                <Users size={16} /> Find Partners
              </Link>
              <Link to="/requests" className="btn btn-secondary">
                Check Requests
              </Link>
            </div>
          </div>
        ) : (
          <div className="chat-layout">
            {/* Sidebar Threads */}
            <aside className="chat-sidebar">
              <div
                style={{
                  padding: '14px 16px',
                  borderBottom: '1px solid var(--grey-200)',
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  color: 'var(--grey-700)',
                  background: 'var(--white)',
                }}
              >
                Accepted Partners ({conversations.length})
              </div>

              {conversations.map(({ partner, lastMessage, unreadCount }) => {
                const isActive = selectedPartner?._id === partner._id;
                return (
                  <div
                    key={partner._id}
                    className={`chat-thread-item ${isActive ? 'active' : ''}`}
                    onClick={() => selectThread(partner)}
                  >
                    <Avatar src={partner.profilePicture} name={partner.name} size={42} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <span
                          style={{
                            fontWeight: 700,
                            fontSize: '0.92rem',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {partner.name}
                        </span>
                        {unreadCount > 0 && (
                          <span className="badge badge-purple" style={{ padding: '2px 7px' }}>
                            {unreadCount}
                          </span>
                        )}
                      </div>
                      <div
                        style={{
                          fontSize: '0.8rem',
                          color: 'var(--grey-500)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {lastMessage ? lastMessage.content : 'Say hello to start chatting!'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </aside>

            {/* Main Chat Window */}
            <section className="chat-main">
              {selectedPartner ? (
                <>
                  <div className="chat-header">
                    <Link
                      to={`/profile/${selectedPartner._id}`}
                      style={{ display: 'flex', alignItems: 'center', gap: 12 }}
                    >
                      <Avatar
                        src={selectedPartner.profilePicture}
                        name={selectedPartner.name}
                        size={40}
                      />
                      <div>
                        <div style={{ fontWeight: 700 }}>{selectedPartner.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--grey-500)' }}>
                          {selectedPartner.location || 'Accepted Partner'}
                        </div>
                      </div>
                    </Link>

                    <Link
                      to={`/profile/${selectedPartner._id}`}
                      className="btn btn-outline btn-sm"
                    >
                      View Profile
                    </Link>
                  </div>

                  <div className="chat-messages">
                    {loadingMsgs ? (
                      <LoadingSpinner label="Loading conversation..." />
                    ) : messages.length === 0 ? (
                      <div
                        style={{
                          margin: 'auto',
                          textAlign: 'center',
                          color: 'var(--grey-500)',
                          maxWidth: 320,
                        }}
                      >
                        <p>No messages yet. Say hello to {selectedPartner.name.split(' ')[0]}!</p>
                      </div>
                    ) : (
                      messages.map((msg) => {
                        const isMine =
                          (msg.sender?._id || msg.sender) === user?._id;
                        return (
                          <div
                            key={msg._id}
                            className={`chat-bubble ${isMine ? 'mine' : 'theirs'}`}
                          >
                            <div>{msg.content}</div>
                            <div
                              style={{
                                fontSize: '0.7rem',
                                marginTop: 4,
                                opacity: 0.78,
                                textAlign: isMine ? 'right' : 'left',
                              }}
                            >
                              {formatRelativeTime(msg.createdAt)}
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  <form className="chat-input-bar" onSubmit={handleSendMessage}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder={`Message ${selectedPartner.name.split(' ')[0]}...`}
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                    />
                    <button
                      type="submit"
                      disabled={sending || !newMessage.trim()}
                      className="btn btn-primary"
                    >
                      <Send size={16} /> Send
                    </button>
                  </form>
                </>
              ) : (
                <div style={{ margin: 'auto', color: 'var(--grey-500)' }}>
                  Select a partner on the left to start chatting.
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
