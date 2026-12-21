'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Download,
  HardDrive,
  Clock,
  Save,
  Play,
  Trash2,
  RefreshCw,
  FolderOpen,
  CheckCircle2,
  ShieldAlert,
  Mail,
  FileText,
} from 'lucide-react';

interface AutoBackupSchedule {
  enabled: boolean;
  hour: number;
  minute: number;
  retentionDays: number;
  includeUploads: boolean;
  notifyEnabled: boolean;
  notifyEmail: string;
}

interface ServerBackupFile {
  fileName: string;
  sizeBytes: number;
  createdAtMs: number;
  formattedTime: string;
  kind: 'auto' | 'manual' | 'sql';
}

interface AdminBackupSettingsViewProps {
  backupLogs: any[];
  onRefreshLogs: () => void;
}

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '-';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AdminBackupSettingsView({
  backupLogs,
  onRefreshLogs,
}: AdminBackupSettingsViewProps) {
  const [schedule, setSchedule] = useState<AutoBackupSchedule>({
    enabled: true,
    hour: 3,
    minute: 0,
    retentionDays: 7,
    includeUploads: true,
    notifyEnabled: true,
    notifyEmail: 'jssong@dspharm.com',
  });
  const [files, setFiles] = useState<ServerBackupFile[]>([]);
  const [logLines, setLogLines] = useState<string[]>([]);
  const [hostPathHint, setHostPathHint] = useState('/home/dspharm/DASAN_Backups');
  const [sourcePathHint, setSourcePathHint] = useState('/home/dspharm/DASAN');
  const [isLinuxServer, setIsLinuxServer] = useState<boolean>(true);
  const [loading, setLoading] = useState(false);
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [runningBackup, setRunningBackup] = useState(false);
  const [deletingFile, setDeletingFile] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const fetchAutoBackupState = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/backup/auto', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data.schedule) setSchedule(data.schedule);
        if (Array.isArray(data.files)) setFiles(data.files);
        if (Array.isArray(data.logLines)) setLogLines(data.logLines);
        if (data.hostPathHint) setHostPathHint(data.hostPathHint);
        if (data.sourcePathHint) setSourcePathHint(data.sourcePathHint);
        if (typeof data.isLinuxServer === 'boolean') setIsLinuxServer(data.isLinuxServer);
      }
    } catch (err) {
      console.error('Failed to load auto-backup state:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAutoBackupState();
  }, [fetchAutoBackupState]);

  const handleSaveSchedule = async () => {
    setSavingSchedule(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/backup/auto', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(schedule),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        if (data.schedule) setSchedule(data.schedule);
        setStatusMessage({
          type: 'ok',
          text: `자동 백업 설정이 저장되었습니다. (${
            schedule.enabled
              ? `매일 ${String(schedule.hour).padStart(2, '0')}:${String(schedule.minute).padStart(2, '0')} KST · ${schedule.retentionDays}일 보관 후 자동 삭제${
                  schedule.notifyEnabled ? ` · 결과 메일(${schedule.notifyEmail})` : ''
                }`
              : '자동 백업 비활성화'
          })`,
        });
      } else {
        setStatusMessage({ type: 'err', text: data.error || '설정 저장에 실패했습니다.' });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ type: 'err', text: '서버 통신 중 오류가 발생했습니다.' });
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleRunServerBackupNow = async () => {
    setRunningBackup(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/backup/auto', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (Array.isArray(data.logLines)) setLogLines(data.logLines);
      if (res.ok) {
        if (Array.isArray(data.files)) setFiles(data.files);
        const savedName = data.result?.fileName || '';
        const savedSize = data.result?.sizeBytes ? formatFileSize(data.result.sizeBytes) : '';
        const mailNote = data.result?.emailSent
          ? ` · 알림 메일 발송 완료(${schedule.notifyEmail})`
          : schedule.notifyEnabled && data.result?.emailError
          ? ` · 메일 발송 실패(${data.result.emailError})`
          : '';
        setStatusMessage({
          type: 'ok',
          text: `리눅스 서버에 백업 저장 완료: ${savedName}${savedSize ? ` (${savedSize})` : ''}${mailNote}`,
        });
        onRefreshLogs();
      } else {
        setStatusMessage({ type: 'err', text: data.error || '서버 백업 실행에 실패했습니다.' });
        onRefreshLogs();
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ type: 'err', text: '백업 실행 중 오류가 발생했습니다.' });
    } finally {
      setRunningBackup(false);
    }
  };

  const handleDeleteFile = async (fileName: string) => {
    if (!confirm(`리눅스 서버에 저장된 백업 파일 "${fileName}"을(를) 삭제하시겠습니까?`)) return;
    setDeletingFile(fileName);
    setStatusMessage(null);
    try {
      const res = await fetch(`/api/backup/auto?file=${encodeURIComponent(fileName)}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        if (Array.isArray(data.files)) setFiles(data.files);
        setStatusMessage({ type: 'ok', text: `백업 파일(${fileName})을 삭제했습니다.` });
      } else {
        setStatusMessage({ type: 'err', text: data.error || '파일 삭제에 실패했습니다.' });
      }
    } catch (err) {
      console.error(err);
      setStatusMessage({ type: 'err', text: '파일 삭제 중 오류가 발생했습니다.' });
    } finally {
      setDeletingFile(null);
    }
  };

  const hourStr = String(schedule.hour).padStart(2, '0');
  const minStr = String(schedule.minute).padStart(2, '0');

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      {statusMessage && (
        <div
          className={`rounded-xl px-4 py-3 text-xs font-bold flex items-center gap-2 border ${
            statusMessage.type === 'ok'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          {statusMessage.type === 'ok' ? (
            <CheckCircle2 size={15} className="shrink-0" />
          ) : (
            <ShieldAlert size={15} className="shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* 1. Daily Automatic Linux Server Backup Settings */}
      <div className="bg-[#0a1120]/65 border border-white/10 rounded-2xl p-6 shadow-2xl backdrop-blur-md space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <HardDrive size={16} className="text-brand-green" />
              <span>매일 자동 전체 백업 설정 (DASAN 전체 폴더 + DB → 리눅스 서버 직접 저장)</span>
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              로컬 PC에는 저장하지 않고, 리눅스 서버의 <code className="text-gray-300 font-mono">{sourcePathHint}</code> 전체 데이터와 DB(SQL+JSON)를 매일 <code className="text-gray-300 font-mono">{hostPathHint}</code>에 자동 저장합니다. (7일 경과 시 자동 삭제 · 성공/실패 메일 알림)
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black border shrink-0 self-start sm:self-center ${
              schedule.enabled
                ? 'bg-brand-green/15 text-brand-green border-brand-green/30'
                : 'bg-white/5 text-gray-400 border-white/10'
            }`}
          >
            <Clock size={12} />
            <span>
              {schedule.enabled ? `매일 ${hourStr}:${minStr} (KST) 자동 저장` : '자동 백업 중지됨'}
            </span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Enable Toggle */}
          <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4 flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-white block">매일 자동 백업</span>
              <span className="text-[11px] text-gray-400">서버 내장 스케줄러</span>
            </div>
            <button
              type="button"
              onClick={() => setSchedule((prev) => ({ ...prev, enabled: !prev.enabled }))}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                schedule.enabled ? 'bg-brand-green' : 'bg-gray-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  schedule.enabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Schedule Time (KST) */}
          <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4 space-y-1.5">
            <label className="text-xs font-bold text-white block">실행 시각 (한국시간 KST)</label>
            <div className="flex items-center gap-2">
              <select
                value={schedule.hour}
                onChange={(e) => setSchedule((prev) => ({ ...prev, hour: Number(e.target.value) }))}
                className="flex-1 bg-[#0f172a] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-brand-green"
              >
                {Array.from({ length: 24 }, (_, h) => (
                  <option key={h} value={h}>
                    {String(h).padStart(2, '0')}시
                  </option>
                ))}
              </select>
              <select
                value={schedule.minute}
                onChange={(e) => setSchedule((prev) => ({ ...prev, minute: Number(e.target.value) }))}
                className="flex-1 bg-[#0f172a] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-brand-green"
              >
                {[0, 10, 20, 30, 40, 50].map((m) => (
                  <option key={m} value={m}>
                    {String(m).padStart(2, '0')}분
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Retention Days */}
          <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4 space-y-1.5">
            <label className="text-xs font-bold text-white block">보관 기간 (경과 시 자동 삭제)</label>
            <select
              value={schedule.retentionDays}
              onChange={(e) =>
                setSchedule((prev) => ({ ...prev, retentionDays: Number(e.target.value) }))
              }
              className="w-full bg-[#0f172a] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-brand-green"
            >
              <option value={7}>최근 7일 보관 후 자동 삭제 (기본)</option>
              <option value={14}>최근 14일 보관 후 자동 삭제</option>
              <option value={30}>최근 30일 보관 후 자동 삭제</option>
              <option value={60}>최근 60일 보관 후 자동 삭제</option>
              <option value={90}>최근 90일 보관 후 자동 삭제</option>
            </select>
          </div>

          {/* Include Full DASAN Folder Toggle */}
          <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4 flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-white block">DASAN 전체 폴더 포함</span>
              <span className="text-[11px] text-gray-400">DB + DASAN 전체 데이터</span>
            </div>
            <button
              type="button"
              onClick={() =>
                setSchedule((prev) => ({ ...prev, includeUploads: !prev.includeUploads }))
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                schedule.includeUploads ? 'bg-brand-green' : 'bg-gray-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  schedule.includeUploads ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Daily Email Notification Setting */}
        <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-brand-green/15 border border-brand-green/25 text-brand-green flex items-center justify-center shrink-0">
              <Mail size={16} />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">백업 성공 · 실패 매일 메일 알림</span>
              <span className="text-[11px] text-gray-400">
                백업 완료 또는 오류 발생 시 아래 이메일로 결과 리포트를 즉시 발송합니다.
              </span>
            </div>
          </div>
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 w-full md:w-auto">
            <input
              type="text"
              value={schedule.notifyEmail}
              onChange={(e) => setSchedule((prev) => ({ ...prev, notifyEmail: e.target.value }))}
              placeholder="jssong@dspharm.com"
              className="flex-1 md:w-64 bg-[#0f172a] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-gray-500 outline-none focus:border-brand-green font-mono"
            />
            <button
              type="button"
              onClick={() =>
                setSchedule((prev) => ({ ...prev, notifyEnabled: !prev.notifyEnabled }))
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                schedule.notifyEnabled ? 'bg-brand-green' : 'bg-gray-700'
              }`}
              title={schedule.notifyEnabled ? '메일 알림 켜짐' : '메일 알림 꺼짐'}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  schedule.notifyEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {!isLinuxServer && (
          <div className="rounded-xl px-4 py-3 text-xs font-medium bg-amber-500/10 border border-amber-500/30 text-amber-200 leading-relaxed">
            현재 <strong>로컬 Windows PC 개발 환경</strong>입니다. 로컬 PC에는 백업 파일을 저장하지 않도록 차단되어 있으며,{' '}
            <code className="font-mono text-amber-100">deploy_admin.bat</code>으로 리눅스 서버(<code className="font-mono text-amber-100">192.168.20.85</code>)에 배포된 관리자 페이지에서{' '}
            <code className="font-mono text-amber-100">{hostPathHint}</code> 경로로 매일 자동·수동 직접 저장됩니다. (스케줄·알림 이메일 설정 저장은 지금도 가능합니다.)
          </div>
        )}

        {/* Linux Server Storage Path + Action Buttons */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-white/10">
          <div className="flex items-center gap-2 text-xs text-gray-400 flex-wrap">
            <FolderOpen size={14} className="text-brand-green shrink-0" />
            <span>백업 대상:</span>
            <code className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-gray-200 font-mono text-[11px]">
              {sourcePathHint} + DB
            </code>
            <span className="text-gray-500">→</span>
            <span>리눅스 저장 경로:</span>
            <code className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-brand-green font-mono text-[11px]">
              {hostPathHint}
            </code>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={savingSchedule}
              onClick={handleSaveSchedule}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-green hover:bg-brand-green-dark text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 shadow-md shadow-brand-green/15"
            >
              <Save size={14} />
              <span>{savingSchedule ? '저장 중...' : '자동 백업 설정 저장'}</span>
            </button>

            <button
              type="button"
              disabled={runningBackup || !isLinuxServer}
              onClick={handleRunServerBackupNow}
              title={!isLinuxServer ? '리눅스 서버 배포 환경에서만 실행됩니다 (로컬 PC 저장 차단)' : ''}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-sky-900/20"
            >
              <Play size={13} />
              <span>{runningBackup ? '리눅스 서버 전체 백업 중...' : '지금 리눅스 서버에 전체 백업 저장'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Saved Backup Files on Linux Server */}
      <div className="bg-[#0a1120]/65 border border-white/10 rounded-2xl p-6 shadow-2xl backdrop-blur-md space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h4 className="text-white font-bold text-sm">
              리눅스 서버에 저장된 백업 파일 ({files.length}개 · {schedule.retentionDays}일 자동 보관)
            </h4>
            <p className="text-[11px] text-gray-400 mt-0.5">
              매일 자동 생성된 백업 및 수동 서버 백업 파일을 확인·다운로드·삭제할 수 있으며, {schedule.retentionDays}일 경과 파일은 다음 백업 시 자동 정리됩니다.
            </p>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              fetchAutoBackupState();
              onRefreshLogs();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            <span>새로고침</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className="text-gray-400 bg-white/5 border-b border-white/10">
              <tr>
                <th className="px-4 py-3 font-semibold rounded-tl-lg">파일명</th>
                <th className="px-4 py-3 font-semibold">구분</th>
                <th className="px-4 py-3 font-semibold">용량</th>
                <th className="px-4 py-3 font-semibold">저장 일시 (KST)</th>
                <th className="px-4 py-3 font-semibold text-right rounded-tr-lg">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {files.length > 0 ? (
                files.map((file) => (
                  <tr key={file.fileName} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 font-mono text-gray-100">{file.fileName}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {file.kind === 'auto' ? (
                        <span className="px-2 py-0.5 bg-brand-green/20 text-brand-green border border-brand-green/30 rounded text-[11px] font-bold">
                          매일 자동 백업
                        </span>
                      ) : file.kind === 'sql' ? (
                        <span className="px-2 py-0.5 bg-slate-500/20 text-slate-300 border border-slate-500/30 rounded text-[11px] font-bold">
                          SQL 덤프
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-sky-500/20 text-sky-300 border border-sky-500/30 rounded text-[11px] font-bold">
                          수동 서버 백업
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                      {formatFileSize(file.sizeBytes)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap tabular-nums text-gray-400">
                      {file.formattedTime}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={`/api/backup/auto?download=${encodeURIComponent(file.fileName)}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-green/15 hover:bg-brand-green text-brand-green hover:text-white border border-brand-green/30 text-[11px] font-bold transition-colors"
                        >
                          <Download size={12} />
                          <span>다운로드</span>
                        </a>
                        <button
                          type="button"
                          disabled={deletingFile === file.fileName}
                          onClick={() => handleDeleteFile(file.fileName)}
                          className="inline-flex items-center p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-gray-400 hover:text-rose-300 border border-white/10 transition-colors cursor-pointer disabled:opacity-40"
                          title="파일 삭제"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    {isLinuxServer
                      ? "저장된 백업 파일이 아직 없습니다. 상단의 '지금 리눅스 서버에 전체 백업 저장' 버튼으로 바로 확인해 보실 수 있습니다."
                      : `로컬 PC에는 백업 파일을 저장하지 않습니다. 리눅스 서버(${hostPathHint})에 배포된 관리자 페이지에서 저장된 전체 백업 목록을 확인할 수 있습니다.`}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Linux Server Backup Log File Viewer (backup.log) */}
      <div className="bg-[#0a1120]/65 border border-white/10 rounded-2xl p-6 shadow-2xl backdrop-blur-md space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="text-white font-bold text-sm flex items-center gap-2">
              <FileText size={15} className="text-brand-green" />
              <span>리눅스 서버 백업 로그 파일 (backup.log)</span>
            </h4>
            <p className="text-[11px] text-gray-400 mt-0.5">
              저장 위치: <code className="text-gray-300 font-mono">{hostPathHint}/backup.log</code> (백업 파일이 7일 후 삭제되어도 실행 로그는 계속 남습니다)
            </p>
          </div>
          {logLines.length > 0 && (
            <a
              href="/api/backup/auto?download=backup.log"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 text-xs font-bold shrink-0 self-start sm:self-center"
            >
              <Download size={12} />
              <span>backup.log 다운로드</span>
            </a>
          )}
        </div>

        <div className="bg-black/50 border border-white/10 rounded-xl p-3.5 max-h-56 overflow-y-auto font-mono text-[11px] space-y-1">
          {logLines.length > 0 ? (
            logLines.map((line, idx) => {
              const isFail = line.includes('[FAILED]');
              const isSuccess = line.includes('[SUCCESS]');
              return (
                <div
                  key={idx}
                  className={`leading-relaxed break-all ${
                    isFail ? 'text-rose-300' : isSuccess ? 'text-emerald-300/95' : 'text-gray-300'
                  }`}
                >
                  {line}
                </div>
              );
            })
          ) : (
            <div className="text-gray-500 py-4 text-center font-sans text-xs">
              아직 기록된 서버 로그가 없습니다. 백업 실행 시 성공·실패 및 메일 발송 내역이 자동 기록됩니다.
            </div>
          )}
        </div>
      </div>

      {/* 4. Direct Browser Download Backup */}
      <div className="bg-[#0a1120]/65 border border-white/10 rounded-2xl p-6 shadow-2xl backdrop-blur-md space-y-4">
        <h4 className="text-white font-bold text-sm">내 PC로 즉시 백업 다운로드</h4>
        <p className="text-gray-400 text-xs leading-relaxed">
          리눅스 서버 자동 백업과 별개로, 현재 시점의 데이터베이스 및 첨부파일을 내 PC로 직접 다운로드할 수 있습니다.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              window.location.href = `/api/backup?type=full&t=${Date.now()}`;
            }}
            className="inline-flex items-center space-x-2 bg-brand-green hover:bg-brand-green-dark text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-colors cursor-pointer shadow-md shadow-brand-green/20"
          >
            <Download size={14} />
            <span>전체 백업 PC 다운로드 (데이터 + 첨부파일 .zip)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              window.location.href = `/api/backup?type=db_only&t=${Date.now()}`;
            }}
            className="inline-flex items-center space-x-2 bg-gray-700 hover:bg-gray-600 border border-gray-600 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-colors cursor-pointer shadow-sm"
          >
            <Download size={14} />
            <span>DB 파일만 PC 다운로드 (.zip)</span>
          </button>
        </div>
      </div>

      {/* 5. Recent Backup History Logs (DB backup_logs) */}
      <div className="bg-[#0a1120]/65 border border-white/10 rounded-2xl p-6 shadow-2xl backdrop-blur-md space-y-4">
        <h4 className="text-white font-bold text-sm">최근 백업 실행 로그 (DB 이력)</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className="text-gray-400 bg-white/5 border-b border-white/10">
              <tr>
                <th className="px-4 py-3 font-semibold rounded-tl-lg">일시</th>
                <th className="px-4 py-3 font-semibold">실행 주체</th>
                <th className="px-4 py-3 font-semibold">백업 종류</th>
                <th className="px-4 py-3 font-semibold">결과</th>
                <th className="px-4 py-3 font-semibold">메일 알림</th>
                <th className="px-4 py-3 font-semibold rounded-tr-lg">파일 / 상세 내용</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {backupLogs.length > 0 ? (
                backupLogs.map((log: any, idx: number) => {
                  const isFailed = log.status === 'failed';
                  return (
                    <tr key={idx} className="hover:bg-white/5 transition-colors align-top">
                      <td className="px-4 py-3 whitespace-nowrap">
                        {new Date(log.created_at).toLocaleString('ko-KR')}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {log.name} ({log.username})
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {log.type === 'auto_daily' ? (
                          <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded text-[11px] font-bold">
                            매일 자동 백업
                          </span>
                        ) : log.type === 'server_manual' ? (
                          <span className="px-2 py-0.5 bg-sky-500/20 text-sky-300 border border-sky-500/30 rounded text-[11px] font-bold">
                            수동 서버 백업
                          </span>
                        ) : log.type === 'full' ? (
                          <span className="px-2 py-0.5 bg-brand-green/20 text-brand-green rounded text-[11px] font-bold">
                            전체 백업 (PC)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded text-[11px] font-bold">
                            DB 전용 백업 (PC)
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {isFailed ? (
                          <span className="px-2 py-0.5 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded text-[11px] font-bold">
                            실패
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 rounded text-[11px] font-bold">
                            성공
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {Number(log.email_sent) === 1 ? (
                          <span className="px-2 py-0.5 bg-cyan-500/15 text-cyan-300 border border-cyan-500/25 rounded text-[11px] font-bold">
                            발송 완료
                          </span>
                        ) : (
                          <span className="text-gray-500">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-300 max-w-md">
                        {log.file_name && (
                          <div className="font-mono text-[11px] text-gray-200 break-all">
                            {log.file_name}
                          </div>
                        )}
                        {log.message && (
                          <div className={`text-[11px] mt-0.5 break-words ${isFailed ? 'text-rose-300' : 'text-gray-400'}`}>
                            {log.message}
                          </div>
                        )}
                        {!log.file_name && !log.message && (
                          <span className="text-gray-500 text-[11px]">
                            {log.ip_address === '::1' ? '127.0.0.1' : log.ip_address}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    백업 기록이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
