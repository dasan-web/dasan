'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Send, CheckCircle, AlertCircle, Paperclip, X, FileText, Upload, Copy, Check } from 'lucide-react';
import { usePathname } from 'next/navigation';
import ReCAPTCHA from 'react-google-recaptcha';
import ResponsiveReCAPTCHA from '@/components/ResponsiveReCAPTCHA';

interface ContactFormProps {
  inquiryType?: 'product' | 'sales' | 'corruption' | 'ci';
}

export default function ContactForm({ inquiryType = 'product' }: ContactFormProps) {
  const pathname = usePathname();
  const isEnglish = pathname?.startsWith('/en');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    content: '',
    password: '',
  });

  // File Upload State (Max 3MB)
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [uploadingFile, setUploadingFile] = useState<boolean>(false);
  const [fileError, setFileError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [submittedInquiryId, setSubmittedInquiryId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  // Email Verification States
  const [verificationCode, setVerificationCode] = useState('');
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verificationNotice, setVerificationNotice] = useState('');
  const [verificationError, setVerificationError] = useState('');
  const [timer, setTimer] = useState(0);

  // ReCAPTCHA state
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0 && verificationSent && !isEmailVerified) {
      setVerificationSent(false);
      setVerificationNotice('');
      setVerificationError(isEnglish ? 'Verification time expired. Please try again.' : '인증 시간이 만료되었습니다. 다시 시도해 주세요.');
    }
    return () => clearInterval(interval);
  }, [timer, verificationSent, isEmailVerified]);

  const formatTimer = () => {
    const m = Math.floor(timer / 60);
    const s = timer % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleSendVerification = async () => {
    if (!formData.email) {
      setVerificationError(isEnglish ? 'Please enter your email address.' : '이메일 주소를 입력해 주세요.');
      return;
    }
    if (!formData.email.includes('@') || !formData.email.includes('.')) {
      setVerificationError(isEnglish ? 'Invalid email format.' : '유효한 이메일 형식이 아닙니다.');
      return;
    }
    setVerifying(true);
    setVerificationError('');
    setVerificationNotice('');
    try {
      const res = await fetch('/api/auth/send-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setVerificationSent(true);
        setTimer(300); // 5 minutes
        setVerificationNotice(
          isEnglish
            ? 'Verification code has been sent to your email.'
            : '인증번호가 이메일로 발송되었습니다. 메일함을 확인해 주세요.'
        );
      } else {
        setVerificationError(data.error || (isEnglish ? 'Failed to send verification code.' : '인증번호 발송에 실패했습니다.'));
      }
    } catch (e) {
      setVerificationError(isEnglish ? 'Network error occurred.' : '네트워크 오류가 발생했습니다.');
    } finally {
      setVerifying(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!verificationCode) return;
    setVerifying(true);
    setVerificationError('');
    try {
      const res = await fetch('/api/auth/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, code: verificationCode })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsEmailVerified(true);
        setTimer(0);
        setVerificationNotice('');
        setVerificationError('');
      } else {
        setVerificationError(data.error || (isEnglish ? 'Verification code is incorrect.' : '인증번호가 올바르지 않습니다.'));
      }
    } catch (e) {
      setVerificationError(isEnglish ? 'Network error occurred.' : '네트워크 오류가 발생했습니다.');
    } finally {
      setVerifying(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (3MB limit: 3 * 1024 * 1024 bytes)
    const MAX_SIZE = 3 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      const errorMsg = isEnglish 
        ? 'File size exceeds the 3MB limit. Please upload a file under 3MB.' 
        : '파일 용량이 3MB를 초과합니다. 3MB 이하의 파일만 업로드 가능합니다.';
      setFileError(errorMsg);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setFileError('');
    setAttachedFile(file);

    // For anonymous corruption reports (or before email verification completes),
    // hold the file locally and submit via multipart/form-data on POST /api/inquiries
    // so the server validates reCAPTCHA before uploading to storage.
    if (inquiryType === 'corruption' || !isEmailVerified) {
      setFileUrl('');
      setFileName(file.name);
      return;
    }

    setUploadingFile(true);

    try {
      const uploadFormData = new FormData();
      uploadFormData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData,
      });

      const data = await res.json();
      if (res.ok && data.url) {
        setFileUrl(data.url);
        setFileName(file.name);
      } else {
        throw new Error(data.error || (isEnglish ? 'Failed to upload file.' : '파일 업로드에 실패했습니다.'));
      }
    } catch (err: any) {
      console.error('File upload error:', err);
      setFileError(err.message || (isEnglish ? 'Error occurred during file upload.' : '파일 업로드 중 오류가 발생했습니다.'));
      setAttachedFile(null);
      setFileUrl('');
      setFileName('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } finally {
      setUploadingFile(false);
    }
  };

  const handleRemoveFile = () => {
    setAttachedFile(null);
    setFileUrl('');
    setFileName('');
    setFileError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const config = {
    product: {
      desc: isEnglish ? 'If you leave any questions about Dasan Pharmaceutical\'s products, the person in charge will quickly check and contact you.' : '다산제약의 제품에 대해 궁금한 사항을 남겨주시면, 담당자가 신속히 확인하여 연락드리겠습니다.',
      subjectPlaceholder: isEnglish ? 'Please enter the title for product or partnership inquiry.' : '제품명 또는 제품 제휴 관련 문의 제목을 입력해 주세요.',
    },
    sales: {
      desc: isEnglish ? 'If you leave an inquiry regarding Dasan Pharmaceutical\'s sales/procurement partnership and business, the relevant department will guide you promptly.' : '다산제약의 영업/구매 제휴 및 비즈니스 관련 문의를 남겨주시면, 담당 부서에서 신속히 안내드리겠습니다.',
      subjectPlaceholder: isEnglish ? 'Please enter the title for business cooperation or sales inquiry.' : '비즈니스 협력 또는 영업 관련 문의 제목을 입력해 주세요.',
    },
    corruption: {
      desc: (
        <>
          {isEnglish ? 'Dasan Pharmaceutical practices ethical management. If there is any corruption or misconduct related to work performance, please report it safely and anonymously.' : '다산제약은 윤리경영을 실천하고 있습니다. 업무수행과 관련하여 부패 행위나 부조리한 사실이 있는 경우 익명으로 안전하게 제보해 주시기 바랍니다.'}<br />
          {isEnglish ? 'The identity and personal information of the whistleblower will be kept strictly confidential in accordance with relevant laws.' : '제보자의 신원 및 인적사항은 관련 법령에 따라 철저히 비밀이 보장됩니다.'}
        </>
      ),
      subjectPlaceholder: isEnglish ? 'Please enter the title for corruption or misconduct report.' : '부패 행위 제보 또는 부조리 신고 제목을 입력해 주세요.',
      contentPlaceholder: isEnglish ? 'Please leave detailed inquiries and we will answer you sincerely.' : '상세한 문의 사항을 남겨주시면 정성껏 답변드리겠습니다.',
    },
    ci: {
      desc: isEnglish
        ? 'Please submit your request for Dasan Pharmaceutical\'s official CI guidelines and original files. After review and approval by the responsible department, we will contact you promptly.'
        : '다산제약의 정식 CI 가이드라인 및 원본 파일 사용을 신청하실 수 있습니다. 사용 목적과 매체 정보를 남겨주시면 담당 부서 검토 및 승인 후 신속히 안내드리겠습니다.',
      subjectPlaceholder: isEnglish
        ? 'Please enter the title and purpose of your CI usage request.'
        : 'CI 사용 목적 및 신청 제목을 입력해 주세요. (예: 보도자료 게재용 CI 사용 신청)',
      contentPlaceholder: isEnglish
        ? 'Please provide your organization, purpose of use, target media (print/web/video), and usage period.'
        : '소속(회사/기관명), CI 사용 목적, 사용 매체(인쇄물·웹·영상 등), 활용 기간 등 상세 내용을 남겨주시면 검토 후 안내드리겠습니다.',
    },
  };

  const currentConfig = config[inquiryType] || config.product;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    if (name === 'phone') {
      const numOnly = value.replace(/[^0-9]/g, '');
      let formatted = numOnly;
      if (numOnly.length > 3) {
        if (numOnly.startsWith('02')) {
          if (numOnly.length <= 5) {
            formatted = `${numOnly.slice(0, 2)}-${numOnly.slice(2)}`;
          } else if (numOnly.length <= 9) {
            formatted = `${numOnly.slice(0, 2)}-${numOnly.slice(2, 5)}-${numOnly.slice(5)}`;
          } else {
            formatted = `${numOnly.slice(0, 2)}-${numOnly.slice(2, 6)}-${numOnly.slice(6, 10)}`;
          }
        } else {
          if (numOnly.length <= 6) {
            formatted = `${numOnly.slice(0, 3)}-${numOnly.slice(3)}`;
          } else if (numOnly.length <= 10) {
            formatted = `${numOnly.slice(0, 3)}-${numOnly.slice(3, 6)}-${numOnly.slice(6)}`;
          } else {
            formatted = `${numOnly.slice(0, 3)}-${numOnly.slice(3, 7)}-${numOnly.slice(7, 11)}`;
          }
        }
      }
      setFormData((prev) => ({ ...prev, [name]: formatted.slice(0, 13) }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus('idle');
    setMessage('');

    const isCorruption = inquiryType === 'corruption';
    const isNameValid = isCorruption ? true : !!formData.name;
    const isEmailValid = isCorruption ? true : !!formData.email;

    if (!isNameValid || !isEmailValid || !formData.subject || !formData.content || (isCorruption && !formData.password)) {
      setStatus('error');
      setMessage(isEnglish ? 'Please fill in all required fields.' : '필수 항목을 모두 작성해 주세요.');
      setLoading(false);
      return;
    }

    if (isCorruption && formData.password.trim().length < 8) {
      setStatus('error');
      setMessage(
        isEnglish
          ? 'Please enter a lookup password of at least 8 characters.'
          : '조회용 비밀번호는 8자 이상 입력해 주세요.'
      );
      setLoading(false);
      return;
    }

    if (!isCorruption && !isEmailVerified) {
      alert(isEnglish ? 'Please complete email address verification first.' : '이메일 주소 인증이 안 되었으니, 확인해 주세요.');
      setLoading(false);
      return;
    }

    if (!recaptchaToken) {
      alert(isEnglish ? 'Please complete the reCAPTCHA verification.' : '로봇인지 아닌지 체크해 주세요.');
      setLoading(false);
      return;
    }

    try {
      const resolvedName = isCorruption && !formData.name ? '익명' : formData.name;
      const resolvedEmail = isCorruption ? 'anonymous@dspharm.com' : formData.email;

      let res: Response;
      if (attachedFile && !fileUrl) {
        const submitForm = new FormData();
        submitForm.append('name', resolvedName);
        submitForm.append('email', resolvedEmail);
        submitForm.append('phone', formData.phone);
        submitForm.append('subject', formData.subject);
        submitForm.append('content', formData.content);
        submitForm.append('password', formData.password);
        submitForm.append('inquiryType', inquiryType);
        submitForm.append('recaptchaToken', recaptchaToken);
        submitForm.append('file', attachedFile);

        res = await fetch('/api/inquiries', {
          method: 'POST',
          body: submitForm,
        });
      } else {
        res = await fetch('/api/inquiries', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...formData,
            name: resolvedName,
            email: resolvedEmail,
            inquiryType,
            recaptchaToken,
            file_url: fileUrl || null,
            file_name: fileName || null,
          }),
        });
      }

      const result = await res.json();

      if (res.ok) {
        setStatus('success');
        setSubmittedInquiryId(typeof result.id === 'number' ? result.id : Number(result.id) || null);
        setCopiedId(false);
        setMessage(isEnglish ? 'Your inquiry has been successfully submitted.' : (result.message || '문의가 정상적으로 등록되었습니다.'));
        setFormData({
          name: '',
          email: '',
          phone: '',
          subject: '',
          content: '',
          password: '',
        });
        setIsEmailVerified(false);
        setVerificationCode('');
        setVerificationSent(false);
        setAttachedFile(null);
        setFileUrl('');
        setFileName('');
        setFileError('');
        if (fileInputRef.current) fileInputRef.current.value = '';
        if (recaptchaRef.current) {
          recaptchaRef.current.reset();
        }
        setRecaptchaToken(null);
      } else {
        throw new Error(result.error || (isEnglish ? 'An error occurred during submission.' : '등록 중 오류가 발생했습니다.'));
      }
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || (isEnglish ? 'Failed to communicate with the server.' : '서버와의 통신에 실패했습니다.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-8 md:p-10 border border-gray-300 shadow-[0_10px_35px_rgba(0,0,0,0.02)] w-full max-w-4xl mx-auto transition-colors duration-300">
      <div className="mb-8">
        <p className="text-sm md:text-[14.5px] text-gray-500 leading-relaxed font-medium">
          {currentConfig.desc}
        </p>
      </div>

      {status === 'success' ? (
        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-8 text-center space-y-4 animate-fade-in-up">
          <div className="inline-flex items-center justify-center p-3.5 bg-gray-200/80 rounded-full text-black">
            <CheckCircle size={32} />
          </div>
          <h4 className="text-xl font-extrabold text-black">{isEnglish ? 'Submission Complete!' : '접수 완료!'}</h4>
          <p className="text-sm text-black max-w-md mx-auto font-medium">{message}</p>
          {inquiryType === 'corruption' && submittedInquiryId !== null && (
            <div className="max-w-md mx-auto bg-white border border-gray-200 rounded-xl p-4 space-y-2 shadow-2xs">
              <p className="text-xs font-bold text-black">
                {isEnglish ? 'Anonymous Report Receipt Number' : '익명 부패신고 접수번호'}
              </p>
              <div className="flex items-center justify-center gap-2">
                <span className="text-2xl font-black text-black tracking-tight">
                  #{submittedInquiryId}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(String(submittedInquiryId));
                    setCopiedId(true);
                    setTimeout(() => setCopiedId(false), 2000);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-black text-xs font-bold transition-colors cursor-pointer"
                >
                  {copiedId ? <Check size={13} className="text-black" /> : <Copy size={13} />}
                  <span>{copiedId ? (isEnglish ? 'Copied' : '복사됨') : (isEnglish ? 'Copy' : '복사')}</span>
                </button>
              </div>
              <p className="text-[11px] font-semibold text-black leading-relaxed">
                {isEnglish
                  ? 'Please save both this Receipt Number and your Password. Both are required to check your anonymous report.'
                  : '추후 익명 제보 조회 시 위 접수번호와 설정하신 비밀번호가 모두 필요하니 안전한 곳에 기록해 두세요.'}
              </p>
            </div>
          )}
          <button
            onClick={() => {
              setStatus('idle');
              setSubmittedInquiryId(null);
            }}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-sm font-bold transition-all shadow-md hover:shadow-emerald-600/10 cursor-pointer"
          >
            {isEnglish ? 'Submit Another Inquiry' : '새 문의 작성하기'}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {status === 'error' && (
            <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 flex items-center space-x-3 text-rose-700 text-sm animate-fade-in-up">
              <AlertCircle size={18} className="flex-shrink-0" />
              <span className="font-semibold">{message}</span>
            </div>
          )}

          <div className="space-y-6">
            {/* Name */}
            {inquiryType !== 'corruption' && (
              <div>
                <label htmlFor="name" className="block text-xs font-black text-brand-blue uppercase tracking-wider mb-2">
                  {isEnglish ? 'Name' : '이름'} <span className="text-brand-green font-black">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={isEnglish ? "John Doe" : "홍길동"}
                  required
                  className="w-full px-4.5 py-3.5 rounded-xl border border-gray-200 focus:border-gray-400 focus:ring-4 focus:ring-gray-200/70 text-sm text-brand-blue font-semibold outline-none transition-all placeholder:text-gray-400 bg-gray-50/30 focus:bg-white"
                />
              </div>
            )}

            {/* Subject */}
            <div>
              <label htmlFor="subject" className="block text-xs font-black text-brand-blue uppercase tracking-wider mb-2">
                {isEnglish ? 'Inquiry Subject' : '문의 제목'} <span className="text-brand-green font-black">*</span>
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder={currentConfig.subjectPlaceholder}
                required
                className="w-full px-4.5 py-3.5 rounded-xl border border-gray-200 focus:border-gray-400 focus:ring-4 focus:ring-gray-200/70 text-sm text-brand-blue font-semibold outline-none transition-all placeholder:text-gray-400 bg-gray-50/30 focus:bg-white"
              />
            </div>

            {/* Phone & Email Row */}
            {inquiryType !== 'corruption' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Phone */}
                <div>
                  <label htmlFor="phone" className="block text-xs font-black text-brand-blue uppercase tracking-wider mb-2">
                    {isEnglish ? 'Contact Number' : '연락처'}
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="010-0000-0000"
                    className="w-full px-4.5 py-3.5 rounded-xl border border-gray-200 focus:border-gray-400 focus:ring-4 focus:ring-gray-200/70 text-sm text-brand-blue font-semibold outline-none transition-all placeholder:text-gray-400 bg-gray-50/30 focus:bg-white"
                  />
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="email" className="block text-xs font-black text-brand-blue uppercase tracking-wider mb-2">
                    {isEnglish ? 'Email Address' : '이메일 주소'} <span className="text-brand-green font-black">*</span>
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={(e) => {
                        handleChange(e);
                        if (isEmailVerified) setIsEmailVerified(false);
                        if (verificationSent) setVerificationSent(false);
                        setVerificationNotice('');
                        setVerificationError('');
                        setVerificationCode('');
                      }}
                      disabled={isEmailVerified}
                      placeholder="example@gmail.com"
                      required
                      className="flex-1 min-w-0 px-4.5 py-3.5 rounded-xl border border-gray-200 focus:border-gray-400 focus:ring-4 focus:ring-gray-200/70 text-sm text-brand-blue font-semibold outline-none transition-all placeholder:text-gray-400 bg-gray-50/30 focus:bg-white disabled:bg-gray-100 disabled:text-gray-500"
                    />
                    <button
                      type="button"
                      onClick={handleSendVerification}
                      disabled={isEmailVerified || verifying}
                      className={`px-4 py-3.5 text-sm font-pretendard font-bold rounded-xl transition-all duration-300 disabled:opacity-60 whitespace-nowrap border shrink-0 ${
                        isEmailVerified
                          ? 'bg-emerald-50 text-emerald-700 border-gray-200 cursor-default'
                          : 'bg-white text-brand-green border-gray-200 shadow-xs hover:bg-brand-green hover:text-white hover:border-brand-green hover:shadow-green-glow hover:-translate-y-0.5 cursor-pointer'
                      }`}
                    >
                      {isEmailVerified ? (isEnglish ? '✓ Verified' : '✓ 인증 완료') : (verifying && !verificationSent ? (isEnglish ? 'Sending...' : '발송 중...') : (verificationSent ? (isEnglish ? 'Resend' : '재발송') : (isEnglish ? 'Send Code' : '인증번호 발송')))}
                    </button>
                  </div>

                  {/* Verification Complete Badge */}
                  {isEmailVerified && (
                    <p className="mt-2 text-xs font-bold text-emerald-600 flex items-center gap-1.5 animate-fade-in-up">
                      <CheckCircle size={14} />
                      <span>{isEnglish ? 'Email address verified.' : '이메일 주소 인증이 완료되었습니다.'}</span>
                    </p>
                  )}

                  {/* Verification Notice (e.g. Server maintenance auto-fill) */}
                  {verificationNotice && !isEmailVerified && (
                    <p className="mt-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5 leading-relaxed animate-fade-in-up">
                      {verificationNotice}
                    </p>
                  )}

                  {/* Verification Code Input */}
                  {verificationSent && !isEmailVerified && (
                    <div className="mt-3 flex space-x-2 animate-fade-in-up">
                      <div className="relative flex-1 min-w-0">
                        <input
                          type="text"
                          value={verificationCode}
                          onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                          placeholder={isEnglish ? "6-digit code" : "인증번호 6자리"}
                          className="w-full px-4.5 py-3.5 rounded-xl border border-gray-300 focus:border-gray-400 focus:ring-4 focus:ring-gray-200/70 text-sm text-brand-blue font-semibold outline-none transition-all placeholder:text-gray-400 bg-white"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-rose-500">
                          {formatTimer()}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleVerifyCode}
                        disabled={verifying || verificationCode.length < 6}
                        className="px-4 py-3.5 bg-brand-green hover:bg-brand-green-dark text-white text-sm font-bold rounded-xl transition-colors disabled:opacity-50 whitespace-nowrap shadow-sm cursor-pointer shrink-0"
                      >
                        {verifying ? (isEnglish ? 'Verifying...' : '확인 중') : (isEnglish ? 'Verify' : '확인')}
                      </button>
                    </div>
                  )}
                  {verificationError && <p className="mt-2 text-xs font-bold text-rose-500 animate-fade-in-up">{verificationError}</p>}
                </div>
              </div>
            )}

            {/* Anonymous Password Row */}
            {inquiryType === 'corruption' && (
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label htmlFor="password" className="block text-xs font-black text-brand-blue uppercase tracking-wider mb-2">
                    {isEnglish ? 'Password for lookup' : '조회용 비밀번호'} <span className="text-brand-green font-black">*</span>
                  </label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    minLength={8}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder={isEnglish ? "Enter password (at least 8 characters, required for lookup)" : "비밀번호 8자 이상 입력 (추후 조회 시 필요)"}
                    required
                    className="w-full px-4.5 py-3.5 rounded-xl border border-gray-200 focus:border-gray-400 focus:ring-4 focus:ring-gray-200/70 text-sm text-brand-blue font-semibold outline-none transition-all placeholder:text-gray-400 bg-gray-50/30 focus:bg-white"
                  />
                  <p className="text-[11px] font-bold text-brand-green mt-1.5 ml-1">
                    {isEnglish ? "* Please remember both the receipt number shown after submission and this password (min. 8 characters)." : "* 접수 완료 후 안내되는 접수번호와 비밀번호(8자 이상)를 반드시 기억해 주세요."}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Content */}
          <div>
            <label htmlFor="content" className="block text-xs font-black text-brand-blue uppercase tracking-wider mb-2">
              {isEnglish ? 'Inquiry Content' : '문의 내용'} <span className="text-brand-green font-black">*</span>
            </label>
            <textarea
              id="content"
              name="content"
              rows={6}
              value={formData.content}
              onChange={handleChange}
              placeholder={'contentPlaceholder' in currentConfig && currentConfig.contentPlaceholder ? currentConfig.contentPlaceholder : (isEnglish ? "Please leave detailed inquiries and we will answer you sincerely." : "상세한 문의 사항을 남겨주시면 정성껏 답변드리겠습니다.")}
              required
              className="w-full px-4.5 py-3.5 rounded-xl border border-gray-200 focus:border-gray-400 focus:ring-4 focus:ring-gray-200/70 text-sm text-brand-blue font-semibold outline-none transition-all resize-none placeholder:text-gray-400 bg-gray-50/30 focus:bg-white"
            />
          </div>

          {/* File Attachment (Max 3MB) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="file-upload" className="block text-xs font-black text-brand-blue uppercase tracking-wider">
                {isEnglish ? 'File Attachment' : '파일 첨부'} <span className="text-gray-400 font-normal text-[11px] ml-1">({isEnglish ? 'Max 3MB' : '최대 3MB'})</span>
              </label>
              <span className="text-[11px] text-gray-400 font-medium">
                {isEnglish ? 'Supports documents, images, PDF, ZIP' : '문서, 이미지, PDF, 압축파일 지원'}
              </span>
            </div>

            <div className="space-y-2">
              <input
                type="file"
                id="file-upload"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept=".jpg,.jpeg,.png,.gif,.webp,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.hwp"
              />

              {!attachedFile ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-gray-200 hover:border-gray-400 bg-gray-50/40 hover:bg-gray-100/60 rounded-xl p-4.5 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 group"
                >
                  <div className="w-10 h-10 rounded-full bg-white shadow-xs border border-gray-150 flex items-center justify-center text-gray-400 group-hover:text-brand-green group-hover:border-brand-green/30 transition-colors">
                    <Paperclip size={18} />
                  </div>
                  <div className="text-xs font-semibold text-gray-600 group-hover:text-brand-green transition-colors">
                    <span className="font-bold text-brand-green">{isEnglish ? 'Click to select file' : '파일 선택하기'}</span>
                    <span className="text-gray-400 font-normal ml-1.5">{isEnglish ? '(or drag and drop)' : '(또는 클릭하여 파일 업로드)'}</span>
                  </div>
                  <p className="text-[11px] text-gray-400">
                    {isEnglish ? 'Single file up to 3MB' : '3MB 이하의 파일 1개 첨부 가능'}
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between p-3.5 bg-gray-50 border border-gray-200 rounded-xl transition-all">
                  <div className="flex items-center space-x-3 min-w-0 pr-2">
                    <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-600 shrink-0">
                      <FileText size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-brand-blue truncate">
                        {attachedFile.name}
                      </p>
                      <p className="text-[11px] text-gray-400 font-mono">
                        {(attachedFile.size / (1024 * 1024)).toFixed(2)} MB
                        {uploadingFile ? (
                          <span className="text-gray-600 font-bold ml-1 animate-pulse">• {isEnglish ? 'Uploading...' : '업로드 중...'}</span>
                        ) : !fileUrl ? (
                          <span className="text-gray-600 font-sans font-semibold ml-1.5">• {isEnglish ? 'Uploaded securely on submit' : '제출 시 안전하게 업로드'}</span>
                        ) : null}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="p-1.5 text-gray-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                    title={isEnglish ? 'Remove file' : '파일 삭제'}
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              {fileError && (
                <p className="text-xs font-bold text-rose-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={13} />
                  <span>{fileError}</span>
                </p>
              )}
            </div>
          </div>

          {/* Privacy Consent Checkbox */}
          {inquiryType !== 'corruption' && (
            <div className="flex items-start space-x-2.5 pb-2">
              <input
                type="checkbox"
                id="privacy"
                required
                className="mt-1 w-4 h-4 border-gray-300 rounded text-brand-green focus:ring-brand-green cursor-pointer accent-brand-green"
              />
              <label htmlFor="privacy" className="text-xs text-gray-500 leading-normal font-semibold cursor-pointer select-none">
                {isEnglish ? 'I agree to the collection and use of personal information' : '개인정보 수집 및 이용에 동의합니다'}.<br />{isEnglish ? "(Required) Dasan Pharmaceutical collects name, email, and contact information for the purpose of receiving inquiries and processing answers." : "(필수) 다산제약은 문의 접수 및 답변 처리를 목적으로 이름, 이메일, 연락처 정보를 수집합니다."}
              </label>
            </div>
          )}

          {/* ReCAPTCHA */}
          <div className="w-full">
            <ResponsiveReCAPTCHA
              hl={isEnglish ? "en" : "ko"}
              ref={recaptchaRef}
              sitekey="6LdRVT0tAAAAAD5Ug_N3IhbggKeT1vj5jwVlki88"
              onChange={(token) => setRecaptchaToken(token)}
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center space-x-2 bg-brand-green hover:bg-brand-green-dark text-white font-black py-4 rounded-xl shadow-lg hover:shadow-brand-green/15 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-base"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
            ) : (
              <>
                <span>
                  {inquiryType === 'ci'
                    ? (isEnglish ? 'Submit CI Request' : 'CI 사용 신청하기')
                    : (isEnglish ? 'Submit Inquiry' : '문의 접수하기')}
                </span>
                <Send size={16} />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
