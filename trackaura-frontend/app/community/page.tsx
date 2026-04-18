'use client';

import * as React from 'react';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card, CardContent } from '../../components/common/Card';
import { FireLoader } from '../../components/common/FireLoader';
import { Users, UserPlus, Trophy, Target, ShieldCheck } from 'lucide-react';
import api from '../../lib/api';

export default function CommunityPage() {
  const [leaderboard, setLeaderboard] = React.useState<any[]>([]);
  const [requests, setRequests] = React.useState<any[]>([]);
  const [email, setEmail] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [inviteStatus, setInviteStatus] = React.useState<{ type: 'success' | 'error' | ''; msg: string }>({ type: '', msg: '' });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [lbRes, reqRes] = await Promise.all([
        api.get('/social/leaderboard').catch(() => ({ data: { data: { leaderboard: [] } } })),
        api.get('/social/requests').catch(() => ({ data: { data: [] } }))
      ]);
      setLeaderboard(lbRes.data?.data?.leaderboard || []);
      setRequests(reqRes.data?.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchData();
  }, []);

  const sendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteStatus({ type: '', msg: '' });
    try {
      await api.post('/social/request', { email });
      setInviteStatus({ type: 'success', msg: 'Friend request sent!' });
      setEmail('');
    } catch (err: any) {
      setInviteStatus({ type: 'error', msg: err?.response?.data?.error || err.message || 'Failed to send invite' });
    }
  };

  const acceptRequest = async (id: string) => {
    try {
      await api.post(`/social/accept/${id}`);
      fetchData(); // Refresh both lists
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <FireLoader size="lg" text="Loading community..." />
      </div>
    );
  }

  return (
    <PageContainer>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-[var(--accent)]/10 text-[var(--accent)] flex items-center justify-center">
            <Users size={22} />
          </span>
          Friends & Community
        </h1>
        <p className="text-[var(--muted)] mt-2">Compete with friends, compare stats, and stay motivated together.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Col: Leaderboard */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-[var(--card)] border-[var(--border)] overflow-hidden">
            <CardContent className="p-0">
              <div className="p-5 border-b border-[var(--border)] flex items-center justify-between">
                <h3 className="font-bold text-[var(--foreground)] flex items-center gap-2">
                  <Trophy size={18} className="text-yellow-500" /> Friends Leaderboard
                </h3>
              </div>
              <div className="p-2">
                {leaderboard.length === 0 ? (
                  <div className="p-8 text-center text-[var(--muted)]">
                    <Users size={32} className="mx-auto mb-3 opacity-20" />
                    <p>No friends yet. Add some below to start competing!</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 p-2">
                    {leaderboard.map((user) => (
                      <div
                        key={user._id}
                        className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                          user.isMe
                            ? 'bg-[var(--accent)]/5 border-[var(--accent)]/30 scale-[1.01]'
                            : 'bg-[var(--elevated)] border-[var(--border)]'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-8 text-center font-bold ${user.rank === 1 ? 'text-yellow-500' : user.rank === 2 ? 'text-gray-400' : user.rank === 3 ? 'text-amber-700' : 'text-[var(--muted)]'}`}>
                            #{user.rank}
                          </div>
                          <div className="w-12 h-12 rounded-full border-2 border-[var(--border)] overflow-hidden bg-[var(--card)] flex items-center justify-center text-xl font-bold uppercase">
                            {user.avatar ? <img src={user.avatar} alt={user.name} /> : user.name[0]}
                          </div>
                          <div>
                            <h4 className="font-bold text-[var(--foreground)] flex items-center gap-2">
                              {user.name} {user.isMe && <span className="text-[10px] bg-[var(--accent)] px-1.5 py-0.5 rounded text-black font-bold h-fit">YOU</span>}
                            </h4>
                            <div className="flex items-center gap-3 text-xs text-[var(--muted)] mt-1">
                              <span className="flex items-center gap-1">Lvl {user.level}</span>
                              <span className="flex items-center gap-1"><Target size={12} /> {user.currentStreak} Streak</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-black text-xl text-[var(--accent)]">{user.totalXP.toLocaleString()}</div>
                          <span className="text-[10px] font-bold text-[var(--muted)] tracking-wider uppercase">Total XP</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Weekly Challenge Card placeholder */}
          <Card className="bg-gradient-to-r from-purple-900/20 to-[var(--accent)]/10 border-[var(--accent)]/20">
            <CardContent className="p-6">
              <h3 className="font-bold flex items-center gap-2 text-[var(--foreground)] mb-2">
                <Target size={18} className="text-purple-400" /> Validated Weekly Challenge
              </h3>
              <p className="text-sm text-[var(--muted)] mb-4">Complete 7 consecutive days to earn the "Relentless" badge and +500 XP.</p>
              <div className="w-full h-2 bg-black/20 rounded-full overflow-hidden">
                <div className="w-4/7 h-full bg-gradient-to-r from-purple-500 to-[var(--accent)]" style={{ width: '57%' }} />
              </div>
              <p className="text-right text-xs mt-2 text-[var(--muted)] font-medium">4 / 7 Days Completed</p>
            </CardContent>
          </Card>
        </div>

        {/* Right Col: Requests & Invite */}
        <div className="space-y-6">
          <Card className="bg-[var(--card)] border-[var(--border)]">
            <CardContent className="p-6">
              <h3 className="font-bold flex items-center gap-2 text-[var(--foreground)] mb-4">
                <UserPlus size={18} /> Invite a Friend
              </h3>
              <form onSubmit={sendInvite} className="space-y-3">
                <input
                  type="email"
                  placeholder="friend@email.com"
                  className="w-full px-4 py-2.5 bg-[var(--elevated)] border border-[var(--border)] rounded-xl outline-none focus:border-[var(--accent)] transition-colors text-sm"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[var(--foreground)] text-[var(--background)] font-bold rounded-xl text-sm transition-transform active:scale-95"
                >
                  Send Request
                </button>
                {inviteStatus.msg && (
                  <p className={`text-xs text-center font-medium ${inviteStatus.type === 'success' ? 'text-[var(--accent)]' : 'text-red-400'}`}>
                    {inviteStatus.msg}
                  </p>
                )}
              </form>
            </CardContent>
          </Card>

          <Card className="bg-[var(--card)] border-[var(--border)]">
            <CardContent className="p-6 flex flex-col min-h-[250px]">
              <h3 className="font-bold flex items-center gap-2 text-[var(--foreground)] mb-4">
                <ShieldCheck size={18} /> Pending Requests
              </h3>
              
              <div className="flex-1 flex flex-col gap-3">
                {requests.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center flex-col text-[var(--muted)] opacity-50">
                    <Users size={24} className="mb-2" />
                    <span className="text-sm">No new requests</span>
                  </div>
                ) : (
                  requests.map((req) => (
                    <div key={req._id} className="p-3 bg-[var(--elevated)] border border-[var(--border)] rounded-xl flex items-center flex-wrap gap-3 justify-between">
                      <div>
                        <p className="text-sm font-bold text-[var(--foreground)]">{req.requesterId.name}</p>
                        <p className="text-xs text-[var(--muted)]">{req.requesterId.email}</p>
                      </div>
                      <button
                        onClick={() => acceptRequest(req._id)}
                        className="px-3 py-1.5 bg-[var(--accent)] text-black font-semibold text-xs rounded-lg hover:bg-[var(--accent-hover)] transition-colors"
                      >
                        Accept
                      </button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
