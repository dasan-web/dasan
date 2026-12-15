'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Mail, FileText, Calendar, CheckCircle2, RefreshCw, ShieldCheck } from 'lucide-react';
import { navigationData } from '@/lib/navigation';
import SubmenuTabBar from '@/components/SubmenuTabBar';

interface InquiryItem {
  id: number;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  content: string;
  created_at: string;
}

export default function InquiryCheckPage() {
  const [email, setEmail] = useState('');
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

  const isAnonymous = email.trim().toLowerCase() === 'anonymous@dspharm.com';

  useEffect(() => {
    if (timer <= 0) return;
    const interval = setInterval(() => {
      setTimer((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const fetchInquiries = async (targetEmail: string, targetPassword?: string) => {
    setLoading(true);
    setError('');
    setSearched(true);
    setExpandedId(null);

    try {
      let url = `/api/inquiries?email=${encodeURIComponent(targetEmail.trim())}`;
      if (targetPassword) {
        url += `&password=${encodeURIComponent(targetPassword)}`;
      }

      const res = await fetch(url);
      const data = await res.json();

      if (res.ok) {
        setInquiries(data);
      } else {
        if (data.requiresVerification) {
          setIsEmailVerified(false);
        }
        throw new Error(data.error || 'An error occurred during lookup.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve inquiry history.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendCode = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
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
        setVerifyNotice('A 6-digit verification code has been sent to your email.');
      } else {
        setError(data.error || 'Failed to send verification code.');
      }
    } catch {
      setError('A network error occurred.');
    } finally {
      setVerifying(false);
    }
  };

  const handleVerifyAndSearch = async () => {
    if (!verificationCode.trim()) {
      setError('Please enter the 6-digit verification code.');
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
        setVerifyNotice('Email verified.');
        await fetchInquiries(email.trim());
      } else {
        setError(data.error || 'The verification code is incorrect.');
      }
    } catch {
      setError('A network error occurred during verification.');
    } finally {
      setVerifying(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    if (isAnonymous) {
      if (!password) {
        setError('Please enter your password for anonymous inquiry lookup.');
        return;
      }
      await fetchInquiries('anonymous@dspharm.com', password);
      return;
    }

    if (!isEmailVerified) {
      await handleSendCode();
      return;
    }

    await fetchInquiries(email.trim());
  };

  const currentPath = '/contact/inquiry/check';
  const activeTitle = 'Check Inquiry';
  const activeMajor = 'Customer Service';
  const grandContact = navigationData.find((g) => g.name === 'Connect');
  const activeMajorObj = grandContact?.majors.find((m) => m.name === activeMajor || m.enName === activeMajor) || null;

  const formatTimer = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <div className="relative bg-white py-16 md:py-24 min-h-screen">
      <div className="relative z-10 w-full px-6 md:px-16 lg:px-24 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          <div className="lg:col-span-5 space-y-8 flex flex-col items-center w-full">
            <div className="pb-8 w-full text-center flex flex-col items-center">
              <div className="flex items-center justify-center space-x-2 text-xs font-bold uppercase tracking-widest text-brand-green mb-3">
                <span>{grandContact?.enName || grandContact?.name}</span>
                <span className="text-gray-300">/</span>
                <span className="text-gray-400">{activeMajor}</span>
              </div>

              <h1 className="text-3xl md:text-4xl font-black text-brand-blue tracking-tight text-center mb-6">{activeTitle}</h1>

              <SubmenuTabBar subMenus={activeMajorObj?.subMenus || []} currentPath={currentPath} />
            </div>

            <div className="min-h-[550px] space-y-8 w-full max-w-5xl flex flex-col items-center">
              <div className="text-center w-full max-w-4xl">
                <p className="text-sm text-gray-500 leading-relaxed">
                  To protect your privacy, please verify your email address with a one-time code to check the status of your inquiry.
                </p>
                <p className="text-xs text-brand-green/90 font-bold mt-2 leading-relaxed">
                  * For anonymous corruption reporting, enter <span className="underline">anonymous@dspharm.com</span> and your report password.
                </p>
              </div>

              <form onSubmit={handleSearch} className="flex flex-col gap-3 w-full max-w-xl">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setSearched(false);
                        setIsEmailVerified(false);
                        setCodeSent(false);
                        setVerificationCode('');
                        setVerifyNotice('');
                        setError('');
                      }}
                      placeholder="example@dspharm.com"
                      required
                      className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/20 text-sm text-brand-blue outline-none transition-all placeholder:text-gray-400"
                    />
                  </div>
                  {!isAnonymous && (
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
                          <span>Search</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck size={16} />
                          <span>{codeSent ? 'Resend Code' : 'Send Code'}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {!isAnonymous && codeSent && !isEmailVerified && (
                  <div className="flex flex-col sm:flex-row gap-3 mt-1">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, ''))}
                        placeholder="Enter 6-digit verification code"
                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/20 text-sm text-brand-blue outline-none transition-all placeholder:text-gray-400"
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
                          <span>Verify &amp; Search</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {isAnonymous && (
                  <div className="flex flex-col sm:flex-row gap-3 mt-1">
                    <div className="relative flex-1">
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => { setPassword(e.target.value); setSearched(false); }}
                        placeholder="Enter password for anonymous inquiry"
                        required
                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/20 text-sm text-brand-blue outline-none transition-all placeholder:text-gray-400"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-3 bg-brand-green hover:bg-brand-green/90 text-white font-bold rounded-lg text-sm shadow-sm hover:shadow transition-all flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {loading ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : (
                        <>
                          <Search size={16} />
                          <span>Search</span>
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
                      No inquiries were found under the entered email address ({email}).
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <h2 className="text-sm font-bold text-brand-blue mb-4">Search Results (Total {inquiries.length})</h2>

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
                                      <span className="flex items-center space-x-1">
                                        <Calendar size={12} />
                                        <span>{dateObj.toLocaleDateString('en-US')}</span>
                                      </span>
                                      <span>•</span>
                                      <span>Author: {item.name}</span>
                                    </div>
                                  </div>
                                </div>

                                <div>
                                  <span className="inline-flex items-center space-x-1 text-[11px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 px-2 py-0.5 rounded-full">
                                    <CheckCircle2 size={12} />
                                    <span>Received</span>
                                  </span>
                                </div>
                              </button>

                              {isExpanded && (
                                <div className="mt-4 ml-14 p-5 bg-brand-gray-light/40 rounded-lg border border-gray-100 text-sm space-y-4 animate-fade-in-up">
                                  <div className="space-y-1">
                                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Inquiry Details</span>
                                    <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{item.content}</p>
                                  </div>

                                  <div className="border-t border-gray-200/70 pt-4 space-y-1">
                                    <span className="text-[10px] text-brand-teal font-bold uppercase tracking-wider block">Response Info</span>
                                    <div className="text-gray-500 italic text-xs">
                                      Submitted inquiries are reviewed sequentially by our team. We will respond via your registered email ({item.email}) or phone number.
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
