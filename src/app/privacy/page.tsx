import React from 'react';
import { Building, Phone, MapPin, ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '개인정보 처리방침',
  description: '주식회사 다산제약의 최신 「개인정보 보호법」 기준 개인정보 처리방침(구 개인정보취급방침)을 안내해 드립니다.',
};

const TABLE_OF_CONTENTS = [
  { id: 'article-1', label: '제1조 개인정보의 처리 목적' },
  { id: 'article-2', label: '제2조 처리하는 개인정보의 항목 및 수집 방법' },
  { id: 'article-3', label: '제3조 개인정보의 처리 및 보유 기간' },
  { id: 'article-4', label: '제4조 개인정보의 제3자 제공에 관한 사항' },
  { id: 'article-5', label: '제5조 개인정보 처리업무의 위탁 및 국외 이전' },
  { id: 'article-6', label: '제6조 개인정보의 파기 절차 및 방법' },
  { id: 'article-7', label: '제7조 정보주체와 법정대리인의 권리·의무 및 행사방법' },
  { id: 'article-8', label: '제8조 개인정보의 안전성 확보조치' },
  { id: 'article-9', label: '제9조 자동 수집 장치의 설치·운영 및 거부' },
  { id: 'article-10', label: '제10조 개인정보 보호책임자 및 담당부서' },
  { id: 'article-11', label: '제11조 정보주체의 권익침해 구제방법' },
  { id: 'article-12', label: '제12조 개인정보 처리방침의 변경' },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-white pb-20 pt-28 sm:pt-32">
      {/* Top Banner */}
      <div className="max-w-5xl mx-auto px-5 sm:px-8 mb-8">
        <div className="pb-6 border-b border-slate-200">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            개인정보 처리방침
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1.5 break-keep">
            주식회사 다산제약은 「개인정보 보호법」을 준수하며, 정보주체의 소중한 개인정보와 권익을 안전하게 보호하기 위해 최선을 다하고 있습니다.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="bg-white py-2 sm:py-4 space-y-10 text-slate-700 text-sm sm:text-base leading-relaxed break-keep">

          {/* Intro Notice */}
          <div className="space-y-4 pb-6 border-b border-slate-200/80">
            <p>
              주식회사 다산제약(이하 &apos;회사&apos;)은 「개인정보 보호법」 제30조에 따라 정보주체의 개인정보를 보호하고 이와 관련한 고충을 신속하고 원활하게 처리할 수 있도록 다음과 같이 개인정보 처리방침을 수립·공개합니다.
            </p>
            <p className="text-slate-600 text-sm">
              본 방침은 회사가 운영하는 공식 웹사이트를 통해 제공되는 고객 문의, 익명 부패신고, 상시 인재풀 지원 및 정보 제공 서비스 전반에 적용됩니다.
            </p>
            <p className="pt-1 text-xs sm:text-sm font-semibold text-black">
              시행일자 : 2026년 12월 28일
            </p>

            {/* Table of Contents */}
            <nav
              aria-label="개인정보 처리방침 목차"
              className="mt-4 p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80"
            >
              <p className="text-xs sm:text-sm font-bold text-slate-900 mb-3">목차</p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs sm:text-sm">
                {TABLE_OF_CONTENTS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="text-slate-700 hover:text-black hover:underline underline-offset-4 transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* 제1조 */}
          <section id="article-1" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              제1조 (개인정보의 처리 목적)
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              회사는 다음의 목적을 위하여 개인정보를 처리합니다. 처리하고 있는 개인정보는 다음의 목적 이외의 용도로는 이용되지 않으며, 이용 목적이 변경되는 경우에는 「개인정보 보호법」 제18조에 따라 별도의 동의를 받는 등 필요한 조치를 이행할 예정입니다.
            </p>
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3 text-sm sm:text-base text-slate-800">
              <div>
                <p className="font-bold text-black">1. 고객 문의 및 상담 처리 (제품 문의·비즈니스 문의)</p>
                <p className="pl-4 text-slate-700 mt-1">
                  문의자 본인 확인(이메일 인증), 제품 및 사업·제휴 관련 문의 접수, 사실 확인을 위한 연락·통지, 답변 결과 안내 및 내 문의 이력 조회 서비스 제공
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200/60">
                <p className="font-bold text-black">2. 윤리경영 부패신고 제보 처리 (익명 제보)</p>
                <p className="pl-4 text-slate-700 mt-1">
                  부패 행위 및 부조리 제보 접수, 사실 확인 및 조사, 제보자 본인 확인용 접수번호·비밀번호 기반 조회 기능 제공 (제보자 신원 정보 미수집 원칙)
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200/60">
                <p className="font-bold text-black">3. 인재채용 및 상시 인재풀 관리</p>
                <p className="pl-4 text-slate-700 mt-1">
                  상시 입사지원서 접수, 지원자 본인 확인(이메일 인증), 채용 전형 및 적합 직무 검토, 채용 소요 발생 시 개별 연락 및 접수 확인 안내
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200/60">
                <p className="font-bold text-black">4. 웹사이트 안정성 확보 및 서비스 품질 관리</p>
                <p className="pl-4 text-slate-700 mt-1">
                  비인가 접근 및 스팸·자동화 공격(봇) 방지, 시스템 보안 로그 관리, 웹사이트 방문 통계 분석 및 화면 가독성 등 이용 편의 제공
                </p>
              </div>
            </div>
          </section>

          {/* 제2조 */}
          <section id="article-2" className="space-y-4 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              제2조 (처리하는 개인정보의 항목 및 수집 방법)
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              회사는 별도의 일반 회원가입이나 결제 기능을 운영하지 않으며, 서비스 이용에 필요한 최소한의 개인정보만을 다음과 같이 처리합니다.
            </p>

            {/* 2-1. 동의를 받아 처리하는 항목 */}
            <div className="space-y-2">
              <h3 className="text-sm sm:text-base font-bold text-black">
                1. 정보주체의 동의를 받아 처리하는 개인정보 항목
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                「개인정보 보호법」 제15조 제1항 제1호에 따라 정보주체의 동의를 받아 처리합니다.
              </p>
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-100 text-slate-900 border-b border-slate-200">
                      <th className="py-3 px-4 font-bold whitespace-nowrap">서비스 구분</th>
                      <th className="py-3 px-4 font-bold">필수 항목</th>
                      <th className="py-3 px-4 font-bold">선택 항목</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                    <tr>
                      <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                        제품 문의 · 비즈니스 문의
                      </td>
                      <td className="py-3 px-4 align-top">
                        이름, 이메일 주소(이메일 본인인증 기록 포함), 문의 제목 및 내용
                      </td>
                      <td className="py-3 px-4 align-top">
                        연락처(전화번호·휴대전화번호), 첨부파일
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                        상시 인재풀 (채용 지원)
                      </td>
                      <td className="py-3 px-4 align-top">
                        지원 부문, 경력 구분(신입·경력), 성명, 연락처, 이메일 주소(이메일 본인인증 기록 포함)
                      </td>
                      <td className="py-3 px-4 align-top">
                        희망 근무지, 주요 경력 요약 및 자기소개, 이력서·자기소개서 첨부파일
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 2-2. 동의 없이 처리하는 항목 */}
            <div className="space-y-2 pt-1">
              <h3 className="text-sm sm:text-base font-bold text-black">
                2. 정보주체의 동의 없이 처리하는 정보 및 자동 생성 항목
              </h3>
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-100 text-slate-900 border-b border-slate-200">
                      <th className="py-3 px-4 font-bold whitespace-nowrap">구분</th>
                      <th className="py-3 px-4 font-bold">처리 항목</th>
                      <th className="py-3 px-4 font-bold">처리 근거</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                    <tr>
                      <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                        부패신고 문의 (익명 제보)
                      </td>
                      <td className="py-3 px-4 align-top">
                        제보 제목·내용, 조회용 비밀번호(일방향 암호화 저장), 첨부파일(선택)
                        <span className="block text-xs text-slate-500 mt-1">
                          ※ 이름·이메일·연락처 등 제보자 개인식별정보는 수집하지 않습니다.
                        </span>
                      </td>
                      <td className="py-3 px-4 align-top">
                        윤리경영 익명 제보 처리 및 회신 조회 이행 (「개인정보 보호법」 제15조 제1항 제4호)
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                        웹사이트 접속·보안 기록
                      </td>
                      <td className="py-3 px-4 align-top">
                        접속 IP 주소, 접속 일시, 방문 페이지 경로, 브라우저·기기 정보(User-Agent), 보안·기능성 쿠키
                      </td>
                      <td className="py-3 px-4 align-top">
                        「통신비밀보호법」 제15조의2 및 서비스 보안·부정 이용 방지 (「개인정보 보호법」 제15조 제1항 제2호·제6호)
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 text-xs sm:text-sm text-slate-700">
              <strong className="text-black font-bold">수집 방법 :</strong> 공식 웹사이트 내 문의·신고·상시 채용 지원 입력 양식, 이메일 본인인증 절차 및 웹사이트 이용 과정에서 자동 생성·수집
            </div>
          </section>

          {/* 제3조 */}
          <section id="article-3" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              제3조 (개인정보의 처리 및 보유 기간)
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              회사는 법령에 따른 개인정보 보유·이용 기간 또는 정보주체로부터 개인정보를 수집 시에 동의받은 보유·이용 기간 내에서 개인정보를 처리·보유하며, 처리 목적이 달성된 경우에는 지체 없이 파기합니다.
            </p>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-100 text-slate-900 border-b border-slate-200">
                    <th className="py-3 px-4 font-bold whitespace-nowrap">구분</th>
                    <th className="py-3 px-4 font-bold whitespace-nowrap">보유 및 이용 기간</th>
                    <th className="py-3 px-4 font-bold">보유 근거 및 비고</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                  <tr>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      제품·비즈니스 문의 내역
                    </td>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      처리 완료 후 3년
                    </td>
                    <td className="py-3 px-4 align-top">
                      소비자의 불만 또는 분쟁처리에 관한 기록 보존 기준 준용 (「전자상거래 등에서의 소비자보호에 관한 법률」 제6조). 단, 정보주체의 삭제 요청 시 관련 법령상 보존 의무가 없는 경우 지체 없이 파기
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      상시 인재풀 (채용 지원서)
                    </td>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      접수일로부터 최대 2년
                    </td>
                    <td className="py-3 px-4 align-top">
                      상시 채용 검토 및 인재풀 운영 동의 기간 (지원자가 삭제·파기를 요청하는 경우 즉시 파기)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      이메일 본인인증 기록
                    </td>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      목적 달성 시 지체 없이 파기
                    </td>
                    <td className="py-3 px-4 align-top">
                      인증번호 유효시간 5분, 인증 완료 보안 쿠키 30분 만료 후 자동 효력 상실
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      익명 부패신고 제보 기록
                    </td>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      처리 완료 후 3년
                    </td>
                    <td className="py-3 px-4 align-top">
                      윤리경영 내부 감사 및 사후 관리 기준
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      웹사이트 접속 로그 기록
                    </td>
                    <td className="py-3 px-4 font-semibold text-black whitespace-nowrap align-top">
                      3개월
                    </td>
                    <td className="py-3 px-4 align-top">
                      「통신비밀보호법」 제15조의2 및 동법 시행령 제41조 (웹사이트 방문 기록)
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* 제4조 */}
          <section id="article-4" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              제4조 (개인정보의 제3자 제공에 관한 사항)
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              회사는 정보주체의 개인정보를 제1조에서 명시한 범위 내에서만 처리하며, 원칙적으로 정보주체의 사전 동의 없이는 외부에 제공하지 않습니다. 다만, 다음 각 호에 해당하는 경우에는 예외로 합니다.
            </p>
            <ul className="list-disc list-outside space-y-1.5 pl-5 text-slate-700 text-sm sm:text-base">
              <li>정보주체로부터 별도의 사전 동의를 받은 경우 (「개인정보 보호법」 제17조 제1항 제1호)</li>
              <li>법률에 특별한 규정이 있거나 법령상 의무를 준수하기 위하여 불가피한 경우</li>
              <li>수사·조사 목적으로 법령에 정해진 절차와 방법에 따라 수사기관·관계기관의 적법한 요구가 있는 경우</li>
            </ul>
          </section>

          {/* 제5조 */}
          <section id="article-5" className="space-y-4 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              제5조 (개인정보 처리업무의 위탁 및 국외 이전에 관한 사항)
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              회사는 원활한 웹사이트 운영, 이메일 발송, 첨부파일 보관 및 보안 검증을 위하여 다음과 같이 일부 업무를 외부 전문업체에 위탁(국외 보관·처리 포함)하고 있습니다.
            </p>

            {/* 5-1. 국내 위탁 */}
            <div className="space-y-2">
              <h3 className="text-sm sm:text-base font-bold text-black">
                1. 국내 개인정보 처리 위탁 현황
              </h3>
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-100 text-slate-900 border-b border-slate-200">
                      <th className="py-3 px-4 font-bold whitespace-nowrap">수탁업체</th>
                      <th className="py-3 px-4 font-bold">위탁 업무 내용</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                    <tr>
                      <td className="py-3 px-4 font-semibold text-black whitespace-nowrap">
                        주식회사 메일플러그 (Mailplug)
                      </td>
                      <td className="py-3 px-4">
                        이메일 본인인증번호 발송 및 문의·채용 지원 접수 안내 메일 발송(SMTP)
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 5-2. 국외 이전 */}
            <div className="space-y-2 pt-1">
              <h3 className="text-sm sm:text-base font-bold text-black">
                2. 개인정보의 국외 처리위탁 및 보관 현황 (「개인정보 보호법」 제28조의8 제1항 제3호 가목)
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                회사는 글로벌 클라우드 인프라 및 보안 서비스 이용을 위해 계약의 체결·이행에 필요한 범위에서 아래와 같이 개인정보를 국외로 이전(처리위탁·보관)하고 있습니다.
              </p>
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-100 text-slate-900 border-b border-slate-200">
                      <th className="py-3 px-3.5 font-bold whitespace-nowrap">이전받는 자 (국가)</th>
                      <th className="py-3 px-3.5 font-bold">이전 목적 및 업무</th>
                      <th className="py-3 px-3.5 font-bold">이전 항목</th>
                      <th className="py-3 px-3.5 font-bold">이전 일시·방법 및 보유 기간</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                    <tr>
                      <td className="py-3 px-3.5 font-semibold text-black align-top">
                        Cloudinary Ltd.
                        <span className="block text-xs font-normal text-slate-500 mt-0.5">
                          미국 등 글로벌 리전<br />privacy@cloudinary.com
                        </span>
                      </td>
                      <td className="py-3 px-3.5 align-top">
                        문의 및 채용 지원 시 첨부파일의 안전한 클라우드 저장·전송
                      </td>
                      <td className="py-3 px-3.5 align-top">
                        이용자가 직접 첨부한 파일<br />(문의 자료, 이력서 등)
                      </td>
                      <td className="py-3 px-3.5 align-top">
                        파일 업로드 시 암호화(HTTPS) 네트워크 전송 / 해당 문의·지원 자료 파기 또는 위탁계약 종료 시까지
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-3.5 font-semibold text-black align-top">
                        Google LLC
                        <span className="block text-xs font-normal text-slate-500 mt-0.5">
                          미국<br />googlekrsupport@google.com
                        </span>
                      </td>
                      <td className="py-3 px-3.5 align-top">
                        Google reCAPTCHA를 통한 자동화 프로그램(봇) 및 스팸 차단
                      </td>
                      <td className="py-3 px-3.5 align-top">
                        접속 IP 주소, 브라우저·기기 환경 정보, 검증 상호작용 정보
                      </td>
                      <td className="py-3 px-3.5 align-top">
                        문의·지원 양식 제출 검증 시 암호화(HTTPS) 전송 / 보안 검증 목적 달성 시까지
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-3.5 font-semibold text-black align-top">
                        Vercel Inc.
                        <span className="block text-xs font-normal text-slate-500 mt-0.5">
                          미국 등 글로벌 네트워크<br />privacy@vercel.com
                        </span>
                      </td>
                      <td className="py-3 px-3.5 align-top">
                        공식 웹사이트 호스팅 및 콘텐츠 전송 인프라 운영
                      </td>
                      <td className="py-3 px-3.5 align-top">
                        웹사이트 이용·요청 과정에서 전달되는 정보 및 접속 로그
                      </td>
                      <td className="py-3 px-3.5 align-top">
                        서비스 이용 시 암호화(HTTPS) 전송 / 위탁계약 종료 시까지
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 text-xs sm:text-sm text-slate-700 space-y-1.5">
                <p>
                  <strong className="text-black font-bold">국외 이전 거부 방법 및 거부 시 영향 :</strong> 정보주체는 개인정보 보호 담당부서(02-2679-5206)를 통해 국외 이전을 거부하거나, 온라인 문의·채용 지원 시 파일 첨부 없이 대표전화 또는 우편 등 오프라인 경로를 이용할 수 있습니다. 다만, 온라인 웹 양식의 보안 검증(reCAPTCHA) 또는 클라우드 파일 첨부 기능을 거부할 경우 온라인 제출 서비스 이용이 제한될 수 있습니다.
                </p>
                <p>
                  <strong className="text-black font-bold">수탁자 관리·감독 :</strong> 회사는 위탁계약 체결 시 「개인정보 보호법」 제26조에 따라 위탁업무 수행 목적 외 개인정보 처리 금지, 기술적·관리적 보호조치, 재위탁 제한, 수탁자에 대한 관리·감독 및 손해배상 등 책임에 관한 사항을 준수하도록 관리하고 있으며, 위탁업무의 내용이나 수탁자가 변경될 경우 지체 없이 본 개인정보 처리방침을 통하여 공개하겠습니다.
                </p>
              </div>
            </div>
          </section>

          {/* 제6조 */}
          <section id="article-6" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              제6조 (개인정보의 파기 절차 및 방법)
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              회사는 개인정보 보유 기간의 경과, 처리 목적 달성 등 개인정보가 불필요하게 되었을 때에는 지체 없이 해당 개인정보를 파기합니다.
            </p>
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3 text-sm sm:text-base text-slate-800">
              <div>
                <p className="font-bold text-black">1. 파기 절차</p>
                <p className="pl-4 text-slate-700 mt-1">
                  파기 사유가 발생한 개인정보를 선정하고, 개인정보 보호책임자의 승인을 받아 지체 없이 파기합니다. 만약 정보주체로부터 동의받은 보유 기간이 경과하거나 처리 목적이 달성되었음에도 다른 법령에 따라 개인정보를 계속 보존하여야 하는 경우에는 해당 개인정보를 별도의 데이터베이스(DB)로 옮기거나 보관 장소를 달리하여 분리 보존합니다.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200/60">
                <p className="font-bold text-black">2. 파기 방법</p>
                <ul className="list-disc list-outside pl-8 text-slate-700 mt-1 space-y-1">
                  <li>전자적 파일 형태로 기록·저장된 개인정보는 기록을 재생할 수 없도록 기술적 방법을 사용하여 영구 삭제합니다.</li>
                  <li>종이 문서에 기록·저장된 개인정보는 분쇄기로 분쇄하거나 소각하여 파기합니다.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* 제7조 */}
          <section id="article-7" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              제7조 (정보주체와 법정대리인의 권리·의무 및 행사방법)
            </h2>
            <div className="space-y-2.5 text-slate-700 text-sm sm:text-base leading-relaxed">
              <div className="flex items-start gap-1.5">
                <span className="shrink-0">①</span>
                <span>정보주체는 회사에 대해 언제든지 다음 각 호의 개인정보 보호 관련 권리를 행사할 수 있습니다.</span>
              </div>
              <ul className="list-disc list-outside pl-9 space-y-1 text-slate-700">
                <li>개인정보 열람 요구 (「개인정보 보호법」 제35조)</li>
                <li>오류 등이 있을 경우 정정·삭제 요구 (제36조)</li>
                <li>처리정지 요구 및 개인정보 수집·이용·제공 동의 철회 (제37조)</li>
              </ul>
              <div className="flex items-start gap-1.5">
                <span className="shrink-0">②</span>
                <span>제1항에 따른 권리 행사는 회사 개인정보 보호 담당부서(인사총무팀, 02-2679-5206)에 대하여 서면, 전화, 전자우편 등을 통하여 하실 수 있으며, 회사는 이에 대해 정당한 사유가 없는 한 10일 이내에 조치 결과를 통지하고 지체 없이 처리하겠습니다.</span>
              </div>
              <div className="flex items-start gap-1.5">
                <span className="shrink-0">③</span>
                <span>권리 행사는 정보주체의 법정대리인이나 위임을 받은 자 등 대리인을 통하여서도 하실 수 있습니다. 이 경우 「개인정보 처리 방법에 관한 고시」 별지 제11호 서식에 따른 위임장을 제출하셔야 합니다.</span>
              </div>
              <div className="flex items-start gap-1.5">
                <span className="shrink-0">④</span>
                <span>개인정보의 정정 또는 삭제를 요구한 경우 회사는 정정 또는 삭제를 완료할 때까지 당해 개인정보를 이용하거나 제공하지 않습니다. 다만, 다른 법령에서 그 개인정보가 수집 대상으로 명시되어 있는 경우에는 삭제를 요구할 수 없으며, 법 제35조 제4항 및 제37조 제2항에 따라 열람·처리정지 요구가 일부 제한될 수 있습니다.</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2 text-xs sm:text-sm">
                <p>
                  <strong className="text-black font-bold">만 14세 미만 아동의 개인정보 보호 :</strong> 회사는 원칙적으로 만 14세 미만 아동의 개인정보를 수집하지 않습니다. 불가피하게 만 14세 미만 아동의 개인정보를 처리해야 하는 경우에는 반드시 법정대리인의 동의를 받으며, 법정대리인은 아동의 개인정보에 대한 열람·정정·삭제·처리정지를 요구할 수 있습니다.
                </p>
                <p>
                  <strong className="text-black font-bold">자동화된 결정에 관한 사항 (법 제37조의2) :</strong> 회사는 인공지능(AI) 등 완전히 자동화된 시스템을 이용하여 정보주체의 권리 또는 의무에 중대한 영향을 미치는 결정(자동 서류 심사 등)을 수행하지 않습니다.
                </p>
              </div>
            </div>
          </section>

          {/* 제8조 */}
          <section id="article-8" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              제8조 (개인정보의 안전성 확보조치)
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              회사는 「개인정보 보호법」 제29조 및 동법 시행령 제30조에 따라 개인정보의 분실·도난·유출·위조·변조 또는 훼손을 방지하기 위하여 다음과 같은 관리적·기술적·물리적 안전성 확보조치를 취하고 있습니다.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="font-bold text-black text-sm">1. 관리적 조치</p>
                <ul className="list-disc list-outside pl-4 text-xs sm:text-sm text-slate-700 space-y-1">
                  <li>개인정보 내부 관리 기준 수립 및 준수</li>
                  <li>전담 담당자 지정·운영 및 취급 권한 제한</li>
                  <li>개인정보 처리 현황 정기 자체 점검 실시</li>
                </ul>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="font-bold text-black text-sm">2. 기술적 조치</p>
                <ul className="list-disc list-outside pl-4 text-xs sm:text-sm text-slate-700 space-y-1">
                  <li>역할 기반 접근권한 통제 및 세션 보안 관리</li>
                  <li>비밀번호 일방향 암호화 및 전송 구간 암호화(HTTPS/TLS)</li>
                  <li>보안 헤더(CSP·HSTS), 요청 횟수 제한, 첨부파일 보안 검증 및 접속기록 보관</li>
                </ul>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <p className="font-bold text-black text-sm">3. 물리적 조치</p>
                <ul className="list-disc list-outside pl-4 text-xs sm:text-sm text-slate-700 space-y-1">
                  <li>전산실·자료보관실 등 비인가자 출입 통제</li>
                  <li>개인정보가 포함된 서류 및 저장매체의 잠금장치 보관</li>
                </ul>
              </div>
            </div>
          </section>

          {/* 제9조 */}
          <section id="article-9" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              제9조 (개인정보 자동 수집 장치의 설치·운영 및 거부에 관한 사항)
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              회사는 웹사이트의 보안 인증과 이용 편의 제공을 위해 쿠키(Cookie) 및 브라우저 저장소(localStorage·sessionStorage)를 사용합니다. 회사는 타깃 마케팅이나 온라인 맞춤형 광고를 위한 행태정보 추적 쿠키를 수집·활용하지 않습니다.
            </p>

            <div className="space-y-3">
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2 text-xs sm:text-sm text-slate-700">
                <p className="font-bold text-black text-sm">1. 쿠키 및 브라우저 저장소 사용 목적</p>
                <ul className="list-disc list-outside space-y-1 pl-4">
                  <li><strong className="text-slate-900">필수 보안 쿠키 :</strong> 문의 접수·조회 및 상시 채용 지원 시 이메일 본인인증 상태 유지(30분 만료, HttpOnly 보안 적용) 및 스팸 방지 검증(reCAPTCHA)</li>
                  <li><strong className="text-slate-900">기능성 쿠키 :</strong> 공지 팝업의 &quot;오늘 하루 보지 않기&quot; 설정 유지</li>
                  <li><strong className="text-slate-900">브라우저 단말 저장소 (서버 미전송) :</strong> 모바일 화면 확대/축소 배율 설정 및 제품 검색 화면 상태 임시 유지 (이용자 기기 브라우저 내부에만 저장되며 외부 서버로 전송되지 않습니다)</li>
                </ul>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2 text-xs sm:text-sm text-slate-700">
                <p className="font-bold text-black text-sm">2. 쿠키 및 브라우저 저장소 설정 거부·삭제 방법</p>
                <p>
                  이용자는 웹 브라우저 옵션을 통해 쿠키 저장을 허용하거나 거부할 수 있으며, 저장된 쿠키 및 사이트 데이터를 언제든지 삭제할 수 있습니다.
                </p>
                <ul className="list-disc list-outside space-y-1 pl-4 text-slate-600">
                  <li><strong className="text-slate-900">Chrome :</strong> 우측 상단 메뉴(&#8942;) &gt; 설정 &gt; 개인 정보 보호 및 보안 &gt; 서드파티 쿠키 / 인터넷 사용 기록 삭제</li>
                  <li><strong className="text-slate-900">Microsoft Edge :</strong> 우측 상단 메뉴(&#8943;) &gt; 설정 &gt; 쿠키 및 사이트 권한 &gt; 쿠키 및 사이트 데이터 관리 및 삭제</li>
                  <li><strong className="text-slate-900">Safari (macOS / iOS) :</strong> 설정 &gt; Safari &gt; 개인정보 보호 및 보안 (모든 쿠키 차단 / 방문 기록 및 웹사이트 데이터 지우기)</li>
                </ul>
                <div className="flex items-start gap-1.5 text-black font-semibold pt-1">
                  <span className="shrink-0">※</span>
                  <span>단, 필수 보안 쿠키 저장을 거부할 경우 이메일 본인인증이 필요한 온라인 문의 접수·조회 및 상시 채용 지원 기능 이용에 제한이 있을 수 있습니다.</span>
                </div>
              </div>
            </div>
          </section>

          {/* 제10조 */}
          <section id="article-10" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              제10조 (개인정보 보호책임자 및 개인정보 보호 담당부서)
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              회사는 개인정보 처리에 관한 업무를 총괄해서 책임지고, 개인정보 처리와 관련한 정보주체의 불만 처리, 열람 청구 및 피해구제 등을 위하여 아래와 같이 개인정보 보호 담당부서를 지정하고 있습니다.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gray-200 flex items-center justify-center shrink-0">
                  <Building className="w-5 h-5 text-black" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium">개인정보 보호 담당부서</p>
                  <p className="text-sm sm:text-base font-bold text-black">인사총무팀</p>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gray-200 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-black" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium">전화번호</p>
                  <a href="tel:02-2679-5206" className="text-sm sm:text-base font-bold text-black hover:underline">
                    02-2679-5206
                  </a>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gray-200 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-black" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 font-medium">사업장 소재지</p>
                  <p className="text-xs sm:text-sm font-bold text-black leading-snug">
                    서울특별시 영등포구 선유로 70 우리벤처타운 II 1302호
                  </p>
                </div>
              </div>
            </div>

            <p className="text-slate-700 text-sm sm:text-base pt-1">
              정보주체는 회사의 서비스를 이용하시면서 발생한 모든 개인정보 보호 관련 문의, 열람 청구, 불만 처리 및 피해구제에 관한 사항을 위 담당부서로 문의하실 수 있습니다. 회사는 정보주체의 문의에 대해 지체 없이 답변 및 처리해 드리겠습니다.
            </p>
          </section>

          {/* 제11조 */}
          <section id="article-11" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              제11조 (정보주체의 권익침해 구제방법)
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              정보주체는 개인정보 침해로 인한 구제를 받기 위하여 개인정보분쟁조정위원회, 한국인터넷진흥원 개인정보침해신고센터 등에 분쟁 해결이나 상담 등을 신청할 수 있습니다. 이 밖에 기타 개인정보 침해의 신고·상담에 대하여는 아래의 기관에 문의하시기 바랍니다.
            </p>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <ul className="text-xs sm:text-sm text-slate-700 space-y-2.5">
                <li className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
                  <span className="font-bold text-black">1. 개인정보분쟁조정위원회</span>
                  <span className="flex items-center gap-3 text-slate-600">
                    <span>(국번없이) 1833-6972</span>
                    <a
                      href="https://www.kopico.go.kr"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-slate-800 hover:underline font-medium"
                    >
                      www.kopico.go.kr <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </span>
                </li>
                <li className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
                  <span className="font-bold text-black">2. 개인정보침해신고센터 (한국인터넷진흥원)</span>
                  <span className="flex items-center gap-3 text-slate-600">
                    <span>(국번없이) 118</span>
                    <a
                      href="https://privacy.kisa.or.kr"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-slate-800 hover:underline font-medium"
                    >
                      privacy.kisa.or.kr <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </span>
                </li>
                <li className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
                  <span className="font-bold text-black">3. 대검찰청</span>
                  <span className="flex items-center gap-3 text-slate-600">
                    <span>(국번없이) 1301</span>
                    <a
                      href="https://www.spo.go.kr"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-slate-800 hover:underline font-medium"
                    >
                      www.spo.go.kr <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </span>
                </li>
                <li className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-black">4. 경찰청 사이버수사국</span>
                  <span className="flex items-center gap-3 text-slate-600">
                    <span>(국번없이) 182</span>
                    <a
                      href="https://ecrm.police.go.kr"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-slate-800 hover:underline font-medium"
                    >
                      ecrm.police.go.kr <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </span>
                </li>
              </ul>
            </div>
          </section>

          {/* 제12조 */}
          <section id="article-12" className="space-y-3 scroll-mt-28">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              제12조 (개인정보 처리방침의 변경)
            </h2>
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs sm:text-sm text-slate-700">
              <div className="flex items-start gap-1.5">
                <span className="shrink-0">①</span>
                <span>이 개인정보 처리방침은 <strong className="text-black">2026년 12월 28일</strong>부터 적용됩니다.</span>
              </div>
              <div className="flex items-start gap-1.5">
                <span className="shrink-0">②</span>
                <span>법령·정책 또는 보안기술의 변경에 따라 본 방침의 내용이 추가·삭제 및 수정되는 경우에는 변경 사항 시행 최소 7일 전(정보주체의 권리에 중대한 변경이 있는 경우 최소 30일 전)부터 홈페이지 공지사항 또는 본 페이지를 통하여 고지하겠습니다.</span>
              </div>
              <div className="pt-2 border-t border-slate-200/70">
                <p className="font-bold text-black mb-1">개정 이력</p>
                <ul className="list-disc list-outside pl-4 space-y-1 text-slate-600">
                  <li>현행 개인정보 처리방침 : 2026년 12월 28일 시행 (「개인정보 보호법」 최신 개정 기준 및 실제 홈페이지 처리 현황 반영 전면 개정)</li>
                  <li>이전 개인정보취급방침 : 2013년 08월 01일 ~ 2026년 12월 27일 적용</li>
                </ul>
              </div>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
