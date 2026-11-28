import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminUsersApi } from '../../api/services';
import { useAuth } from '../../auth/AuthContext';
import { TableRowSkeleton } from '../../components/Skeleton';
import { EmptyState } from '../../components/EmptyState';
import { ErrorAlert } from '../../components/ErrorAlert';
import { Badge } from '../../components/Badge';
import { getErrorMessage } from '../../api/client';
import type { AdminUser } from '../../api/types';
import {
  ShieldCheck, Search, ShieldAlert, Trash2, Power, Loader2,
  AlertTriangle, Lock, UserCheck, UserX, X
} from 'lucide-react';

export const AdminUsersPage: React.FC = () => {
  const qc = useQueryClient();
  const { user: currentUser } = useAuth();

  const [search, setSearch] = useState('');
  const [confirmDeleteUser, setConfirmDeleteUser] = useState<AdminUser | null>(null);
  const [confirmStatusUser, setConfirmStatusUser] = useState<AdminUser | null>(null);
  const [mutError, setMutError] = useState<string | null>(null);

  const { data: users, isLoading, error } = useQuery({
    queryKey: ['admin-users', search],
    queryFn: () => adminUsersApi.list(search),
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['admin-users'] });
  };

  const roleMut = useMutation({
    mutationFn: ({ userId, role }: { userId: number; role: 'student' | 'teacher' | 'admin' }) =>
      adminUsersApi.updateRole(userId, role),
    onSuccess: () => {
      invalidate();
    },
    onError: err => setMutError(getErrorMessage(err)),
  });

  const statusMut = useMutation({
    mutationFn: ({ userId, isActive }: { userId: number; isActive: boolean }) =>
      adminUsersApi.toggleActive(userId, isActive),
    onSuccess: () => {
      invalidate();
      setConfirmStatusUser(null);
    },
    onError: err => setMutError(getErrorMessage(err)),
  });

  const deleteMut = useMutation({
    mutationFn: (userId: number) => adminUsersApi.delete(userId),
    onSuccess: () => {
      invalidate();
      setConfirmDeleteUser(null);
    },
    onError: err => setMutError(getErrorMessage(err)),
  });

  const isSelf = (targetUser: AdminUser): boolean => {
    if (!currentUser) return false;
    return targetUser.id === currentUser.id || targetUser.email.toLowerCase() === currentUser.email.toLowerCase();
  };

  const handleRoleChange = (targetUser: AdminUser, newRole: 'student' | 'teacher' | 'admin') => {
    if (isSelf(targetUser) && newRole !== 'admin') {
      setMutError('Security rule: An admin cannot demote their own account.');
      return;
    }
    roleMut.mutate({ userId: targetUser.id, role: newRole });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold text-white">User Management</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-950 border border-rose-800 text-rose-300">
              Admin Exclusive
            </span>
          </div>
          <p className="text-slate-400 mt-1">
            Manage user roles, account activation, and system access privileges.
          </p>
        </div>
      </div>

      {mutError && <ErrorAlert message={mutError} onDismiss={() => setMutError(null)} />}
      {error && <ErrorAlert message={getErrorMessage(error)} />}

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="search"
          placeholder="Search users by email or role…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
        />
      </div>

      {/* Users Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-800/80 text-xs uppercase text-slate-400 border-b border-slate-700">
              <tr>
                <th className="px-5 py-4">User</th>
                <th className="px-5 py-4">Role</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Created</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {isLoading ? (
                <>
                  <TableRowSkeleton cols={5} />
                  <TableRowSkeleton cols={5} />
                  <TableRowSkeleton cols={5} />
                  <TableRowSkeleton cols={5} />
                </>
              ) : !users || users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12">
                    <EmptyState
                      icon={ShieldAlert}
                      title="No users found"
                      description="Try refining your search keyword."
                    />
                  </td>
                </tr>
              ) : (
                users.map(u => {
                  const selfAccount = isSelf(u);
                  const active = u.is_active !== false;

                  return (
                    <tr
                      key={u.id}
                      className={`hover:bg-slate-800/40 transition-colors ${
                        selfAccount ? 'bg-indigo-950/20' : ''
                      }`}
                    >
                      {/* Email & ID */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-100">{u.email}</span>
                          {selfAccount && (
                            <span className="text-[10px] font-bold bg-indigo-900/60 text-indigo-300 border border-indigo-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                              <Lock className="w-2.5 h-2.5" /> (You)
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-slate-500 font-mono">ID #{u.id}</span>
                      </td>

                      {/* Role Selector */}
                      <td className="px-5 py-4">
                        <div className="relative inline-block">
                          <select
                            value={u.role}
                            disabled={selfAccount || roleMut.isPending}
                            onChange={e =>
                              handleRoleChange(u, e.target.value as 'student' | 'teacher' | 'admin')
                            }
                            title={
                              selfAccount
                                ? 'Security rule: You cannot change your own role.'
                                : 'Change user role'
                            }
                            className={`rounded-lg px-2.5 py-1 text-xs font-semibold uppercase border transition-colors cursor-pointer ${
                              selfAccount
                                ? 'bg-slate-800/50 border-slate-700 text-slate-400 cursor-not-allowed'
                                : 'bg-slate-800 border-slate-600 text-slate-200 hover:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500'
                            }`}
                          >
                            <option value="student">Student</option>
                            <option value="teacher">Teacher</option>
                            <option value="admin">Admin</option>
                          </select>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                            active
                              ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800'
                              : 'bg-red-950/40 text-red-300 border-red-800'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              active ? 'bg-emerald-400' : 'bg-red-400'
                            }`}
                          />
                          {active ? 'Active' : 'Deactivated'}
                        </span>
                      </td>

                      {/* Created Date */}
                      <td className="px-5 py-4 text-xs text-slate-400">
                        {u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A'}
                      </td>

                      {/* Action Buttons */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Toggle Active / Deactivate */}
                          <button
                            onClick={() => setConfirmStatusUser(u)}
                            disabled={selfAccount || statusMut.isPending}
                            title={
                              selfAccount
                                ? 'You cannot deactivate your own account'
                                : active
                                ? 'Deactivate user'
                                : 'Activate user'
                            }
                            className={`p-1.5 rounded-lg border transition-colors ${
                              selfAccount
                                ? 'opacity-30 border-slate-800 text-slate-600 cursor-not-allowed'
                                : active
                                ? 'border-slate-700 hover:border-amber-700 text-slate-400 hover:text-amber-400 hover:bg-amber-950/20'
                                : 'border-slate-700 hover:border-emerald-700 text-slate-400 hover:text-emerald-400 hover:bg-emerald-950/20'
                            }`}
                          >
                            <Power className="w-4 h-4" />
                          </button>

                          {/* Delete User */}
                          <button
                            onClick={() => setConfirmDeleteUser(u)}
                            disabled={selfAccount || deleteMut.isPending}
                            title={
                              selfAccount
                                ? 'Security rule: An admin cannot delete their own account.'
                                : 'Delete user account'
                            }
                            className={`p-1.5 rounded-lg border transition-colors ${
                              selfAccount
                                ? 'opacity-30 border-slate-800 text-slate-600 cursor-not-allowed'
                                : 'border-slate-700 hover:border-red-700 text-slate-400 hover:text-red-400 hover:bg-red-950/20'
                            }`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirm Deactivate / Activate Dialog */}
      {confirmStatusUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-amber-400">
              <div className="w-10 h-10 rounded-xl bg-amber-950/50 border border-amber-800 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base">
                  {confirmStatusUser.is_active !== false ? 'Deactivate Account' : 'Reactivate Account'}
                </h3>
                <p className="text-xs text-slate-400">{confirmStatusUser.email}</p>
              </div>
            </div>

            <p className="text-sm text-slate-300">
              {confirmStatusUser.is_active !== false
                ? 'Are you sure you want to deactivate this account? The user will immediately be barred from logging in or submitting code.'
                : 'Are you sure you want to reactivate this account? The user will regain access to exercises and lab features.'}
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setConfirmStatusUser(null)}
                className="px-4 py-2 border border-slate-700 hover:bg-slate-800 text-slate-300 rounded-xl text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  statusMut.mutate({
                    userId: confirmStatusUser.id,
                    isActive: confirmStatusUser.is_active === false,
                  })
                }
                disabled={statusMut.isPending}
                className="flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl text-sm disabled:opacity-50"
              >
                {statusMut.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Dialog */}
      {confirmDeleteUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-slate-900 border border-red-900/60 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-red-400">
              <div className="w-10 h-10 rounded-xl bg-red-950/60 border border-red-800 flex items-center justify-center flex-shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base">Permanently Delete User</h3>
                <p className="text-xs text-slate-400">{confirmDeleteUser.email}</p>
              </div>
            </div>

            <p className="text-sm text-slate-300">
              This action <strong className="text-red-400">cannot be undone</strong>. All
              associated submissions, study notes, quiz attempts, and user storage will be wiped.
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setConfirmDeleteUser(null)}
                className="px-4 py-2 border border-slate-700 hover:bg-slate-800 text-slate-300 rounded-xl text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteMut.mutate(confirmDeleteUser.id)}
                disabled={deleteMut.isPending}
                className="flex items-center gap-1.5 px-4 py-2 bg-red-700 hover:bg-red-600 text-white font-semibold rounded-xl text-sm disabled:opacity-50"
              >
                {deleteMut.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;
