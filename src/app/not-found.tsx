import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-white px-6 py-24">
      <div className="max-w-lg w-full text-center space-y-6">
        <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-brand-green">
          404 Not Found
        </p>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight break-keep">
          요청하신 페이지를 찾을 수 없습니다.
        </h1>
        <p className="text-sm sm:text-base text-slate-500 leading-relaxed break-keep">
          주소가 변경되었거나 삭제된 페이지일 수 있습니다. 입력하신 주소를 다시 확인하시거나 다산제약 메인 페이지로 이동해 주세요.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-brand-green hover:bg-brand-green/90 text-white font-bold text-sm shadow-sm transition-colors"
          >
            메인 페이지로 이동
          </Link>
          <Link
            href="/contact/inquiry"
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl border border-slate-200 hover:border-brand-green text-slate-700 hover:text-brand-green font-bold text-sm transition-colors"
          >
            고객 문의
          </Link>
        </div>
      </div>
    </div>
  );
}
