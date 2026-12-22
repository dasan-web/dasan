'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Mail, FileText, Calendar, CheckCircle2, RefreshCw, Paperclip, ShieldCheck, Lock, Hash } from 'lucide-react';
import { navigationData } from '@/lib/navigation';
import SubmenuTabBar from '@/components/SubmenuTabBar';
import { sanitizeUrl } from '@/lib/sanitize';

interface InquiryItem {
  id: number;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  content: string;
  file_url?: string;
  file_name?: string;
  created_at: string;
}

export default function InquiryCheckPage() {
  const [lookupMode, setLookupMode] = useState<'email' | 'anonymous'>('email');
  const [email, setEmail] = useState('');
  const [inquiryId, setInquiryId] = useState('');
  const [password, setPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verifyNotice, setVerifyNotice] = useState('');
  const [timer, setTimer] = useState(0);

  const [loading, setLoading] = useState(false);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const isAnonymous = lookupMode === 'anonymous';

  useEffect(() => {
    if (timer <= 0) return;
    const interval = setInterval(() => {
      setTimer((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const fetchInquiries = async (targetEmail: string) => {
    setLoading(true);
    setError('');
    setSearched(true);
    setExpandedId(null);

    try {
      const url = `/api/inquiries?email=${encodeURIComponent(targetEmail.trim())}`;
      const res = await fetch(url);
      const data = await res.json();

      if (res.ok) {
        setInquiries(data);
      } else {
        if (data.requiresVerification) {
          setIsEmailVerified(false);
        }
        throw new Error(data.error || '조회 중 오류가 발생했습니다.');
      }
    } catch (err: any) {
      setError(err.message || '문의 내역을 가져오는 데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnonymousInquiry = async (targetInquiryId: string, targetPassword: string) => {
    setLoading(true);
    setError('');
    setSearched(true);
    setExpandedId(null);

    try {
      const res = await fetch('/api/inquiries/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inquiryId: targetInquiryId.trim(),
          password: targetPassword,
        }),
      });
      const data = await res.json();

      if (res.ok) {
        setInquiries(data);
      } else {
        setInquiries([]);
        throw new Error(data.error || '조회 중 오류가 발생했습니다.');
      }
    } catch (err: any) {
      setError(err.message || '익명 문의 내역을 가져오는 데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendCode = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('유효한 이메일 주소를 입력해 주세요.');
      return;
    }

    setVerifying(true);
    setError('');
    setVerifyNotice('');

    try {
      const res = await fetch('/api/auth/send-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setCodeSent(true);
        setTimer(300);
        setVerifyNotice('인증번호가 이메일로 발송되었습니다. 메일함을 확인해 주세요.');
      } else {
        setError(data.error || '인증번호 발송에 실패했습니다.');
      }
    } catch {
      setError('네트워크 오류가 발생했습니다.');
    } finally {
      setVerifying(false);
    }
  };

  const handleVerifyAndSearch = async () => {
    if (!verificationCode.trim()) {
      setError('인증번호 6자리를 입력해 주세요.');
      return;
    }

    setVerifying(true);
    setError('');

    try {
      const res = await fetch('/api/auth/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), code: verificationCode.trim() }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setIsEmailVerified(true);
        setTimer(0);
        setVerifyNotice('이메일 인증이 완료되었습니다.');
        await fetchInquiries(email.trim());
      } else {
        setError(data.error || '인증번호가 올바르지 않습니다.');
      }
    } catch {
      setError('인증 처리 중 네트워크 오류가 발생했습니다.');
    } finally {
      setVerifying(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isAnonymous) {
      if (!inquiryId.trim() || !password) {
        setError('익명 부패신고 조회를 위해 접수번호와 비밀번호를 모두 입력해 주세요.');
        return;
      }
      await fetchAnonymousInquiry(inquiryId, password);
      return;
    }

    if (!email.trim()) return;

    if (!isEmailVerified) {
      await handleSendCode();
      return;
    }

    await fetchInquiries(email.trim());
  };

  const currentPath = '/contact/inquiry/check';
  const activeTitle = '문의 확인';
  const activeMajor = '고객센터';
  const grandContact = navigationData.find((g) => g.name === 'Connect');
  const activeMajorObj = grandContact?.majors.find((m) => m.name === activeMajor) || null;

  const formatTimer = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <div className="relative bg-white py-16 md:py-24 min-h-screen">
      <div className="relative z-10 w-full px-6 md:px-16 lg:px-24 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          <aside className="lg:col-span-1 pr-6 border-r border-gray-100 hidden space-y-8">
            <div>
              <div className="mb-6">
                <h3 className="text-2xl font-black text-brand-green tracking-tight pb-2 border-b-2 border-brand-green inline-block">
                  {grandContact?.name}
                </h3>
              </div>
              <nav className="space-y-6">
                {grandContact?.majors.map((major) => (
                  <div key={major.name} className="space-y-2 mt-5 first:mt-0">
                    {grandContact.majors.length > 1 && (
                      <h4 className="text-[12px] font-bold tracking-wider text-gray-400 uppercase">
                        {major.name}
                      </h4>
                    )}
                    <ul className="space-y-1.5">
                      {major.subMenus.map((sub) => {
                        const isActive = currentPath === sub.link;
                        return (
                          <li key={sub.name}>
                            <Link
                              href={sub.link}
                              className={`group flex items-center py-2 text-[15px] transition-all duration-200 ${
                                isActive
                                  ? 'text-brand-green font-black'
                                  : 'text-gray-500 hover:text-brand-green font-semibold hover:translate-x-0.5'
                              }`}
                            >
                              <span
                                className={`mr-2 h-1.5 rounded-full bg-brand-green transition-all duration-300 ${
                                  isActive ? 'w-1.5 opacity-100' : 'w-0 opacity-0 group-hover:w-1 group-hover:opacity-50'
                                }`}
                              />
                              {sub.name}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </nav>
            </div>
          </aside>

          <div className="lg:col-span-5 space-y-8 flex flex-col items-center w-full">
            <div className="pb-8 w-full text-center flex flex-col items-center">
              <div className="flex items-center justify-center space-x-2 text-xs font-bold uppercase tracking-widest text-brand-green mb-3">
                <span>{grandContact?.name}</span>
                <span className="text-gray-300">/</span>
                <span className="text-gray-400">{activeMajor}</span>
              </div>

              <h1 className="text-3xl md:text-4xl font-black text-brand-blue tracking-tight text-center mb-6">{activeTitle}</h1>

              <SubmenuTabBar subMenus={activeMajorObj?.subMenus || []} currentPath={currentPath} />
            </div>

            <div className="min-h-[550px] space-y-8 w-full max-w-5xl flex flex-col items-center">
              <div className="text-center w-full max-w-4xl">
                <p className="text-sm text-gray-500 leading-relaxed break-keep">
                  {isAnonymous
                    ? '부패신고(익명) 접수 시 발급된 접수번호와 설정하신 비밀번호를 입력하여 안전하게 제보 내역을 조회하실 수 있습니다.'
                    : '개인정보 보호를 위해 문의 접수 시 입력하셨던 이메일로 인증번호를 확인한 뒤 접수된 문의 내역을 안전하게 조회하실 수 있습니다.'}
                </p>
              </div>

              <div className="inline-flex rounded-full border border-gray-200 bg-gray-50 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setLookupMode('email');
                    setSearched(false);
                    setError('');
                    setVerifyNotice('');
                    setInquiries([]);
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    !isAnonymous
                      ? 'bg-brand-green text-white shadow-2xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  이메일 문의 조회
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLookupMode('anonymous');
                    setSearched(false);
                    setError('');
                    setVerifyNotice('');
                    setInquiries([]);
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    isAnonymous
                      ? 'bg-brand-green text-white shadow-2xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  익명 부패신고 조회
                </button>
              </div>

              <form onSubmit={handleSearch} className="flex flex-col gap-3 w-full max-w-xl">
                {!isAnonymous && (
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Mail className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          if (nextVal.trim().toLowerCase() === 'anonymous@dspharm.com') {
                            setLookupMode('anonymous');
                            setEmail('');
                            setSearched(false);
                            setError('');
                            setVerifyNotice('');
                            return;
                          }
                          setEmail(nextVal);
                          setSearched(false);
                          setIsEmailVerified(false);
                          setCodeSent(false);
                          setVerificationCode('');
                          setVerifyNotice('');
                          setError('');
                        }}
                        placeholder="example@dspharm.com"
                        required
                        className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:border-gray-400 focus:ring-2 focus:ring-gray-200 text-sm text-brand-blue outline-none transition-all placeholder:text-gray-400"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading || verifying}
                      className="px-6 py-3 bg-brand-green hover:bg-brand-green/90 text-white font-bold rounded-lg text-sm shadow-sm hover:shadow transition-all flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                    >
                      {loading || verifying ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : isEmailVerified ? (
                        <>
                          <Search size={16} />
                          <span>조회하기</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck size={16} />
                          <span>{codeSent ? '인증번호 재발송' : '인증번호 받기'}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {!isAnonymous && codeSent && !isEmailVerified && (
                  <div className="flex flex-col sm:flex-row gap-3 mt-1">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, ''))}
                        placeholder="이메일로 받은 6자리 인증번호 입력"
                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-gray-400 focus:ring-2 focus:ring-gray-200 text-sm text-brand-blue outline-none transition-all placeholder:text-gray-400"
                      />
                      {timer > 0 && (
                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-rose-500">
                          {formatTimer(timer)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleVerifyAndSearch}
                      disabled={verifying || loading}
                      className="px-6 py-3 bg-brand-blue hover:bg-brand-blue/90 text-white font-bold rounded-lg text-sm shadow-sm transition-all flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                    >
                      {verifying || loading ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : (
                        <>
                          <Search size={16} />
                          <span>인증 후 조회</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {isAnonymous && (
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative sm:w-44">
                      <Hash className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                      <input
                        type="text"
                        inputMode="numeric"
                        value={inquiryId}
                        onChange={(e) => {
                          setInquiryId(e.target.value.replace(/[^0-9]/g, ''));
                          setSearched(false);
                          setError('');
                        }}
                        placeholder="접수번호 (예: 123)"
                        required
                        className="w-full pl-9 pr-3 py-3 rounded-lg border border-gray-200 focus:border-gray-400 focus:ring-2 focus:ring-gray-200 text-sm text-brand-blue outline-none transition-all placeholder:text-gray-400"
                      />
                    </div>
                    <div className="relative flex-1">
                      <Lock className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setSearched(false);
                          setError('');
                        }}
                        placeholder="익명 문의 조회용 비밀번호 입력"
                        required
                        className="w-full pl-9 pr-4 py-3 rounded-lg border border-gray-200 focus:border-gray-400 focus:ring-2 focus:ring-gray-200 text-sm text-brand-blue outline-none transition-all placeholder:text-gray-400"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-3 bg-brand-green hover:bg-brand-green/90 text-white font-bold rounded-lg text-sm shadow-sm hover:shadow transition-all flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                    >
                      {loading ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : (
                        <>
                          <Search size={16} />
                          <span>조회하기</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {verifyNotice && !error && (
                  <p className="text-xs text-emerald-700 font-semibold">{verifyNotice}</p>
                )}
                {error && !searched && (
                  <p className="text-xs text-rose-500 font-semibold">{error}</p>
                )}
              </form>

              {searched && (
                <div className="border-t border-gray-100 pt-8 w-full max-w-2xl">
                  {loading ? (
                    <div className="flex justify-center items-center py-10">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-brand-teal"></div>
                    </div>
                  ) : error ? (
                    <div className="text-center py-6 text-rose-500 text-sm">{error}</div>
                  ) : inquiries.length === 0 ? (
                    <div className="text-center py-12 text-gray-400 text-sm">
                      {isAnonymous
                        ? '입력하신 접수번호와 비밀번호에 해당하는 문의 내역이 없습니다.'
                        : `입력하신 이메일(${email})로 등록된 문의 내역이 없습니다.`}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <h2 className="text-sm font-bold text-brand-blue mb-4">조회 결과 (총 {inquiries.length}건)</h2>

                      <div className="divide-y divide-gray-100">
                        {inquiries.map((item) => {
                          const isExpanded = expandedId === item.id;
                          const dateObj = new Date(item.created_at);

                          return (
                            <div key={item.id} className="py-4 first:pt-0 last:pb-0">
                              <button
                                type="button"
                                onClick={() => setExpandedId(isExpanded ? null : item.id)}
                                className="w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-brand-gray-light/30 p-3 rounded-lg transition-colors"
                              >
                                <div className="flex items-start space-x-3">
                                  <span className="p-2 bg-brand-blue/5 text-brand-blue rounded-lg mt-0.5">
                                    <FileText size={18} />
                                  </span>
                                  <div>
                                    <div className="font-bold text-brand-blue text-sm hover:text-brand-teal">
                                      {item.subject}
                                    </div>
                                    <div className="flex items-center space-x-3 text-xs text-gray-400 mt-1">
                                      <span className="font-bold text-gray-500">접수번호 #{item.id}</span>
                                      <span>•</span>
                                      <span className="flex items-center space-x-1">
                                        <Calendar size={12} />
                                        <span>{dateObj.toLocaleDateString('ko-KR')}</span>
                                      </span>
                                      <span>•</span>
                                      <span>작성자: {item.name}</span>
                                    </div>
                                  </div>
                                </div>

                                <div>
                                  <span className="inline-flex items-center space-x-1 text-[11px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 px-2 py-0.5 rounded-full">
                                    <CheckCircle2 size={12} />
                                    <span>접수 완료</span>
                                  </span>
                                </div>
                              </button>

                              {isExpanded && (
                                <div className="mt-4 ml-14 p-5 bg-brand-gray-light/40 rounded-lg border border-gray-100 text-sm space-y-4 animate-fade-in-up">
                                  <div className="space-y-1">
                                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">문의 내용</span>
                                    <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{item.content}</p>
                                  </div>

                                  {(() => {
                                    const safeFileHref = sanitizeUrl(item.file_url, false);
                                    if (!safeFileHref) return null;
                                    return (
                                      <div className="pt-2">
                                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-1.5">첨부파일</span>
                                        <a
                                          href={safeFileHref}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-gray-300 text-black hover:bg-gray-50 hover:text-black hover:border-gray-400 text-xs font-semibold transition-colors shadow-2xs"
                                        >
                                          <Paperclip size={13} className="text-black" />
                                          <span className="truncate max-w-xs">{item.file_name || '첨부파일 보기'}</span>
                                        </a>
                                      </div>
                                    );
                                  })()}

                                  <div className="border-t border-gray-200/70 pt-4 space-y-1">
                                    <span className="text-[10px] text-brand-teal font-bold uppercase tracking-wider block">답변 정보</span>
                                    <div className="text-gray-500 italic text-xs">
                                      접수된 문의는 순차적으로 내부 담당자가 검토 중에 있습니다. 기재해 주신 이메일({item.email}) 또는 연락처로 회신을 드릴 예정입니다.
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
