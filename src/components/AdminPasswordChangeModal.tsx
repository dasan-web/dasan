'use client';

import React, { useState, useEffect } from 'react';
import { KeyRound, ShieldAlert, CheckCircle2, Eye, EyeOff, Lock, X, Clock } from 'lucide-react';

interface AdminPasswordChangeModalProps {
  open: boolean;
  mode: 'initial' | 'expired' | 'manual';
  username?: string;
  userName?: string;
  daysSinceChange?: number;
  initialCurrentPassword?: string;
  onSuccess: () => void;
  onClose: () => void;
}

export default function AdminPasswordChangeModal({
  open,
  mode,
  username,
  userName,
  daysSinceChange = 180,
  initialCurrentPassword = '',
  onSuccess,
  onClose,
}: AdminPasswordChangeModalProps) {
  const [currentPassword, setCurrentPassword] = useState(initialCurrentPassword);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (open) {
      setCurrentPassword(initialCurrentPassword);
      setNewPassword('');
      setConfirmPassword('');
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
      setError('');
      setSuccessMsg('');
      setSubmitting(false);
    }
  }, [open, initialCurrentPassword]);

  if (!open) return null;

  const isInitial = mode === 'initial';
  const isExpired = mode === 'expired';
  const isPromptMode = isInitial || isExpired;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!currentPassword.trim()) {
      setError('현재 비밀번호를 입력해 주세요.');
      return;
    }
    if (newPassword.length < 8 || !/[a-zA-Z]/.test(newPassword) || !/[0-9]/.test(newPassword) || !/[^a-zA-Z0-9\s]/.test(newPassword)) {
      setError('새 비밀번호는 영문, 숫자, 특수문자를 모두 포함하여 8자 이상이어야 합니다.');
      return;
    }
    if (newPassword === currentPassword) {
      setError('현재 비밀번호와 다른 새 비밀번호를 입력해 주세요.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('새 비밀번호와 비밀번호 확인이 일치하지 않습니다.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/management/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || '비밀번호 변경에 실패했습니다.');
        return;
      }

      setSuccessMsg('비밀번호가 안전하게 변경되었습니다.');
      setTimeout(() => {
        onSuccess();
      }, 700);
    } catch (err) {
      console.error(err);
      setError('서버 통신 중 오류가 발생했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-md px-4 py-6">
      <div className="w-full max-w-md bg-[#0a1120] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Top accent glow bar */}
        <div
          className={`absolute top-0 left-8 right-8 h-[2px] bg-gradient-to-r from-transparent ${
            isPromptMode ? 'via-amber-400' : 'via-brand-green'
          } to-transparent`}
        />

        {/* Close button (manual mode only; initial/expired prompts use explicit button below) */}
        {!isPromptMode && (
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="absolute top-5 right-5 text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        )}

        {/* Header */}
        <div className="text-center space-y-3 mb-6">
          <div
            className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl border ${
              isPromptMode
                ? 'bg-amber-500/15 border-amber-400/35 text-amber-300'
                : 'bg-brand-green/15 border-brand-green/35 text-brand-green'
            }`}
          >
            {isExpired ? <Clock size={26} /> : isInitial ? <ShieldAlert size={26} /> : <KeyRound size={24} />}
          </div>
          <div className="space-y-1.5">
            <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
              {isInitial
                ? '초기 임시비밀번호 변경 안내'
                : isExpired
                ? '비밀번호 변경 안내 (180일 경과)'
                : '비밀번호 변경'}
            </h3>
            {isInitial ? (
              <p className="text-xs sm:text-[13px] text-gray-300 leading-relaxed break-keep">
                {userName ? (
                  <>
                    <strong className="text-white">{userName}</strong>
                    {username ? <span className="text-gray-400"> ({username})</span> : null} 계정은
                    <br />
                  </>
                ) : null}
                <strong className="text-amber-300">
                  초기 임시비밀번호이니 꼭 변경 후 사용하시기 바랍니다.
                </strong>
                <br />
                <span className="text-gray-400 text-[11px]">
                  아래 입력란에서 영문·숫자·특수문자 조합 8자 이상의 새 비밀번호로 직접 변경해 주세요.
                </span>
              </p>
            ) : isExpired ? (
              <p className="text-xs text-gray-300 leading-relaxed break-keep">
                {userName ? (
                  <>
                    <strong className="text-white">{userName}</strong>
                    {username ? <span className="text-gray-400"> ({username})</span> : null} 계정의
                    비밀번호를 변경한 지{' '}
                    <strong className="text-amber-300">{daysSinceChange}일</strong>이 경과했습니다.
                    <br />
                    안전한 계정 보호를 위해 180일마다 새 비밀번호로 변경해 주세요.
                  </>
                ) : (
                  <>
                    비밀번호를 변경한 지 <strong className="text-amber-300">{daysSinceChange}일</strong>이
                    경과했습니다. 안전한 계정 보호를 위해 비밀번호를 변경해 주세요.
                  </>
                )}
              </p>
            ) : (
              <p className="text-xs text-gray-400">
                영문·숫자·특수문자 조합 8자 이상의 안전한 새 비밀번호로 변경해 주세요.
              </p>
            )}
          </div>
        </div>

        {/* Error / Success banners */}
        {error && (
          <div className="mb-4 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold py-3 px-4 rounded-xl flex items-center gap-2">
            <ShieldAlert size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {successMsg && (
          <div className="mb-4 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold py-3 px-4 rounded-xl flex items-center gap-2">
            <CheckCircle2 size={14} className="shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-gray-400 block">현재 비밀번호</label>
            <div className="relative flex items-center border border-white/10 rounded-xl bg-white/[0.03] focus-within:border-brand-green transition-colors">
              <span className="pl-3.5 text-gray-500">
                <Lock size={14} />
              </span>
              <input
                type={showCurrent ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="현재 비밀번호를 입력하세요"
                className="w-full bg-transparent outline-none px-3 py-3 text-xs sm:text-sm text-white placeholder-gray-500"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                className="pr-3.5 text-gray-500 hover:text-gray-200 cursor-pointer"
                tabIndex={-1}
              >
                {showCurrent ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-gray-400 block">
              새 비밀번호 <span className="text-gray-500 font-normal">(영문·숫자·특수문자 조합 8자 이상)</span>
            </label>
            <div className="relative flex items-center border border-white/10 rounded-xl bg-white/[0.03] focus-within:border-brand-green transition-colors">
              <span className="pl-3.5 text-gray-500">
                <Lock size={14} />
              </span>
              <input
                type={showNew ? 'text' : 'password'}
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="새 비밀번호를 입력하세요 (8자 이상)"
                className="w-full bg-transparent outline-none px-3 py-3 text-xs sm:text-sm text-white placeholder-gray-500"
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                className="pr-3.5 text-gray-500 hover:text-gray-200 cursor-pointer"
                tabIndex={-1}
              >
                {showNew ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-gray-400 block">새 비밀번호 확인</label>
            <div className="relative flex items-center border border-white/10 rounded-xl bg-white/[0.03] focus-within:border-brand-green transition-colors">
              <span className="pl-3.5 text-gray-500">
                <Lock size={14} />
              </span>
              <input
                type={showConfirm ? 'text' : 'password'}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="새 비밀번호를 다시 입력하세요"
                className="w-full bg-transparent outline-none px-3 py-3 text-xs sm:text-sm text-white placeholder-gray-500"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                className="pr-3.5 text-gray-500 hover:text-gray-200 cursor-pointer"
                tabIndex={-1}
              >
                {showConfirm ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="sm:flex-1 py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:opacity-50"
            >
              {isPromptMode ? '다음에 변경하기' : '취소'}
            </button>
            <button
              type="submit"
              disabled={submitting || Boolean(successMsg)}
              className="sm:flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-brand-green to-brand-green-dark hover:from-brand-green-dark hover:to-brand-green text-white text-xs sm:text-sm font-extrabold transition-all shadow-lg shadow-brand-green/20 cursor-pointer disabled:opacity-50"
            >
              {submitting ? '변경 처리 중...' : '비밀번호 변경하기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
