'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  RefreshCw,
  Download,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Clock,
  ShieldCheck,
  Activity,
  FilePlus2,
  FileEdit,
  Trash2,
  LogIn,
} from 'lucide-react';

interface FieldChange {
  field: string;
  before: string;
  after: string;
}

interface AuditLogItem {
  id: number;
  username: string;
  name: string;
  role: string;
  roleLabel: string;
  action: string;
  actionLabel: string;
  menuPath: string;
  targetKey: string | null;
  targetLabel: string | null;
  summary: string;
  changes: FieldChange[];
  ipAddress: string;
  eventTimeMs: number;
  formattedTime: string;
}

interface AuditUserOption {
  username: string;
  name: string;
  role: string;
  roleLabel: string;
}

const ACTION_FILTERS = [
  { id: 'ALL', label: '전체' },
  { id: 'CREATE', label: '등록' },
  { id: 'UPDATE', label: '수정' },
  { id: 'DELETE', label: '삭제' },
  { id: 'LOGIN', label: '로그인' },
  { id: 'LOGOUT', label: '로그아웃' },
  { id: 'BACKUP', label: '백업' },
];

function getRoleBadgeClass(role: string): string {
  switch (role) {
    case 'super_admin':
      return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    case 'editor':
      return 'bg-brand-green/20 text-brand-green border-brand-green/35';
    case 'connect_editor':
      return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30';
    default:
      return 'bg-gray-400/15 text-gray-300 border-gray-400/30';
  }
}

function getActionBadgeClass(action: string): string {
  switch (action) {
    case 'CREATE':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    case 'UPDATE':
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    case 'DELETE':
      return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    case 'LOGIN':
      return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
    case 'LOGOUT':
      return 'bg-slate-500/20 text-slate-300 border-slate-500/35';
    case 'BACKUP':
      return 'bg-purple-500/15 text-purple-300 border-purple-500/30';
    default:
      return 'bg-white/10 text-gray-300 border-white/15';
  }
}

export default function AdminActivityLogsView() {
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [users, setUsers] = useState<AuditUserOption[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [actionCounts, setActionCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Filters
  const [actionFilter, setActionFilter] = useState('ALL');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [usernameFilter, setUsernameFilter] = useState('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());

  const limit = 25;

  const buildQueryParams = useCallback(
    (overridePage?: number) => {
      const qs = new URLSearchParams();
      qs.set('page', String(overridePage ?? page));
      qs.set('limit', String(limit));
      if (actionFilter !== 'ALL') qs.set('action', actionFilter);
      if (roleFilter !== 'ALL') qs.set('role', roleFilter);
      if (usernameFilter !== 'ALL') qs.set('username', usernameFilter);
      if (appliedSearch.trim()) qs.set('q', appliedSearch.trim());
      if (fromDate) qs.set('from', fromDate);
      if (toDate) qs.set('to', toDate);
      return qs;
    },
    [page, actionFilter, roleFilter, usernameFilter, appliedSearch, fromDate, toDate]
  );

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = buildQueryParams();
      const res = await fetch(`/api/management/audit-logs?${qs.toString()}`, {
        cache: 'no-store',
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || '활동 로그를 불러오지 못했습니다.');
      }
      const data = await res.json();
      setLogs(Array.isArray(data.logs) ? data.logs : []);
      setTotal(Number(data.total || 0));
      setTotalPages(Number(data.totalPages || 1));
      setActionCounts(data.actionCounts || {});
      if (Array.isArray(data.users)) {
        setUsers(data.users);
      }
    } catch (err: any) {
      console.error(err);
      setError(err?.message || '활동 로그 조회 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  }, [buildQueryParams]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput);
  };

  const handleResetFilters = () => {
    setActionFilter('ALL');
    setRoleFilter('ALL');
    setUsernameFilter('ALL');
    setSearchInput('');
    setAppliedSearch('');
    setFromDate('');
    setToDate('');
    setPage(1);
  };

  const handleExportCsv = () => {
    const qs = buildQueryParams(1);
    qs.set('export', 'csv');
    window.location.href = `/api/management/audit-logs?${qs.toString()}`;
  };

  const hasActiveFilters =
    actionFilter !== 'ALL' ||
    roleFilter !== 'ALL' ||
    usernameFilter !== 'ALL' ||
    Boolean(appliedSearch.trim()) ||
    Boolean(fromDate) ||
    Boolean(toDate);

  const loginTotal = (actionCounts.LOGIN || 0) + (actionCounts.LOGOUT || 0);

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div>
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <ShieldCheck size={16} className="text-brand-green" />
            <span>관리자 활동 로그 (등록 · 수정 · 삭제 · 접속 이력)</span>
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            최고관리자(admin) 계정을 제외한 권한별 계정의 로그인/로그아웃 및 각 메뉴의 항목별 변경 내역(기존 값 → 변경 값)이 초 단위까지 자동 기록됩니다.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={fetchLogs}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>새로고침</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-brand-green hover:bg-brand-green-dark text-white transition-colors cursor-pointer shadow-md shadow-brand-green/15"
          >
            <Download size={13} />
            <span>CSV 다운로드</span>
          </button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="bg-[#0a1120]/65 border border-white/10 rounded-xl p-4 backdrop-blur-md">
          <div className="flex items-center justify-between text-[11px] font-bold text-gray-400">
            <span>조회된 전체 이력</span>
            <Activity size={14} className="text-brand-green" />
          </div>
          <p className="text-2xl font-black text-white mt-1.5 tabular-nums">{total.toLocaleString()}</p>
        </div>
        <div className="bg-[#0a1120]/65 border border-white/10 rounded-xl p-4 backdrop-blur-md">
          <div className="flex items-center justify-between text-[11px] font-bold text-gray-400">
            <span>등록</span>
            <FilePlus2 size={14} className="text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-300 mt-1.5 tabular-nums">
            {(actionCounts.CREATE || 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-[#0a1120]/65 border border-white/10 rounded-xl p-4 backdrop-blur-md">
          <div className="flex items-center justify-between text-[11px] font-bold text-gray-400">
            <span>수정</span>
            <FileEdit size={14} className="text-amber-400" />
          </div>
          <p className="text-2xl font-black text-amber-300 mt-1.5 tabular-nums">
            {(actionCounts.UPDATE || 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-[#0a1120]/65 border border-white/10 rounded-xl p-4 backdrop-blur-md">
          <div className="flex items-center justify-between text-[11px] font-bold text-gray-400">
            <span>삭제</span>
            <Trash2 size={14} className="text-rose-400" />
          </div>
          <p className="text-2xl font-black text-rose-300 mt-1.5 tabular-nums">
            {(actionCounts.DELETE || 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-[#0a1120]/65 border border-white/10 rounded-xl p-4 backdrop-blur-md col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-gray-400">
            <span>로그인 · 로그아웃</span>
            <LogIn size={14} className="text-sky-400" />
          </div>
          <p className="text-2xl font-black text-sky-300 mt-1.5 tabular-nums">
            {loginTotal.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Filters Panel */}
      <div className="bg-[#0a1120]/65 border border-white/10 rounded-2xl p-4 sm:p-5 space-y-4 backdrop-blur-md">
        {/* Action filter pills */}
        <div className="flex flex-wrap items-center gap-2">
          {ACTION_FILTERS.map((f) => {
            const active = actionFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setActionFilter(f.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                  active
                    ? 'bg-brand-green text-white border-brand-green shadow-sm shadow-brand-green/20'
                    : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            );
          })}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <RotateCcw size={12} />
              <span>필터 초기화</span>
            </button>
          )}
        </div>

        {/* Select & Date & Search Row */}
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">권한 등급</label>
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#0f172a] border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-brand-green"
            >
              <option value="ALL">전체 권한</option>
              <option value="editor">콘텐츠관리자</option>
              <option value="connect_editor">뉴스룸관리자</option>
              <option value="viewer">조회권한자</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">계정</label>
            <select
              value={usernameFilter}
              onChange={(e) => {
                setUsernameFilter(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#0f172a] border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-brand-green"
            >
              <option value="ALL">전체 계정</option>
              {users.map((u) => (
                <option key={u.username} value={u.username}>
                  {u.name} ({u.username})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">시작일</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#0f172a] border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-brand-green"
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">종료일</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#0f172a] border border-white/10 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-brand-green"
            />
          </div>

          <div className="md:col-span-4">
            <label className="text-[10px] font-bold text-gray-400 uppercase block mb-1">통합 검색</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="메뉴, 항목명, 기존/변경값, 계정 검색..."
                  className="w-full bg-[#0f172a] border border-white/10 rounded-lg pl-8 pr-3 py-2 text-xs text-white placeholder-gray-500 outline-none focus:border-brand-green"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-2 rounded-lg bg-brand-green/20 hover:bg-brand-green text-brand-green hover:text-white border border-brand-green/30 text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                검색
              </button>
            </div>
          </div>
        </form>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 text-xs text-rose-300 font-medium">
          {error}
        </div>
      )}

      {/* Activity Logs Table */}
      <div className="bg-[#0a1120]/65 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/[0.03] border-b border-white/10 text-gray-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3.5 w-[195px]">발생 일시</th>
                <th className="px-4 py-3.5 w-[170px]">작업 계정 / 권한</th>
                <th className="px-4 py-3.5 w-[84px]">이벤트</th>
                <th className="px-4 py-3.5">메뉴 및 상세 변경 내역</th>
                <th className="px-4 py-3.5 w-[110px] text-right">IP 주소</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-gray-200">
              {loading && logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-14 text-center text-gray-400">
                    활동 로그를 불러오는 중...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-14 text-center text-gray-500">
                    조건에 해당하는 활동 로그가 없습니다.
                  </td>
                </tr>
              ) : (
                logs.map((log) => {
                  const hasChanges = log.changes && log.changes.length > 0;
                  const isExpanded = expandedIds.has(log.id);

                  return (
                    <React.Fragment key={log.id}>
                      <tr className="hover:bg-white/[0.03] transition-colors align-top">
                        {/* Timestamp */}
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-1.5 text-gray-300 font-medium tabular-nums">
                            <Clock size={12} className="text-gray-500 shrink-0" />
                            <span>{log.formattedTime}</span>
                          </div>
                        </td>

                        {/* Actor + Role */}
                        <td className="px-4 py-3.5">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-white">{log.name}</span>
                              <span className="font-mono text-[11px] text-gray-400">({log.username})</span>
                            </div>
                            <div>
                              <span
                                className={`inline-block px-2 py-0.5 rounded text-[10px] font-black border ${getRoleBadgeClass(
                                  log.role
                                )}`}
                              >
                                {log.roleLabel}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Action */}
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-black border ${getActionBadgeClass(
                              log.action
                            )}`}
                          >
                            {log.actionLabel}
                          </span>
                        </td>

                        {/* Menu + Summary + Expandable Diff */}
                        <td className="px-4 py-3.5">
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="inline-block px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-bold text-brand-green">
                                {log.menuPath}
                              </span>
                              {hasChanges && (
                                <button
                                  type="button"
                                  onClick={() => toggleExpand(log.id)}
                                  className="inline-flex items-center gap-1 text-[10px] font-bold text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 px-2 py-0.5 rounded border border-white/10 transition-colors cursor-pointer"
                                >
                                  {isExpanded ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
                                  <span>변경 상세 ({log.changes.length}건)</span>
                                </button>
                              )}
                            </div>

                            <p className="text-xs text-gray-100 leading-relaxed font-medium break-words">
                              {log.summary}
                            </p>

                            {/* Expanded Field-by-Field Diff Panel */}
                            {isExpanded && hasChanges && (
                              <div className="mt-2.5 rounded-xl bg-black/35 border border-white/10 p-3 space-y-2">
                                {log.changes.map((c, idx) => (
                                  <div
                                    key={idx}
                                    className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start text-[11px] pb-2 last:pb-0 border-b border-white/5 last:border-0"
                                  >
                                    <div className="md:col-span-3 font-bold text-brand-green break-words">
                                      {c.field}
                                    </div>
                                    <div className="md:col-span-9 flex flex-col sm:flex-row sm:items-center gap-1.5 flex-wrap">
                                      <span className="inline-block px-2 py-1 rounded bg-rose-500/10 border border-rose-500/20 text-rose-200 break-all">
                                        <span className="text-[10px] text-rose-400 font-bold mr-1">기존:</span>
                                        {c.before || '없음'}
                                      </span>
                                      <ArrowRight size={12} className="text-gray-500 shrink-0 hidden sm:inline" />
                                      <span className="inline-block px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 break-all">
                                        <span className="text-[10px] text-emerald-400 font-bold mr-1">변경:</span>
                                        {c.after || '없음'}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </td>

                        {/* IP Address */}
                        <td className="px-4 py-3.5 text-right font-mono text-[11px] text-gray-400 whitespace-nowrap">
                          {log.ipAddress || '-'}
                        </td>
                      </tr>
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {total > 0 && (
          <div className="px-4 py-3.5 bg-white/[0.02] border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400">
            <div>
              총 <strong className="text-white">{total.toLocaleString()}</strong>건 중{' '}
              <strong className="text-white">{((page - 1) * limit + 1).toLocaleString()}</strong> -{' '}
              <strong className="text-white">{Math.min(page * limit, total).toLocaleString()}</strong>건 표시
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft size={13} />
                <span>이전</span>
              </button>
              <span className="px-3 py-1 font-bold text-white tabular-nums">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>다음</span>
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
