'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import CustomDatePicker from '@/components/CustomDatePicker';
import RichTextEditor from '@/components/RichTextEditor';
import RdIntroContent from '@/components/RdIntroContent';
import RdActivitiesContent from '@/components/RdActivitiesContent';
import { useRouter, useParams } from 'next/navigation';
import { navigationData, GrandMenu } from '@/lib/navigation';
import { parseGreetingData, DEFAULT_GREETING_DATA, GreetingData } from '@/lib/greeting';
import { parseEsgData, DEFAULT_ESG_DATA, EsgData, DEFAULT_CODE_OF_ETHICS_HTML, parseCodeOfEthicsData, DEFAULT_CODE_OF_ETHICS_DATA, CodeOfEthicsData, parseEsgEthicsOverviewData, DEFAULT_ESG_ETHICS_OVERVIEW_DATA, EsgEthicsOverviewData } from '@/lib/esg';
import { 
  LogOut, ShieldAlert, Check, Plus, Trash2, Edit, Save, Settings, GripVertical,
  ChevronRight, ChevronDown, CheckCircle2, ListFilter, Search, Download, Globe, X,
  Heart, BookOpen, MessageSquare, LineChart,
  CheckCircle, ShieldCheck, Truck, Layers, RotateCcw,
  Mail, Send, UploadCloud, Image as ImageIcon, Award, Building2, Users, Zap, Factory, MapPin, Sparkles, Eye, EyeOff, KeyRound, Lock, Unlock
} from 'lucide-react';
import DetailedFinancialTables from '@/components/DetailedFinancialTables';
import CIUsageGuideSection from '@/components/CIUsageGuideSection';
import ExcelDownloadButton from '@/components/ExcelDownloadButton';
import TalentValuesInteractive from '@/components/TalentValuesInteractive';
import CareerProcessAlternating from '@/components/CareerProcessAlternating';
import { parseTalentData, serializeTalentData, DEFAULT_TALENT_DATA, TalentData } from '@/lib/talent';
import { parseCareerProcessData, serializeCareerProcessData, DEFAULT_CAREER_PROCESS_DATA, CareerProcessData } from '@/lib/careerProcess';
import { parseRdIntroData, serializeRdIntroData, DEFAULT_RD_INTRO_DATA, RdIntroData } from '@/lib/rdIntro';
import { parseRdActivitiesData, serializeRdActivitiesData, DEFAULT_RD_ACTIVITIES_DATA, RdActivitiesData } from '@/lib/rdActivities';
import ApiRawContent from '@/components/ApiRawContent';
import CdmoContent from '@/components/CdmoContent';
import ESGEthicsSection from '@/components/ESGEthicsSection';
import HistoryAccordion from '@/components/HistoryAccordion';
import GlobalFacilitiesMap from '@/components/GlobalFacilitiesMap';
import LocationMapSection from '@/components/LocationMapSection';
import PhilosophyGraphic from '@/components/PhilosophyGraphic';
import AdminActivityLogsView from '@/components/AdminActivityLogsView';
import AdminPasswordChangeModal from '@/components/AdminPasswordChangeModal';
import AdminBackupSettingsView from '@/components/AdminBackupSettingsView';
import { parseBusinessApiData, serializeBusinessApiData, DEFAULT_BUSINESS_API_DATA, BusinessApiData } from '@/lib/businessApi';
import { parseBusinessCdmoData, serializeBusinessCdmoData, DEFAULT_BUSINESS_CDMO_DATA, BusinessCdmoData } from '@/lib/businessCdmo';
import { sanitizeHtml, sanitizeUrl } from '@/lib/sanitize';


const seoSubpages: { [key: string]: { key: string; label: string }[] } = {
  'seo/main': [],
  'seo/about': [
    { key: 'seo/about', label: 'About Us 카테고리 전체' },
    { key: 'seo/about/intro', label: '기업개요' },
    { key: 'seo/about/business-area', label: '사업영역' },
    { key: 'seo/about/history', label: '연혁' },
    { key: 'seo/about/ci', label: 'CI' },
    { key: 'seo/about/facilities', label: '공장 및 연구소' },
    { key: 'seo/about/location', label: '찾아오시는 길' },
    { key: 'seo/about/esg/ethics', label: '윤리경영' },
    { key: 'seo/about/esg/environment', label: '환경경영' },
    { key: 'seo/about/esg/safety', label: '안전보건경영' },
    { key: 'seo/about/ir/announcement', label: '공시정보' },
    { key: 'seo/about/ir/financial', label: '재무정보' },
    { key: 'seo/about/ir/news', label: 'IR News' },
  ],
  'seo/business': [
    { key: 'seo/business', label: 'Business 카테고리 전체' },
    { key: 'seo/business/finished/search', label: '제품검색' },
    { key: 'seo/business/finished/pharmacy', label: '판매약국찾기' },
    { key: 'seo/business/finished/news', label: '제품소식' },
    { key: 'seo/business/api/raw', label: 'API' },
    { key: 'seo/business/cdmo/quality', label: 'CDMO 서비스 품질' },
    { key: 'seo/business/cdmo/advantages', label: 'CDMO 특장점' },
    { key: 'seo/business/cdmo/logistics', label: 'CDMO 물류' },
  ],
  'seo/rd': [
    { key: 'seo/rd', label: 'R&D 카테고리 전체' },
    { key: 'seo/rd/intro', label: '연구소 소개' },
    { key: 'seo/rd/activities', label: '연구 활동' },
    { key: 'seo/rd/pipeline', label: '파이프라인' },
  ],
  'seo/contact': [
    { key: 'seo/contact', label: 'Contact 카테고리 전체' },
    { key: 'seo/contact/newsroom/press', label: '보도자료' },
    { key: 'seo/contact/newsroom/media', label: '홍보자료실' },
    { key: 'seo/contact/careers/talent', label: '인재상' },
    { key: 'seo/contact/careers/process', label: '채용프로세스' },
    { key: 'seo/contact/careers/jobs', label: '채용공고' },
    { key: 'seo/contact/inquiry', label: '고객 문의' },
    { key: 'seo/contact/inquiry/check', label: '문의 확인' },
  ],
};

const DEFAULT_ANNOUNCEMENT_CONTENT = '주주 중심 경영과 공정한 기업 가치 평가|다산제약의 경영 실적 및 투자 공시 자료는 관련 법령에 의거하여 명확하고 성실하게 공개되고 있습니다. 주주 및 투자자 여러분의 이해를 돕기 위해 실시간 재무 핵심 지표를 제공합니다.|https://dart.fss.or.kr/html/search/SearchCompanyIR3_M.html?textCrpNM=%EB%8B%A4%EC%82%B0%EC%A0%9C%EC%95%BD';

const DEFAULT_FINANCIAL_CONTENT = `주주 중심 경영과 공정한 기업 가치 평가
다산제약의 경영 실적 및 투자 공시 자료는 관련 법령에 의거하여 명확하고 성실하게 공개되고 있습니다. 주주 및 투자자 여러분의 이해를 돕기 위해 실시간 재무 핵심 지표를 제공합니다.
2023년 (개별)|2024년 (개별)|2025년 (연결)
매출액 | 79,275 | 92,734 | 110,191
영업이익 | 2,389 | 6,068 | 338
R&D 투자액 | 9,500 | 12,000 | 13,500
유동자산 | 42,060 | 49,466 | 67,118
비유동자산 | 31,197 | 38,595 | 43,297
자산총계 | 73,257 | 88,061 | 110,415
유동부채 | 39,071 | 42,281 | 61,929
비유동부채 | 11,223 | 14,582 | 12,099
부채총계 | 50,294 | 56,863 | 74,028
자본금 | 1,120 | 1,120 | 1,120
자본잉여금 | 3,583 | 3,583 | 3,583
기타자본 | -7,766 | -7,766 | -7,966
이익잉여금 | 26,153 | 34,249 | 39,645
비지배지분 | -131 | 17 | -185
자본총계 | 22,963 | 31,198 | 36,387
유동자산 | 41,899 | 49,031 | 65,211
비유동자산 | 31,032 | 38,621 | 45,426
자산총계 | 72,931 | 87,652 | 110,637
유동부채 | 38,309 | 41,738 | 61,197
비유동부채 | 11,223 | 14,582 | 11,887
부채총계 | 49,532 | 56,320 | 73,084
자본금 | 1,120 | 1,120 | 1,120
자본잉여금 | 3,583 | 3,583 | 3,583
기타자본 | -7,766 | -7,766 | -7,766
이익잉여금 | 26,462 | 34,395 | 40,616
자본총계 | 23,399 | 31,332 | 37,553
매출액 | 80,027 | 93,817 | 110,191
매출원가 | 48,409 | 48,242 | 58,375
매출총이익 | 31,618 | 45,575 | 51,816
판매관리비 | 29,751 | 39,414 | 51,478
연구개발비 | 1,561 | 1,682 | 2,304
영업이익 | 1,867 | 6,161 | 338
영업외손익 | -1,821 | 2,086 | 2,900
세전이익 | 46 | 8,247 | 3,238
매출액 | 79,275 | 92,734 | 106,877
매출원가 | 47,876 | 47,915 | 56,109
매출총이익 | 31,399 | 44,819 | 50,768
판매관리비 | 29,010 | 38,751 | 49,369
연구개발비 | 2,246 | 3,160 | 2,766
영업이익 | 2,389 | 6,068 | 1,399
영업외손익 | -1,842 | 2,082 | 3,148
세전이익 | 547 | 8,150 | 4,547
기타포괄손익누계액 | 4 | -5 | 190`;

// Module-level caches to prevent screen blink on navigation
let cachedUser: { username: string; name: string; role: string } | null = null;
let cachedAuthChecked = false;
let cachedSidebarOpenKeys: { [key: string]: boolean } | null = null;
const staticContentCache = new Map<string, string>();

export default function AdminDashboardPage() {
  const router = useRouter();
  const params = useParams();

  // Instant client-side subpath resolution without server routing flashes
  const initialSubPath = useMemo(() => {
    if (typeof window !== 'undefined') {
      const pathname = window.location.pathname;
      return pathname.replace(/^\/management\/dashboard\/?/, '').replace(/^\//, '');
    }
    const slugParam = params?.slug;
    if (Array.isArray(slugParam)) return slugParam.join('/');
    return slugParam ? String(slugParam) : '';
  }, []);

  const [currentSubPath, setCurrentSubPath] = useState<string>(initialSubPath);
  const [activeFacilitySlideIdx, setActiveFacilitySlideIdx] = useState<number>(0);

  // Handle browser back/forward buttons seamlessly
  useEffect(() => {
    const handlePopState = () => {
      const pathname = window.location.pathname;
      const stripped = pathname.replace(/^\/management\/dashboard\/?/, '').replace(/^\//, '');
      setCurrentSubPath(stripped);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (pathOrSubPath: string, replace = false) => {
    const cleanSubPath = pathOrSubPath
      .replace(/^\/management\/dashboard\/?/, '')
      .replace(/^\//, '');
    if (currentSubPath === cleanSubPath) return;
    setCurrentSubPath(cleanSubPath);
    const targetUrl = cleanSubPath ? `/management/dashboard/${cleanSubPath}` : '/management/dashboard';
    if (replace) {
      window.history.replaceState(null, '', targetUrl);
    } else {
      window.history.pushState(null, '', targetUrl);
    }
  };

  // Auth checking with module cache to avoid flash
  const [checkingAuth, setCheckingAuth] = useState(!cachedAuthChecked);
  const [currentUser, setCurrentUser] = useState<{ username: string; name: string; role: string } | null>(cachedUser);

  // Admin users management states (super_admin only)
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminModalMode, setAdminModalMode] = useState<'create' | 'edit'>('create');
  const [editingAdminId, setEditingAdminId] = useState<number | null>(null);
  const [newAdminUsername, setNewAdminUsername] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState('editor');
  const [newAdminMustChangePassword, setNewAdminMustChangePassword] = useState(true);
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [unlockingAdminId, setUnlockingAdminId] = useState<number | null>(null);
  const [editingAdminLocked, setEditingAdminLocked] = useState(false);
  const [editingAdminInactiveDays, setEditingAdminInactiveDays] = useState(0);

  // Dynamic lists
  const [pipelines, setPipelines] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [productSearchQuery, setProductSearchQuery] = useState('');
  const [productCurrentPage, setProductCurrentPage] = useState(1);
  const adminProductsPerPage = 10;
  const [newsList, setNewsList] = useState<any[]>([]);
  const [newsListCategory, setNewsListCategory] = useState<string | null>(null);
  const newsFetchSeqRef = useRef(0);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [inquiryCategoryFilter, setInquiryCategoryFilter] = useState<'all' | 'careers' | 'product' | 'sales' | 'corruption' | 'ci'>('all');
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [showVisitorModal, setShowVisitorModal] = useState(false);
  const [selectedVisitorDate, setSelectedVisitorDate] = useState<string | null>(null);
  const [backupLogs, setBackupLogs] = useState<any[]>([]);

  // Email resend modal states
  const [showResendModal, setShowResendModal] = useState(false);
  const [resendInquiry, setResendInquiry] = useState<any>(null);
  const [resendTargetEmail, setResendTargetEmail] = useState('');
  const [isResendingEmail, setIsResendingEmail] = useState(false);

  // Password change modal states (initial temp password / 180-day expiry prompt + manual change)
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordModalMode, setPasswordModalMode] = useState<'initial' | 'expired' | 'manual'>('manual');
  const [passwordAgeDays, setPasswordAgeDays] = useState<number>(0);

  // Static content state
  const [staticContent, setStaticContent] = useState('');
  const [isHidden, setIsHidden] = useState(false);
  const [isMainProductsHidden, setIsMainProductsHidden] = useState(false);
  const [isEngButtonHidden, setIsEngButtonHidden] = useState(true);
  const [savingStatic, setSavingStatic] = useState(false);
  const [activeIntroTab, setActiveIntroTab] = useState('about/intro');
  const [activeSeoTab, setActiveSeoTab] = useState('seo/main');
  const [activeSeoSubpage, setActiveSeoSubpage] = useState('seo/main');
  const [showDataDropdown, setShowDataDropdown] = useState(false);
  const [previewWidthMode, setPreviewWidthMode] = useState<'hidden' | 'normal' | 'wide' | 'expanded'>('wide');
  const [financialEditorTab, setFinancialEditorTab] = useState<'summary' | 'cons_bs' | 'sep_bs' | 'cons_is' | 'sep_is'>('summary');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('dasan_preview_width_mode');
      if (saved === 'hidden' || saved === 'normal' || saved === 'wide' || saved === 'expanded') {
        setPreviewWidthMode(saved);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSetPreviewWidthMode = (mode: 'hidden' | 'normal' | 'wide' | 'expanded') => {
    setPreviewWidthMode(mode);
    try {
      localStorage.setItem('dasan_preview_width_mode', mode);
    } catch {
      // ignore
    }
  };

  // UI status
  const [loadingData, setLoadingData] = useState(false);
  const [sidebarOpenKeys, setSidebarOpenKeys] = useState<{ [key: string]: boolean }>(() => {
    if (cachedSidebarOpenKeys) return cachedSidebarOpenKeys;
    const initialKeys: { [key: string]: boolean } = {
      'Company': false,
      'Innovation': false,
      'Product': false,
      'Business': false,
      'CDMO': false,
      'Connect': false,
    };
    const matched = navigationData.find(grand => 
      grand.majors.some(major => 
        (major.link && (major.link.replace(/^\//, '') === initialSubPath || (major.link === '/business/cdmo' && initialSubPath.startsWith('business/cdmo')) || (major.link === '/business/api/raw' && (initialSubPath === 'business/api' || initialSubPath === 'business/api/raw')))) ||
        major.subMenus.some(sub => sub.link.replace(/^\//, '') === initialSubPath)
      )
    );
    if (matched) {
      initialKeys[matched.name] = true;
    }
    return initialKeys;
  });

  // Modal / Editor form states
  const [showFormModal, setShowFormModal] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [activeItem, setActiveItem] = useState<any>(null);

  // Form Fields
  // Product fields
  const [prodName, setProdName] = useState('');
  const [prodEngName, setProdEngName] = useState('');
  const [prodType, setProdType] = useState('전문의약품');
  const [prodEfficacy, setProdEfficacy] = useState('');
  const [prodConsonant, setProdConsonant] = useState('ㄱ');
  const [prodFileUrl, setProdFileUrl] = useState('');
  const [prodFileName, setProdFileName] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodIngredient, setProdIngredient] = useState('');
  const [prodContent, setProdContent] = useState('');
  const [prodReferenceDrug, setProdReferenceDrug] = useState('');
  const [prodEfficacyDetail, setProdEfficacyDetail] = useState('');
  const [prodAppearance, setProdAppearance] = useState('');
  const [prodIngredientDetail, setProdIngredientDetail] = useState('');
  const [prodUsageCapacity, setProdUsageCapacity] = useState('');
  const [prodStorageMethod, setProdStorageMethod] = useState('');
  const [prodPackagingUnit, setProdPackagingUnit] = useState('');
  const [prodInsuranceCode, setProdInsuranceCode] = useState('');
  const [prodInsurancePrice, setProdInsurancePrice] = useState('');
  const [prodPrecautions, setProdPrecautions] = useState('');
  const [prodDrugInfoUrl, setProdDrugInfoUrl] = useState('');
  const [uploadingProdFile, setUploadingProdFile] = useState(false);

  // Pipeline fields
  const [pipeCategory, setPipeCategory] = useState('개량신약');
  const [pipeProject, setPipeProject] = useState('');
  const [pipeDisease, setPipeDisease] = useState('');
  const [pipePhase, setPipePhase] = useState('기초연구');
  const [pipePartner, setPipePartner] = useState('');

  // News fields
  const [newsTitle, setNewsTitle] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsFileUrl, setNewsFileUrl] = useState('');
  const [newsFileName, setNewsFileName] = useState('');
  const [newsSubCategory, setNewsSubCategory] = useState<string>('신제품');
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadingCiLogo, setUploadingCiLogo] = useState(false);
  const [uploadingHeroBanner, setUploadingHeroBanner] = useState(false);

  // Job fields
  const [jobType, setJobType] = useState('신입/경력');
  const [jobQualifications, setJobQualifications] = useState('');
  const [jobDeadline, setJobDeadline] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  // Inquiries Detail
  const [selectedInquiry, setSelectedInquiry] = useState<any>(null);

  // Popups Management
  const [popups, setPopups] = useState<any[]>([]);
  const [popupTitle, setPopupTitle] = useState('');
  const [popupContent, setPopupContent] = useState('');
  const [popupLinkUrl, setPopupLinkUrl] = useState('');
  const [popupStartDate, setPopupStartDate] = useState('');
  const [popupEndDate, setPopupEndDate] = useState('');
  const [popupIsActive, setPopupIsActive] = useState(true);
  const [popupWidth, setPopupWidth] = useState(400);
  const [popupHeight, setPopupHeight] = useState(400);
  const [popupTop, setPopupTop] = useState(100);
  const [popupLeft, setPopupLeft] = useState(100);

  // Phase Manager States
  const [showPhaseManager, setShowPhaseManager] = useState(false);
  const [editingPhases, setEditingPhases] = useState<string[]>([]);
  const [newPhaseName, setNewPhaseName] = useState('');
  const [isSavingPhases, setIsSavingPhases] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [hideProjectName, setHideProjectName] = useState(false);
  const [editingHideProjectName, setEditingHideProjectName] = useState(false);

  // Category Manager States
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [editingCategories, setEditingCategories] = useState<string[]>([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isSavingCategories, setIsSavingCategories] = useState(false);
  const [draggedCatIndex, setDraggedCatIndex] = useState<number | null>(null);
  const [dynamicCategories, setDynamicCategories] = useState<string[]>(['바이오신약', '합성신약', '제네릭']);

  // Pipeline Reorder States
  const [draggedPipelineIndex, setDraggedPipelineIndex] = useState<number | null>(null);
  const [isPipelineOrderChanged, setIsPipelineOrderChanged] = useState(false);
  const [isSavingPipelineOrder, setIsSavingPipelineOrder] = useState(false);

  // Consonant list for dropdown
  const consonants = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  const [dynamicPhases, setDynamicPhases] = useState<string[]>(['기초연구', '전임상', '임상 1상', '임상 2상', '임상 3상', '허가']);

  const getCleanSubjectAndPrefix = (subject: string) => {
    let prefix = '';
    let clean = subject || '';
    if (clean.startsWith('[제품 문의]')) {
      prefix = '제품 문의';
      clean = clean.substring('[제품 문의]'.length).trim();
    } else if (clean.startsWith('[영업 문의]')) {
      prefix = '영업 문의';
      clean = clean.substring('[영업 문의]'.length).trim();
    } else if (clean.startsWith('[부패신고 문의]')) {
      prefix = '부패신고';
      clean = clean.substring('[부패신고 문의]'.length).trim();
    } else if (clean.startsWith('[1:1 문의]')) {
      prefix = '1:1 문의';
      clean = clean.substring('[1:1 문의]'.length).trim();
    } else if (clean.startsWith('[상시 채용지원]')) {
      prefix = '상시 채용';
      clean = clean.substring('[상시 채용지원]'.length).trim();
    } else if (clean.startsWith('[CI 사용 신청]')) {
      prefix = 'CI 사용 신청';
      clean = clean.substring('[CI 사용 신청]'.length).trim();
    }
    return { prefix, clean };
  };

  const getFilteredInquiries = () => {
    if (currentSubPath === 'contact/inquiry') {
      return inquiries.filter(inq => inq.subject.startsWith('[제품 문의]'));
    }
    if (currentSubPath === 'contact/inquiry/sales') {
      return inquiries.filter(inq => inq.subject.startsWith('[영업 문의]'));
    }
    if (currentSubPath === 'contact/inquiry/corruption') {
      return inquiries.filter(inq => inq.subject.startsWith('[부패신고 문의]'));
    }
    if (currentSubPath === 'contact/careers/jobs') {
      return inquiries.filter(inq => inq.subject.startsWith('[상시 채용지원]'));
    }
    if (currentSubPath === 'inquiries' || currentSubPath === 'contact/inquiry/check') {
      if (inquiryCategoryFilter === 'careers') return inquiries.filter(inq => inq.subject.startsWith('[상시 채용지원]'));
      if (inquiryCategoryFilter === 'product') return inquiries.filter(inq => inq.subject.startsWith('[제품 문의]'));
      if (inquiryCategoryFilter === 'sales') return inquiries.filter(inq => inq.subject.startsWith('[영업 문의]'));
      if (inquiryCategoryFilter === 'corruption') return inquiries.filter(inq => inq.subject.startsWith('[부패신고 문의]'));
      if (inquiryCategoryFilter === 'ci') return inquiries.filter(inq => inq.subject.startsWith('[CI 사용 신청]'));
      return inquiries;
    }
    return inquiries;
  };
  const filteredInquiries = getFilteredInquiries();

  // 1. Session check
  useEffect(() => {
    fetch('/api/management/auth')
      .then(res => res.json())
      .then(data => {
        if (!data.authenticated) {
          cachedUser = null;
          cachedAuthChecked = false;
          router.push('/management/login');
        } else {
          cachedUser = data.user;
          cachedAuthChecked = true;
          setCurrentUser(data.user);
          setCheckingAuth(false);
          if (data.mustChangePassword) {
            let deferredUser = '';
            try {
              deferredUser = sessionStorage.getItem('dasan_pwd_notice_deferred') || '';
            } catch {}
            if (deferredUser !== data.user?.username) {
              setPasswordModalMode('initial');
              setShowPasswordModal(true);
            }
          } else if (data.passwordExpired) {
            setPasswordAgeDays(Number(data.daysSincePasswordChange || 180));
            let deferredUser = '';
            try {
              deferredUser = sessionStorage.getItem('dasan_pwd_notice_deferred') || '';
            } catch {}
            if (deferredUser !== data.user?.username) {
              setPasswordModalMode('expired');
              setShowPasswordModal(true);
            }
          }
        }
      })
      .catch(() => {
        cachedUser = null;
        cachedAuthChecked = false;
        router.push('/management/login');
      });
  }, [router]);

  // Redirection guard for connect_editor role
  useEffect(() => {
    if (checkingAuth || !currentUser) return;
    if (currentUser.username === 'editor3') {
      if (currentSubPath !== 'business/finished/search') {
        navigateTo('business/finished/search', true);
      }
    } else if (currentUser.username === 'junmyoung.lee') {
      if (
        currentSubPath !== 'rd/intro' &&
        currentSubPath !== 'rd/activities' &&
        currentSubPath !== 'rd/pipeline'
      ) {
        navigateTo('rd/intro', true);
      }
    } else if (currentUser.username === 'mkkim') {
      if (currentSubPath !== 'about/ir/news') {
        navigateTo('about/ir/news', true);
      }
    } else if (currentUser.role === 'connect_editor') {
      if (
        currentSubPath !== 'contact/newsroom/press' &&
        currentSubPath !== 'contact/newsroom/media'
      ) {
        navigateTo('contact/newsroom/press', true);
      }
    }
  }, [currentSubPath, currentUser, checkingAuth]);

  // 2. Fetch data based on the active path
  useEffect(() => {
    if (checkingAuth) return;
    if (currentUser?.username === 'mkkim' && currentSubPath !== 'about/ir/news') return;

    // Reset modals & detail views
    setShowFormModal(false);
    setSelectedInquiry(null);

    // Automatically open corresponding grand menu in sidebar based on currentSubPath
    const matchedGrand = navigationData.find(grand => 
      grand.majors.some(major => 
        (major.link && (major.link.replace(/^\//, '') === currentSubPath || (major.link === '/business/cdmo' && currentSubPath.startsWith('business/cdmo')) || (major.link === '/business/api/raw' && (currentSubPath === 'business/api' || currentSubPath === 'business/api/raw')))) ||
        major.subMenus.some(sub => sub.link.replace(/^\//, '') === currentSubPath)
      )
    );
    if (matchedGrand) {
      setSidebarOpenKeys(prev => {
        if (prev[matchedGrand.name]) return prev;
        const updated = {
          ...prev,
          [matchedGrand.name]: true
        };
        cachedSidebarOpenKeys = updated;
        return updated;
      });
    }

    // Decide what to fetch
    if (currentSubPath === 'rd/pipeline') {
      fetchPipelines();
    } else if (currentSubPath === 'business/finished/search') {
      fetchProducts();
      fetchMainProductsSetting();
    } else if (
      currentSubPath === 'contact/newsroom/press' ||
      currentSubPath === 'contact/newsroom/media' ||
      currentSubPath === 'about/ir/news' ||
      currentSubPath === 'contact/careers/jobs' ||
      currentSubPath === 'business/finished/news'
    ) {
      fetchNews(getNewsCategory(currentSubPath));
    } else if (
      currentSubPath === 'contact/inquiry' ||
      currentSubPath === 'contact/inquiry/sales' ||
      currentSubPath === 'contact/inquiry/corruption' ||
      currentSubPath === 'contact/inquiry/check' ||
      currentSubPath === 'inquiries'
    ) {
      fetchInquiries();
    } else if (currentSubPath === 'admin-users') {
      fetchAdminUsers();
    } else if (currentSubPath === 'popups') {
      fetchPopups();
    } else if (currentSubPath === 'backup-settings') {
      fetchBackupLogs();
    } else if (currentSubPath === 'activity-logs') {
      // Handled inside AdminActivityLogsView
    } else if (currentSubPath === 'main-settings') {
      fetchMainProductsSetting();
      fetchEngButtonSetting();
    } else if (currentSubPath === '') {
      fetchInquiries();
      fetchProducts();
      fetchPipelines();
      fetchDashboardStats();
      fetchMainProductsSetting();
      fetchEngButtonSetting();
    } else if (currentSubPath !== '') {
      if (currentSubPath === 'seo-settings') {
        fetchMainProductsSetting();
        fetchEngButtonSetting();
      }
      // It's a static content page (e.g. about/intro, about/esg/ethics, etc.)
      const keyToLoad = currentSubPath === 'about/intro' 
        ? activeIntroTab 
        : currentSubPath === 'seo-settings'
        ? activeSeoTab
        : currentSubPath;

      if (currentSubPath !== 'about/intro' && currentSubPath !== 'seo-settings') {
        setActiveIntroTab('about/intro');
        setActiveSeoTab('seo/main');
      }
      fetchStaticContent(keyToLoad);
    }
  }, [currentSubPath, checkingAuth, currentUser, activeIntroTab, activeSeoTab]);

  // news category mapper
  const getNewsCategory = (path: string) => {
    if (path === 'business/finished/news') return 'product';
    if (path === 'contact/newsroom/press') return 'press';
    if (path === 'contact/newsroom/media') return 'media';
    if (path === 'about/ir/announcement') return 'announcement';
    if (path === 'about/ir/financial') return 'financial';
    if (path === 'about/ir/news') return 'ir';
    if (path === 'contact/careers/jobs') return 'jobs';
    return 'press';
  };

  const getNewsCategoryLabel = (cat: string) => {
    if (cat === 'press') return '보도자료';
    if (cat === 'media') return '홍보자료실';
    if (cat === 'announcement') return '공시정보';
    if (cat === 'financial') return '재무정보';
    if (cat === 'ir') return 'IR News';
    if (cat === 'product') return '제품소식';
    if (cat === 'jobs') return '채용공고';
    return '글';
  };

  // Helper: Fetch Functions
  const fetchPipelines = async () => {
    setLoadingData(true);
    try {
      const [res, phasesRes, categoriesRes] = await Promise.all([
        fetch('/api/pipeline'),
        fetch('/api/pipeline/phases'),
        fetch('/api/pipeline/categories')
      ]);
      const data = await res.json();
      const phasesData = await phasesRes.json();
      const categoriesData = await categoriesRes.json();
      
      setPipelines(Array.isArray(data) ? data : []);
      if (phasesData) {
        if (phasesData.phases) setDynamicPhases(phasesData.phases);
        if (phasesData.hideProjectName !== undefined) setHideProjectName(!!phasesData.hideProjectName);
      }
      if (categoriesData && categoriesData.categories) {
        setDynamicCategories(categoriesData.categories);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingData(false);
    }
  };

  const fetchProducts = async () => {
    setLoadingData(true);
    try {
      const res = await fetch('/api/products', { cache: 'no-store' });
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingData(false);
    }
  };

  const fetchNews = async (category: string) => {
    const seq = ++newsFetchSeqRef.current;
    setLoadingData(true);
    setNewsListCategory((prev) => (prev === category ? prev : null));
    try {
      const res = await fetch(`/api/news?category=${encodeURIComponent(category)}`, { cache: 'no-store' });
      const data = await res.json();
      if (newsFetchSeqRef.current !== seq) return;
      setNewsList(Array.isArray(data) ? data : []);
      setNewsListCategory(category);
    } catch (e) {
      console.error(e);
    } finally {
      if (newsFetchSeqRef.current === seq) {
        setLoadingData(false);
      }
    }
  };

  const fetchInquiries = async () => {
    setLoadingData(true);
    try {
      const res = await fetch('/api/inquiries?admin=true');
      const data = await res.json();
      setInquiries(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingData(false);
    }
  };

  const fetchDashboardStats = async () => {
    try {
      const res = await fetch('/api/management/stats');
      if (res.ok) {
        const data = await res.json();
        setDashboardStats(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchStaticContent = async (key: string) => {
    if (staticContentCache.has(key)) {
      setStaticContent(staticContentCache.get(key)!);
    }
    const defaultCiContent = [
      '육각형 심볼은 분자 구조와 함께 안정성과 신뢰를 상징하며, 대각선으로 절제된 워드마크는 혁신성과 기술적 진보를 표현합니다. 내부의 흐름형 그래픽(그라데이션-잎)은 생명과 기술의 연결을 의미하고, 그린 컬러는 생명·친환경·신뢰의 가치를 담고 있습니다.',
      '',
      'DASAN GREEN',
      'RGB: 0, 137, 83 | HEX: #008953',
      '#008953',
      '생명력, 인류의 건강, 지속 가능한 경영 가치 상징',
      'DASAN CHARCOAL',
      'RGB: 99, 102, 106 | HEX: #63666A',
      '#63666A',
      '기술적인 전문성, 정직한 기업 경영과 신뢰성 상징',
      '/clear_space_grid.png',
      '다산제약 브랜드 아이덴티티를 대표하는 메인 로고입니다. 대내외 다양한 커뮤니케이션에 최우선으로 사용합니다.<br/>다산제약의 메인 로고는 각 형태에 따라 비례를 조정한 것이므로, 글자와 도형의 형태, 굵기, 비례 등을 임의로 변경할 수 없습니다.',
      '시그니처 조합형(가로, 세로, 워드마크)',
      '로고 최상의 시각적 효과, 가독성 및 식별을 보장하기 위해 단독 적용 시 최소 사용 여백을 유지해야 합니다. 표시된 심볼 주변 공간은 최소 여백을 나타내며 이 공간에는 다른 요소가 나타나지 않도록 적용하여야 합니다.<br/><strong>(서브 로고형도 동일하게 적용합니다.)</strong><br/><br/>최소 공간 규정의 기준 단위(X)는 심볼(육각형)의 절반 높이를 기준으로 설정한 가상선과 워드마크(DASAN) 상단 간의 거리에서 도출하였습니다. 이는 심볼과 워드마크 간의 구조적 비례 관계를 반영한 값으로, 로고의 일체감과 시각적 균형을 유지하기 위한 기준입니다.',
      'DASAN LIGHT GREEN',
      'RGB: 132, 189, 0 | HEX: #84BD00',
      '#84BD00',
      '생동감과 확장성을 담은 컬러로, 브랜드에 유연한 흐름과 밝은 에너지를 더해주는 보조 컬러',
      '/clear_space_grid.png'
    ].join('\n');

    const defaultFacilitiesContent = [
      '연구개발에서 생산, 글로벌 시장 진출까지 유기적으로 연결된 다산제약의 핵심 거점입니다.',
      '수원 중앙연구소',
      '경기 수원시 영통구 신원로 304 (원천동) 이노플렉스 3동 306호',
      '약물전달시스템(DDS) 플랫폼 설계, 복합 개량신약 제제 연구, 원료의약품(API) 고효율 합성 공정 개발',
      '고해상도 분광광도계, 초고성능 액체크로마토그래피(UPLC), 나노 입자 입도분석기 등 최첨단 제제 분석 설비 보유',
      '아산 제1공장',
      '충청남도 아산시 도고면 덕암산로 342',
      '완제의약품 (정제, 캡슐제, 유동층 과립제품 등)',
      '독일 Glatt社 최첨단 유동층 코팅기 (GPCG-300, GPCG-120), 초고속 이중정 타정기, 중앙 자동화 컨트롤 모니터링 시스템',
      '연간 최대 9억 정 규모 고형제 생산 라인',
      '아산 제2공장',
      '충청남도 아산시 도고면 덕암산로 381',
      '의약품 포장 공정 자동화 및 스마트 물류창고',
      '독일 및 이탈리아산 고속 블리스터(Alu-Alu, PVC/PVDC) 포장기, 카토너 카운터 일원화 라인, 실시간 온습도 조절 항온물류창고',
      '정제 선별 고해상도 인쇄 선별 장치, 고성능 스마트 집진 시스템',
      '/global_infrastructure_highway.jpg'
    ].join('\n');

    const defaultLocationContent = [
      '서울 사무실',
      '경영총괄, 해외 영업본부, 마케팅 전략부서',
      '37.5186,126.8906',
      '다산제약 서울 사무실',
      '서울특별시 영등포구 선유로 70 우리벤처타운 II 1302호',
      '02-2627-5300',
      '2호선 문래역 3번 출구 도보 8분|2/5호선 영등포구청역 6번 출구 도보 10분',
      '우리벤처타운 정류장 하차|지선 6625, 6640A번 / 마을 영등포05번',
      '수원 중앙연구소',
      'DDS 제제 연구, 유기합성 연구',
      '37.266205,127.054366',
      '다산제약 수원 중앙연구소',
      '경기 수원시 영통구 신원로 304 (원천동) 이노플렉스 3동 306호',
      '031-546-8200',
      '수인분당선 영통역 또는 청명역 하차 후 시내버스 환승 이용|수인분당선 망포역 4번 출구 도보 15분 (또는 버스 환승)',
      '이노플렉스 정류장 하차|일반 62-1, 82-1, 99번 / 마을 55번',
      '아산 제1공장',
      '완제의약품 생산본부',
      '36.7589,126.8687',
      '다산제약 아산 제1공장',
      '충청남도 아산시 도고면 덕암산로 342 (와산리 10번지)',
      '041-543-5311',
      '1호선 신창역(순천향대) 하차 후 택시 이동 (약 10분)|도고온천역(장항선) 하차 후 택시 이용',
      '와산1리 정류장 하차 후 도보 2분|아산 시내버스 400번대 노선 이용',
      '아산 제2공장',
      '최첨단 스마트 패키징 & 대량생산 라인',
      '36.7621,126.8698',
      '다산제약 아산 제2공장',
      '충청남도 아산시 도고면 덕암산로 381 (와산리 30번지)',
      '041-428-9484',
      '1호선 신창역(순천향대) 하차 후 택시 이동 (약 10분)|도고온천역(장항선) 하차 후 택시 이용',
      '와산1리 정류장 하차 후 도보 2분|아산 시내버스 400번대 노선 이용',
      '중국 선양연구소',
      '',
      '41.6906,123.4779',
      '다산제약 중국 선양연구소',
      'Room 310, Building F9, Shangshengou Village, Hunnan District, Shenyang, Liaoning, China 110179',
      '',
      '선양 트램 1·2호선 궈지롼젠위안(国际软件园)역 하차|선양 지하철 2호선 취안윈루(全运路)역 또는 바이타허루(白塔河路)역 하차 후 택시 이동',
      '선양국제소프트웨어파크(Shenyang International Software Park) 방면 버스 이용|상성거우(上深沟, Shangshengou) 또는 소프트웨어파크 F동 인근 하차',
      '중국 안후이성 공장',
      '',
      '32.674439,118.916379',
      '다산제약 중국 안후이성 공장 (안휘허이다산의약)',
      '安徽省滁州市天长市滁州高新技术产业开发区经十一路8号 (안후이성 추저우시 톈창시 추저우 고신기술산업개발구 징11로 8호)',
      '',
      '난징 루커우 국제공항(NKG) 또는 톈창시 시외버스터미널 연계 차량 이동|고속철도 추저우역(滁州站) 또는 난징남역(南京南站) 하차 후 차량 이동',
      '톈창시(天长市) 시외버스터미널 또는 시내에서 고신기술개발구(高新区) 방면 시내버스 또는 택시 이용|추저우 고신기술산업개발구 징11로(经十一路) 방면 하차',
      '/location_hero.jpg'
    ].join('\n');

    const defaultHistoryContent = [
      '성장 연혁 (History)|원천기술 확보에서 글로벌 고성장·고수익 창출 기업으로 도약해 온 다산제약의 발자취입니다.',
      'ERA:2022 ~ Present|도약기',
      "YEAR:2026|• 창립 30주년 'VISION 2030' 선포 / 보건복지부 첨단의료산업선도기반실증 지원사업 선정 / 수원특례시 투자협약 체결 / 일본 PMDA GMP 실사 적합 판정 / 교육부 ANCHOR 인재육성사업 참여(단국대학교) / 중국 톈창시 합자법인 기술도입 협약 체결",
      "YEAR:2025|• 매출 1,000억 원 달성 / ESG경영시스템 인증 및 환경경영시스템(ISO 14001) 인증 획득 / 환경부 한국환경공단 스마트생태공장 구축 사업 선정 / '참 좋은 중소기업' 중소벤처기업부 장관상 수상 / 과학기술정보통신부 우수 기업부설연구소 지정",
      "YEAR:2024|• 중소벤처기업부 글로벌 강소기업 1000+ 프로젝트 선정 / 식약처 공급망 안정화 선도 사업자 선정 / 안전보건경영시스템(ISO 45001) 인증 획득 / 중국 '안휘허이다산의약유한회사' 합작법인 설립",
      'YEAR:2023|• 부패방지경영시스템(ISO 37001) 인증 획득 / 중국 의약품생산허가증(MAH) 취득',
      'YEAR:2022|• 무역의 날 산업부 장관 표창 및 700만 불 수출의 탑 수상 / 혁신성장 유공 중소기업 장관상 수상 / 의약품 수출 분야 보건복지부 장관상 수상 / 4년 연속 청년친화 강소기업 선정',
      'ERA:2013 ~ 2021|성장기',
      'YEAR:2021|• 충청남도 우수기업인상 수상 / 좋은 일자리 기업 선정 / 글로벌 강소기업 선정',
      'YEAR:2020|• 충청남도 유망 중소기업 선정',
      'YEAR:2019|• 매출 500억 원 달성 / 아산 제2공장 완공 / 선양연구소(중국 랴오닝성) 확장',
      'YEAR:2018|• 중앙연구소 통합 개소',
      'YEAR:2017|• 사명 변경 ("주식회사 다산제약")',
      'YEAR:2016|• 중앙연구소 확장 이전',
      'YEAR:2013|• 완제의약품 물류센터 완공 / 벤처기업 중소기업청장상 표창 / 합성연구소 확장 이전',
      'ERA:1996 ~ 2011|설립기',
      "YEAR:2011|• 'KIBO 성공기업' 선정",
      'YEAR:2009|• 300만 불 수출의 탑 수상',
      'YEAR:2008|• 매출 100억 원 달성 / KGMP 인증',
      'YEAR:2007|• 기술혁신형중소기업(INNO-BIZ) 인증 / 3D Clean 사업장 인증',
      'YEAR:2002|• BGMP 인증',
      'YEAR:2001|• 원료의약품 공장 준공 및 제조업 허가 취득 / 기업부설연구소 인가',
      'YEAR:1996|• 주식회사 다산메디켐 설립'
    ].join('\n');

    const defaultGreetingContent = `CEO 메시지|<h4><strong>신뢰와 혁신으로 열어가는 더 건강한 미래</strong></h4><p>다산제약 홈페이지를 방문해 주신 고객과 주주, 그리고 협력사 여러분을 진심으로 환영합니다.</p>${DEFAULT_GREETING_DATA.body}`;
    const defaultIntroContent = `기업 이념 및 핵심가치|<p><strong>다산(茶山)의 정신으로 인류의 건강한 내일을 여는 다산제약</strong></p><p>다산제약은 조선 최고의 실학자이자 사상가인 다산 정약용 선생의 애민 정신과 실사구시의 학문적 태도를 기업 경영의 근간으로 삼아 인류의 건강과 행복에 기여하고자 끊임없이 노력합니다.</p>`;

    try {
      const res = await fetch(`/api/management/contents?page_key=${key}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        let contentVal = (data.content || '').replace(/\r\n/g, '\n');

        // ESG path check and auto-formatting if missing pipe (only for non-JSON strings)
        if (key === 'about/esg/ethics' && contentVal && !contentVal.includes('|') && !contentVal.trim().startsWith('{')) {
          contentVal = `지속 가능한 비즈니스를 위한 ESG 선언|${contentVal}`;
        }

        if (key === 'about/intro' && !contentVal) {
          contentVal = defaultIntroContent;
        } else if (key === 'about/greeting' && !contentVal) {
          contentVal = defaultGreetingContent;
        } else if (key === 'about/history' && !contentVal) {
          contentVal = defaultHistoryContent;
        } else if (key === 'about/ir/announcement' && !contentVal) {
          contentVal = DEFAULT_ANNOUNCEMENT_CONTENT;
        } else if (key === 'about/ir/financial' && !contentVal) {
          contentVal = DEFAULT_FINANCIAL_CONTENT;
        } else if (key === 'about/ci' && !contentVal) {
          contentVal = defaultCiContent;
        } else if (key === 'about/facilities' && !contentVal) {
          contentVal = defaultFacilitiesContent;
        } else if (key === 'about/location' && !contentVal) {
          contentVal = defaultLocationContent;
        } else if (key === 'about/esg/ethics') {
          contentVal = JSON.stringify(parseEsgEthicsOverviewData(contentVal), null, 2);
        } else if (key === 'about/esg/safety' && !contentVal) {
          contentVal = JSON.stringify(DEFAULT_ESG_DATA['about/esg/safety']);
        } else if (key === 'about/esg/environment' && !contentVal) {
          contentVal = JSON.stringify(DEFAULT_ESG_DATA['about/esg/environment']);
        } else if (key === 'about/esg/anti-corruption' && !contentVal) {
          contentVal = JSON.stringify(DEFAULT_ESG_DATA['about/esg/anti-corruption']);
        } else if (key === 'about/esg/code-of-ethics') {
          contentVal = JSON.stringify(parseCodeOfEthicsData(contentVal), null, 2);
        } else if (key === 'rd/intro') {
          contentVal = serializeRdIntroData(parseRdIntroData(contentVal));
        } else if (key === 'rd/activities') {
          contentVal = serializeRdActivitiesData(parseRdActivitiesData(contentVal));

        } else if (key === 'business/api' || key === 'business/api/raw' || key === 'business/api/intermediates') {
          contentVal = serializeBusinessApiData(parseBusinessApiData(contentVal));
        } else if (key === 'business/cdmo' || key === 'business/cdmo/quality' || key === 'business/cdmo/advantages' || key === 'business/cdmo/logistics') {
          contentVal = serializeBusinessCdmoData(parseBusinessCdmoData(contentVal));
        } else if (key === 'contact/careers/talent' && !contentVal) {
          contentVal = serializeTalentData(DEFAULT_TALENT_DATA);
        } else if (key === 'contact/careers/process' && !contentVal) {
          contentVal = serializeCareerProcessData(DEFAULT_CAREER_PROCESS_DATA);
        } else if (key === 'about/business-area') {
          const defaultBizLines = [
            '다산제약은 연구개발(R&D)부터 판매까지<br />의약품 전 주기의 Key Value Chain 인프라를 구축하여<br />고부가가치 사업 성장성을 확보하고 있습니다.',
            '자사 완제의약품 사업|순환기, 호흡기, 비뇨기 중심의<br />우수한 제품 라인업 구축 및 생산·판매|/images/business_hero1.jpg|/business/finished/search',
            '수탁 완제의약품(CMO) 사업|독자적인 제제기술 및 공정 최적화를 통한<br />전문의약품 수탁 생산|/images/business_hero2.jpg|/business/cdmo',
            '의약품 핵심 원료 및 중간체 사업|의약품 핵심 원료 및 중간체 개발 및 특허 확보,<br />신규 합성 및 신규 수입 원료 DMF 등록 관리|/images/business_hero3.jpg|/business/api/raw',
            '신약 및 신제형 개발, 임상연구|저분자 신약 및 혁신 치료제 발굴부터,<br />신제형 개발, 개량신약 및 임상시험 연구|/images/business_hero4.jpg|/rd/activities'
          ];
          if (!contentVal) {
            contentVal = defaultBizLines.join('\n');
          } else {
            const lines = contentVal.split('\n');
            const introParts = (lines[0] || '').split('|');
            if (!introParts[0] || introParts[0].trim() === '연구개발(R&D)부터 판매까지 의약품 전 주기의 Key Value Chain 인프라를 구축하여 고부가가치 사업 성장성을 확보하고 있습니다') {
              introParts[0] = defaultBizLines[0];
              lines[0] = introParts.join('|');
            }
            for (let i = 1; i <= 4; i++) {
              if (!lines[i] || !lines[i].trim()) {
                lines[i] = defaultBizLines[i];
              }
            }
            contentVal = lines.slice(0, 5).join('\n');
          }
        }
        staticContentCache.set(key, contentVal);
        setStaticContent(contentVal);
        setIsHidden(data.is_hidden === 1 || data.is_hidden === true);
      } else {
        let contentVal = '';
        if (key === 'about/intro') {
          contentVal = defaultIntroContent;
        } else if (key === 'about/business-area') {
          contentVal = [
            '다산제약은 연구개발(R&D)부터 판매까지<br />의약품 전 주기의 Key Value Chain 인프라를 구축하여<br />고부가가치 사업 성장성을 확보하고 있습니다.',
            '자사 완제의약품 사업|순환기, 호흡기, 비뇨기 중심의<br />우수한 제품 라인업 구축 및 생산·판매|/images/business_hero1.jpg|/business/finished/search',
            '수탁 완제의약품(CMO) 사업|독자적인 제제기술 및 공정 최적화를 통한<br />전문의약품 수탁 생산|/images/business_hero2.jpg|/business/cdmo',
            '의약품 핵심 원료 및 중간체 사업|의약품 핵심 원료 및 중간체 개발 및 특허 확보,<br />신규 합성 및 신규 수입 원료 DMF 등록 관리|/images/business_hero3.jpg|/business/api/raw',
            '신약 및 신제형 개발, 임상연구|저분자 신약 및 혁신 치료제 발굴부터,<br />신제형 개발, 개량신약 및 임상시험 연구|/images/business_hero4.jpg|/rd/activities'
          ].join('\n');
        } else if (key === 'about/greeting') {
          contentVal = defaultGreetingContent;
        } else if (key === 'about/history') {
          contentVal = defaultHistoryContent;
        } else if (key === 'about/ci') {
          contentVal = defaultCiContent;
        } else if (key === 'about/facilities') {
          contentVal = defaultFacilitiesContent;
        } else if (key === 'about/location') {
          contentVal = defaultLocationContent;
        } else if (key === 'about/esg/ethics') {
          contentVal = JSON.stringify(DEFAULT_ESG_ETHICS_OVERVIEW_DATA, null, 2);
        } else if (key === 'about/esg/environment') {
          contentVal = JSON.stringify(DEFAULT_ESG_DATA['about/esg/environment']);
        } else if (key === 'about/esg/safety') {
          contentVal = JSON.stringify(DEFAULT_ESG_DATA['about/esg/safety']);
        } else if (key === 'about/esg/anti-corruption') {
          contentVal = JSON.stringify(DEFAULT_ESG_DATA['about/esg/anti-corruption']);
        } else if (key === 'about/esg/code-of-ethics') {
          contentVal = JSON.stringify(DEFAULT_CODE_OF_ETHICS_DATA, null, 2);
        } else if (key === 'about/ir/announcement') {
          contentVal = DEFAULT_ANNOUNCEMENT_CONTENT;
        } else if (key === 'about/ir/financial') {
          contentVal = DEFAULT_FINANCIAL_CONTENT;
        } else if (key === 'rd/intro') {
          contentVal = serializeRdIntroData(DEFAULT_RD_INTRO_DATA);
        } else if (key === 'rd/activities') {
          contentVal = serializeRdActivitiesData(DEFAULT_RD_ACTIVITIES_DATA);

        } else if (key === 'business/api' || key === 'business/api/raw' || key === 'business/api/intermediates') {
          contentVal = serializeBusinessApiData(DEFAULT_BUSINESS_API_DATA);
        } else if (key === 'business/cdmo' || key === 'business/cdmo/quality' || key === 'business/cdmo/advantages' || key === 'business/cdmo/logistics') {
          contentVal = serializeBusinessCdmoData(DEFAULT_BUSINESS_CDMO_DATA);
        } else if (key === 'contact/careers/talent') {
          contentVal = serializeTalentData(DEFAULT_TALENT_DATA);
        } else if (key === 'contact/careers/process') {
          contentVal = serializeCareerProcessData(DEFAULT_CAREER_PROCESS_DATA);
        }
        staticContentCache.set(key, contentVal);
        setStaticContent(contentVal);
        setIsHidden(false);
      }
    } catch (e) {
      console.error(e);
      setIsHidden(false);
    } finally {
      setLoadingData(false);
    }
  };

  const fetchPopups = async () => {
    setLoadingData(true);
    try {
      const res = await fetch('/api/management/popups');
      if (res.ok) {
        const data = await res.json();
        setPopups(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingData(false);
    }
  };

  const fetchAdminUsers = async () => {
    setLoadingData(true);
    try {
      const res = await fetch('/api/management/admin-users', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setAdminUsers(Array.isArray(data) ? data : []);
      } else {
        const errData = await res.json();
        console.error(errData.error);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingData(false);
    }
  };

  const fetchBackupLogs = async () => {
    setLoadingData(true);
    try {
      const res = await fetch('/api/backup/history');
      if (res.ok) {
        const data = await res.json();
        setBackupLogs(data.logs || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingData(false);
    }
  };

  const handleCreateAdminUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingAdmin(true);
    setAdminError('');
    try {
      const isEdit = adminModalMode === 'edit';
      const bodyData: any = {
        username: newAdminUsername,
        name: newAdminName,
        role: newAdminRole,
        mustChangePassword: newAdminMustChangePassword,
      };
      if (isEdit) {
        bodyData.id = editingAdminId;
        if (newAdminPassword.trim() !== '') {
          bodyData.password = newAdminPassword;
        }
      } else {
        bodyData.password = newAdminPassword;
      }

      const res = await fetch('/api/management/admin-users', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData),
      });
      const data = await res.json();
      if (res.ok) {
        alert(isEdit ? '계정 정보가 수정되었습니다.' : '계정이 등록되었습니다.');
        setShowAdminModal(false);
        setNewAdminUsername('');
        setNewAdminPassword('');
        setNewAdminName('');
        setNewAdminRole('editor');
        setNewAdminMustChangePassword(true);
        setEditingAdminId(null);
        setAdminModalMode('create');
        fetchAdminUsers();
      } else {
        setAdminError(data.error || (isEdit ? '계정 수정에 실패했습니다.' : '계정 등록에 실패했습니다.'));
      }
    } catch (err) {
      console.error(err);
      setAdminError('서버 통신 오류가 발생했습니다.');
    } finally {
      setCreatingAdmin(false);
    }
  };

  const openEditAdminModal = (user: any) => {
    setAdminError('');
    setAdminModalMode('edit');
    setEditingAdminId(user.id);
    setNewAdminName(user.name);
    setNewAdminUsername(user.username);
    setNewAdminPassword(''); // Leave empty unless changing
    setNewAdminRole(user.role);
    setNewAdminMustChangePassword(Boolean(user.must_change_password));
    setEditingAdminLocked(Boolean(user.is_locked));
    setEditingAdminInactiveDays(Number(user.inactive_days || 0));
    setShowAdminModal(true);
  };

  const handleUnlockAdminUser = async (user: any) => {
    if (!confirm(`${user.name} (${user.username}) 계정의 잠금을 해제하시겠습니까?\n해제 즉시 정상 로그인할 수 있습니다.`)) return;
    setUnlockingAdminId(user.id);
    try {
      const res = await fetch('/api/management/admin-users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: user.id, action: 'unlock' }),
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message || '계정 잠금이 해제되었습니다.');
        if (editingAdminId === user.id) {
          setEditingAdminLocked(false);
          setEditingAdminInactiveDays(0);
        }
        fetchAdminUsers();
      } else {
        alert(data.error || '계정 잠금 해제에 실패했습니다.');
      }
    } catch (err) {
      console.error(err);
      alert('서버 통신 오류가 발생했습니다.');
    } finally {
      setUnlockingAdminId(null);
    }
  };

  const handleDeleteAdminUser = async (id: number) => {
    if (!confirm('정말로 이 계정을 삭제하시겠습니까?')) return;
    try {
      const res = await fetch(`/api/management/admin-users?id=${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok) {
        alert('계정이 삭제되었습니다.');
        fetchAdminUsers();
      } else {
        alert(data.error || '계정 삭제에 실패했습니다.');
      }
    } catch (err) {
      console.error(err);
      alert('서버 통신 오류가 발생했습니다.');
    }
  };

  // Actions: Save Static Content
  const saveStaticContent = async () => {
    setSavingStatic(true);
    const activeKey = currentSubPath === 'about/intro' 
      ? activeIntroTab 
      : currentSubPath === 'seo-settings'
      ? activeSeoSubpage
      : currentSubPath;
    try {
      const res = await fetch('/api/management/contents', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          page_key: activeKey, 
          content: staticContent,
          is_hidden: isHidden ? 1 : 0
        }),
      });
      if (res.ok) {
        alert('콘텐츠가 성공적으로 저장되었습니다.');
        fetchStaticContent(activeKey);
      } else {
        alert('저장에 실패했습니다.');
      }
    } catch (e) {
      console.error(e);
      alert('저장 중 오류 발생');
    } finally {
      setSavingStatic(false);
    }
  };

  // Actions: Main Products Showcase Visibility
  const fetchMainProductsSetting = async () => {
    try {
      const res = await fetch('/api/management/contents?page_key=main/products', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setIsMainProductsHidden(data.is_hidden === 1 || data.is_hidden === true);
      }
    } catch (err) {
      console.error('Failed to fetch main/products setting:', err);
    }
  };

  const handleToggleMainProducts = async (hidden: boolean) => {
    setIsMainProductsHidden(hidden);
    try {
      const res = await fetch('/api/management/contents', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          page_key: 'main/products', 
          content: '',
          is_hidden: hidden ? 1 : 0
        }),
      });
      if (res.ok) {
        // Success
      } else {
        alert('설정 변경에 실패했습니다.');
        setIsMainProductsHidden(!hidden);
      }
    } catch (e) {
      console.error(e);
      alert('설정 변경 중 오류 발생');
      setIsMainProductsHidden(!hidden);
    }
  };

  // Actions: Header ENG Button Visibility
  const fetchEngButtonSetting = async () => {
    try {
      const res = await fetch('/api/management/contents?page_key=header/eng', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setIsEngButtonHidden(data.is_hidden === 1 || data.is_hidden === true);
      } else if (res.status === 404) {
        setIsEngButtonHidden(true);
      }
    } catch (err) {
      console.error('Failed to fetch header/eng setting:', err);
    }
  };

  const handleToggleEngButton = async (hidden: boolean) => {
    setIsEngButtonHidden(hidden);
    try {
      const res = await fetch('/api/management/contents', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          page_key: 'header/eng',
          content: '',
          is_hidden: hidden ? 1 : 0,
        }),
      });
      if (!res.ok) {
        alert('설정 변경에 실패했습니다.');
        setIsEngButtonHidden(!hidden);
      }
    } catch (e) {
      console.error(e);
      alert('설정 변경 중 오류 발생');
      setIsEngButtonHidden(!hidden);
    }
  };

  // Phase Management Handlers
  const openPhaseManager = () => {
    setEditingPhases([...dynamicPhases]);
    setEditingHideProjectName(hideProjectName);
    setNewPhaseName('');
    setShowPhaseManager(true);
  };

  const handleAddPhase = () => {
    const trimmed = newPhaseName.trim();
    if (!trimmed) return;
    if (editingPhases.includes(trimmed)) {
      alert('이미 존재하는 단계입니다.');
      return;
    }
    setEditingPhases([...editingPhases, trimmed]);
    setNewPhaseName('');
  };

  const handleRemovePhase = (phase: string) => {
    if (!confirm(`'${phase}' 단계를 삭제하시겠습니까?\n주의: 차트에서 해당 단계가 사라지면 관련된 프로젝트 표시에 문제가 발생할 수 있습니다.`)) return;
    setEditingPhases(editingPhases.filter(p => p !== phase));
  };

  const handleMovePhase = (index: number, direction: 'up' | 'down') => {
    const newPhases = [...editingPhases];
    if (direction === 'up' && index > 0) {
      [newPhases[index - 1], newPhases[index]] = [newPhases[index], newPhases[index - 1]];
    } else if (direction === 'down' && index < newPhases.length - 1) {
      [newPhases[index], newPhases[index + 1]] = [newPhases[index + 1], newPhases[index]];
    }
    setEditingPhases(newPhases);
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    
    const newPhases = [...editingPhases];
    const draggedItem = newPhases[draggedIndex];
    newPhases.splice(draggedIndex, 1);
    newPhases.splice(index, 0, draggedItem);
    
    setDraggedIndex(index);
    setEditingPhases(newPhases);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleSavePhases = async () => {
    setIsSavingPhases(true);
    try {
      const res = await fetch('/api/pipeline/phases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phases: editingPhases, hideProjectName: editingHideProjectName }),
      });
      if (res.ok) {
        alert('설정이 성공적으로 저장되었습니다.');
        setDynamicPhases(editingPhases);
        setHideProjectName(editingHideProjectName);
        setShowPhaseManager(false);
      } else {
        alert('저장에 실패했습니다.');
      }
    } catch (e) {
      console.error(e);
      alert('저장 중 오류 발생');
    } finally {
      setIsSavingPhases(false);
    }
  };

  // Category Manager Functions
  const openCategoryManager = () => {
    setEditingCategories([...dynamicCategories]);
    setNewCategoryName('');
    setShowCategoryManager(true);
  };

  const handleAddCategory = () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    if (editingCategories.includes(trimmed)) {
      alert('이미 존재하는 분류입니다.');
      return;
    }
    setEditingCategories([...editingCategories, trimmed]);
    setNewCategoryName('');
  };

  const handleRemoveCategory = (cat: string) => {
    if (!confirm(`'${cat}' 분류를 삭제하시겠습니까?`)) return;
    setEditingCategories(editingCategories.filter(c => c !== cat));
  };

  const handleMoveCategory = (index: number, direction: 'up' | 'down') => {
    const newCats = [...editingCategories];
    if (direction === 'up' && index > 0) {
      [newCats[index - 1], newCats[index]] = [newCats[index], newCats[index - 1]];
    } else if (direction === 'down' && index < newCats.length - 1) {
      [newCats[index], newCats[index + 1]] = [newCats[index + 1], newCats[index]];
    }
    setEditingCategories(newCats);
  };

  const handleCatDragStart = (e: React.DragEvent, index: number) => {
    setDraggedCatIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleCatDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedCatIndex === null || draggedCatIndex === index) return;
    
    const newCats = [...editingCategories];
    const draggedItem = newCats[draggedCatIndex];
    newCats.splice(draggedCatIndex, 1);
    newCats.splice(index, 0, draggedItem);
    
    setDraggedCatIndex(index);
    setEditingCategories(newCats);
  };

  const handleCatDragEnd = () => {
    setDraggedCatIndex(null);
  };

  const handleSaveCategories = async () => {
    setIsSavingCategories(true);
    try {
      const res = await fetch('/api/pipeline/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categories: editingCategories }),
      });
      if (res.ok) {
        alert('분류 설정이 성공적으로 저장되었습니다.');
        setDynamicCategories(editingCategories);
        setShowCategoryManager(false);
      } else {
        alert('저장에 실패했습니다.');
      }
    } catch (e) {
      console.error(e);
      alert('저장 중 오류 발생');
    } finally {
      setIsSavingCategories(false);
    }
  };

  // Pipeline Row Drag and Drop Handlers
  const handlePipelineDragStart = (e: React.DragEvent, index: number) => {
    setDraggedPipelineIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handlePipelineDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedPipelineIndex === null || draggedPipelineIndex === index) return;

    const newPipelines = [...pipelines];
    const draggedItem = newPipelines[draggedPipelineIndex];
    newPipelines.splice(draggedPipelineIndex, 1);
    newPipelines.splice(index, 0, draggedItem);

    setDraggedPipelineIndex(index);
    setPipelines(newPipelines);
    setIsPipelineOrderChanged(true);
  };

  const handlePipelineDragEnd = () => {
    setDraggedPipelineIndex(null);
  };

  const handleResetPipelineOrder = async () => {
    await fetchPipelines();
    setIsPipelineOrderChanged(false);
  };

  const handleSavePipelineOrder = async () => {
    setIsSavingPipelineOrder(true);
    try {
      const orderedIds = pipelines.map(p => p.id);
      const res = await fetch('/api/pipeline', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds }),
      });
      if (res.ok) {
        alert('파이프라인 순서가 성공적으로 저장되었습니다.');
        setIsPipelineOrderChanged(false);
      } else {
        alert('순서 저장에 실패했습니다.');
      }
    } catch (e) {
      console.error(e);
      alert('순서 저장 중 오류가 발생했습니다.');
    } finally {
      setIsSavingPipelineOrder(false);
    }
  };

  // Actions: Logout
  const handleLogout = async () => {
    cachedUser = null;
    cachedAuthChecked = false;
    cachedSidebarOpenKeys = null;
    try {
      sessionStorage.removeItem('dasan_pwd_notice_deferred');
    } catch {}
    await fetch('/api/management/auth', { method: 'DELETE' });
    router.push('/management/login');
  };

  // CRUD handlers
  // 1. Delete
  const handleDeleteItem = async (id: number, type: 'product' | 'pipeline' | 'news' | 'inquiry') => {
    if (!confirm('정말 삭제하시겠습니까?')) return;

    let url = '';
    if (type === 'product') url = `/api/products?id=${id}`;
    if (type === 'pipeline') url = `/api/pipeline?id=${id}`;
    if (type === 'news') url = `/api/news?id=${id}`;
    if (type === 'inquiry') url = `/api/inquiries?id=${id}`;

    try {
      const res = await fetch(url, { method: 'DELETE' });
      if (res.ok) {
        alert('성공적으로 삭제되었습니다.');
        // Refresh list
        if (type === 'product') fetchProducts();
        if (type === 'pipeline') fetchPipelines();
        if (type === 'news') fetchNews(getNewsCategory(currentSubPath));
        if (type === 'inquiry') {
          fetchInquiries();
          setSelectedInquiry(null);
        }
      } else {
        alert('삭제에 실패했습니다.');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Email Resend Handlers
  const handleOpenResendModal = (inq: any) => {
    setResendInquiry(inq);
    const subject = inq?.subject || '';
    if (subject.startsWith('[상시 채용지원]') || subject.startsWith('[부패신고 문의]') || subject.startsWith('[CI 사용 신청]')) {
      setResendTargetEmail('insa@dspharm.com, jssong@dspharm.com');
    } else if (subject.startsWith('[영업 문의]') || subject.startsWith('[1:1 문의]')) {
      setResendTargetEmail('dssale1996@dspharm.com, jssong@dspharm.com');
    } else {
      setResendTargetEmail('jssong@dspharm.com');
    }
    setShowResendModal(true);
  };

  const handleConfirmResendEmail = async () => {
    if (!resendInquiry) return;
    setIsResendingEmail(true);
    try {
      const res = await fetch('/api/inquiries/resend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: resendInquiry.id,
          targetEmail: resendTargetEmail,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        alert(`메일이 성공적으로 재발송되었습니다!\n수신처: ${data.recipients}`);
        setShowResendModal(false);
      } else {
        alert(data.error || '메일 재발송에 실패했습니다.');
      }
    } catch (err: any) {
      console.error('Resend error:', err);
      alert('네트워크 오류가 발생했습니다: ' + (err.message || ''));
    } finally {
      setIsResendingEmail(false);
    }
  };

  // 2. Open Modal for Create
  const openCreateModal = () => {
    setFormMode('create');
    setActiveItem(null);

    // Reset fields
    setProdName('');
    setProdEngName('');
    setProdType('전문의약품');
    setProdEfficacy('');
    setProdConsonant('ㄱ');
    setProdFileUrl('');
    setProdFileName('');
    setProdCategory('');
    setProdIngredient('');
    setProdContent('');
    setProdReferenceDrug('');
    setProdEfficacyDetail('');
    setProdAppearance('');
    setProdIngredientDetail('');
    setProdUsageCapacity('');
    setProdStorageMethod('');
    setProdPackagingUnit('');
    setProdInsuranceCode('');
    setProdInsurancePrice('');
    setProdPrecautions('');
    setProdDrugInfoUrl('');

    setPipeCategory('개량신약');
    setPipeProject('');
    setPipeDisease('');
    setPipePhase('기초연구');
    setPipePartner('');

    setNewsTitle('');
    setNewsContent('');
    setNewsFileUrl('');
    setNewsFileName('');
    setNewsSubCategory(currentSubPath === 'contact/newsroom/press' ? '보도자료' : '신제품');

    setJobType('신입/경력');
    setJobQualifications('');
    setJobDeadline('');
    setJobDescription('');
    setPopupTitle('');
    setPopupContent('');
    setPopupLinkUrl('');
    setPopupStartDate('');
    setPopupEndDate('');
    setPopupIsActive(true);
    setPopupWidth(400);
    setPopupHeight(400);
    setPopupTop(100);
    setPopupLeft(100);

    setShowFormModal(true);
  };

  // 3. Open Modal for Edit
  const openEditModal = (item: any, type: 'product' | 'pipeline' | 'news' | 'popups') => {
    setFormMode('edit');
    setActiveItem(item);

    if (type === 'product') {
      setProdName(item.name);
      setProdEngName(item.englishName);
      setProdType(item.type);
      setProdEfficacy(item.efficacy);
      setProdConsonant(item.consonant);
      setProdFileUrl(item.file_url || '');
      setProdFileName(item.file_name || '');
      setProdCategory(item.category || '');
      setProdIngredient(item.ingredient || '');
      setProdContent(item.content || '');
      setProdReferenceDrug(item.reference_drug || '');
      setProdEfficacyDetail(item.efficacy_detail || '');
      setProdAppearance(item.appearance || '');
      setProdIngredientDetail(item.ingredient_detail || '');
      setProdUsageCapacity(item.usage_capacity || '');
      setProdStorageMethod(item.storage_method || '');
      setProdPackagingUnit(item.packaging_unit || '');
      setProdInsuranceCode(item.insurance_code || '');
      setProdInsurancePrice(item.insurance_price !== null && item.insurance_price !== undefined ? String(item.insurance_price) : '');
      setProdPrecautions(item.precautions || '');
      setProdDrugInfoUrl(item.drug_info_url || '');
    } else if (type === 'pipeline') {
      setPipeCategory(item.category);
      setPipeProject(item.project_name);
      setPipeDisease(item.disease);
      setPipePhase(item.phase);
      setPipePartner(item.partner);
    } else if (type === 'news') {
      setNewsTitle(item.title);
      setNewsContent(item.content);
      setNewsFileUrl(item.file_url || '');
      setNewsFileName(item.file_name || '');
      setNewsSubCategory(item.sub_category || (currentSubPath === 'contact/newsroom/press' ? '보도자료' : '신제품'));

      if (currentSubPath === 'contact/careers/jobs') {
        const parts = (item.content || '').split('|');
        if (parts.length >= 4) {
          setJobType(parts[0] || '신입/경력');
          setJobQualifications(parts[1] || '');
          setJobDeadline(parts[2] || '');
          setJobDescription(parts.slice(3).join('|') || '');
        } else {
          setJobType('공통');
          setJobQualifications('상세내용 참조');
          setJobDeadline('상시채용');
          setJobDescription(item.content || '');
        }
      }
    } else if (currentSubPath === 'popups') {
      setPopupTitle(item.title);
      setPopupContent(item.content || '');
      setPopupLinkUrl(item.link_url || '');
      setPopupStartDate(item.start_date ? new Date(item.start_date).toISOString().slice(0, 10) : '');
      setPopupEndDate(item.end_date ? new Date(item.end_date).toISOString().slice(0, 10) : '');
      setPopupIsActive(!!item.is_active);
      setPopupWidth(item.width || 400);
      setPopupHeight(item.height || 400);
      setPopupTop(item.top_pos || 100);
      setPopupLeft(item.left_pos || 100);
    }

    setShowFormModal(true);
  };

  // 4. Form Submit
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let url = '';
    let method = formMode === 'create' ? 'POST' : 'PUT';
    let bodyData: any = {};

    if (currentSubPath === 'business/finished/search') {
      url = '/api/products';
      bodyData = {
        name: prodName,
        englishName: prodEngName,
        type: prodType,
        efficacy: prodEfficacy,
        consonant: prodConsonant,
        file_url: prodFileUrl,
        file_name: prodFileName,
        category: prodCategory,
        ingredient: prodIngredient,
        content: prodContent,
        reference_drug: prodReferenceDrug,
        efficacy_detail: prodEfficacyDetail,
        appearance: prodAppearance,
        ingredient_detail: prodIngredientDetail,
        usage_capacity: prodUsageCapacity,
        storage_method: prodStorageMethod,
        packaging_unit: prodPackagingUnit,
        insurance_code: prodInsuranceCode,
        insurance_price: prodInsurancePrice.trim() === '' ? null : prodInsurancePrice.trim(),
        precautions: prodPrecautions,
        drug_info_url: prodDrugInfoUrl,
      };
      if (formMode === 'edit') bodyData.id = activeItem.id;
    } else if (currentSubPath === 'rd/pipeline') {
      url = '/api/pipeline';
      bodyData = {
        category: pipeCategory,
        project_name: pipeProject,
        disease: pipeDisease,
        phase: pipePhase,
        partner: pipePartner,
      };
      if (formMode === 'edit') bodyData.id = activeItem.id;
    } else if (
      currentSubPath === 'contact/newsroom/press' ||
      currentSubPath === 'contact/newsroom/media' ||
      currentSubPath === 'about/ir/news' ||
      currentSubPath === 'contact/careers/jobs' ||
      currentSubPath === 'business/finished/news'
    ) {
      if (currentSubPath === 'contact/newsroom/media' && !newsFileUrl) {
        alert('홍보사진 파일을 먼저 업로드해 주세요.');
        return;
      }
      url = '/api/news';
      const finalContent = currentSubPath === 'contact/careers/jobs'
        ? `${jobType}|${jobQualifications}|${jobDeadline}|${jobDescription}`
        : newsContent;

      bodyData = {
        category: getNewsCategory(currentSubPath),
        sub_category:
          currentSubPath === 'business/finished/news'
            ? (newsSubCategory || '신제품')
            : currentSubPath === 'contact/newsroom/press'
              ? (newsSubCategory === '공지' ? '공지' : '보도자료')
              : undefined,
        title: newsTitle,
        content: finalContent,
        file_url: newsFileUrl,
        file_name: newsFileName,
      };
      if (formMode === 'edit') {
        bodyData.id = activeItem.id;
        bodyData.views = activeItem.views;
      }
    } else if (currentSubPath === 'popups') {
      url = '/api/management/popups';
      bodyData = {
        title: popupTitle,
        content: popupContent,
        link_url: popupLinkUrl,
        start_date: popupStartDate || null,
        end_date: popupEndDate || null,
        is_active: popupIsActive ? 1 : 0,
        width: popupWidth,
        height: popupHeight,
        top_pos: popupTop,
        left_pos: popupLeft,
      };
      if (formMode === 'edit') {
        bodyData.id = activeItem.id;
      }
    }

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData),
      });

      if (res.ok) {
        alert(formMode === 'create' ? '정상적으로 등록되었습니다.' : '정상적으로 수정되었습니다.');
        setShowFormModal(false);
        // Refresh list
        if (currentSubPath === 'business/finished/search') fetchProducts();
        if (currentSubPath === 'rd/pipeline') fetchPipelines();
        if (
          currentSubPath === 'contact/newsroom/press' ||
          currentSubPath === 'contact/newsroom/media' ||
          currentSubPath === 'about/ir/news' ||
          currentSubPath === 'contact/careers/jobs' ||
          currentSubPath === 'business/finished/news'
        ) {
          fetchNews(getNewsCategory(currentSubPath));
        }
        if (currentSubPath === 'popups') {
          fetchPopups();
        }
      } else {
        const err = await res.json();
        alert(err.error || '처리에 실패했습니다.');
      }
    } catch (err) {
      console.error(err);
      alert('오류 발생');
    }
  };

  // Export board data to Excel (CSV with BOM)
  const handleExportExcel = () => {
    let headers: string[] = [];
    let rows: any[] = [];
    let filename = '';

    if (
      currentSubPath === 'contact/newsroom/press' ||
      currentSubPath === 'contact/newsroom/media' ||
      currentSubPath === 'about/ir/news' ||
      currentSubPath === 'contact/careers/jobs' ||
      currentSubPath === 'business/finished/news'
    ) {
      if (currentSubPath === 'contact/careers/jobs') {
        headers = ['번호', '채용구분', '공고명', '자격요건', '마감일', '조회수', '등록일'];
        rows = newsList.map(n => {
          const parts = (n.content || '').split('|');
          const type = parts[0] || '신입/경력';
          const qualifications = parts[1] || '학사 이상';
          const deadline = parts[2] || '상시채용';
          return [
            n.id,
            type,
            n.title,
            qualifications,
            deadline,
            n.views,
            new Date(n.created_at).toLocaleDateString()
          ];
        });
        filename = `채용공고_리스트_${new Date().toISOString().slice(0, 10)}.csv`;
      } else if (currentSubPath === 'business/finished/news') {
        headers = ['번호', '구분', '제품소식 제목', '조회수', '첨부파일명', '등록일'];
        rows = newsList.map(n => [
          n.id,
          n.sub_category || '신제품',
          n.title,
          n.views,
          n.file_name || '없음',
          n.created_at ? new Date(n.created_at).toLocaleDateString() : ''
        ]);
        filename = `제품소식_리스트_${new Date().toISOString().slice(0, 10)}.csv`;
      } else {
        headers = ['번호', '구분', '제목', '조회수', '첨부파일명', '등록일'];
        rows = newsList.map(n => [
          n.id,
          getNewsCategoryLabel(n.category),
          n.title,
          n.views,
          n.file_name || '없음',
          new Date(n.created_at).toLocaleDateString()
        ]);
        filename = `보도자료_IR_리스트_${new Date().toISOString().slice(0, 10)}.csv`;
      }
    } else if (currentSubPath === 'business/finished/search') {
      headers = ['번호', '구분', '약효군', '제품명(국문)', '제품명(영문)'];
      rows = products.map(p => [
        p.id,
        p.type,
        p.efficacy,
        p.name,
        p.english_name || ''
      ]);
      filename = `제품리스트_${new Date().toISOString().slice(0, 10)}.csv`;
    } else if (currentSubPath === 'rd/pipeline') {
      headers = ['번호', '분류', '프로젝트명', '적응증', '단계', '협력기관'];
      rows = pipelines.map(p => [
        p.id,
        p.category,
        p.project_name,
        p.disease,
        p.phase,
        p.partner || ''
      ]);
      filename = `파이프라인리스트_${new Date().toISOString().slice(0, 10)}.csv`;
    } else {
      alert('다운로드 가능한 데이터가 없습니다.');
      return;
    }

    // Convert to CSV string with BOM for Excel Korean support
    const csvContent = "\uFEFF" + [
      headers.join(','),
      ...rows.map(row => row.map((val: any) => `"${String(val).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Toggle Sidebar Menu Accordions
  const toggleSidebarAccordion = (key: string) => {
    setSidebarOpenKeys(prev => {
      const updated = {
        ...prev,
        [key]: !prev[key]
      };
      cachedSidebarOpenKeys = updated;
      return updated;
    });
  };

  const filteredAdminProducts = useMemo(() => {
    let list = products;
    if (productSearchQuery.trim()) {
      const q = productSearchQuery.trim().toLowerCase();
      list = products.filter(p => 
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.englishName && p.englishName.toLowerCase().includes(q)) ||
        (p.efficacy && p.efficacy.toLowerCase().includes(q))
      );
    }
    return [...list].sort((a, b) => (a.name || '').localeCompare(b.name || '', 'ko'));
  }, [products, productSearchQuery]);

  const adminTotalPages = Math.ceil(filteredAdminProducts.length / adminProductsPerPage);
  const paginatedAdminProducts = filteredAdminProducts.slice((productCurrentPage - 1) * adminProductsPerPage, productCurrentPage * adminProductsPerPage);

  if (checkingAuth) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#070b13]">
        <div className="text-center text-xs md:text-sm text-gray-500 font-semibold">
          인증 여부를 확인하는 중입니다...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#070b13] text-gray-150">
      {/* 1. Header (Navbar) */}
      <header className="bg-[#0a1120]/90 backdrop-blur-md border-b border-white/10 h-20 px-6 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigateTo(currentUser?.username === 'mkkim' ? 'about/ir/news' : '')}
            className="font-extrabold text-sm tracking-wider text-brand-green uppercase cursor-pointer hover:opacity-80 transition-opacity"
          >
            Dasan Pharmaceutical
          </button>
          <span className="text-white/20">|</span>
          <button
            onClick={() => navigateTo(currentUser?.username === 'mkkim' ? 'about/ir/news' : '')}
            className="font-bold text-xs md:text-sm text-white cursor-pointer hover:opacity-80 transition-opacity"
          >
            관리자 대시보드
          </button>
        </div>
        <div className="flex items-center space-x-3">
          {currentUser && (
            <span className="text-[11px] text-gray-300 font-extrabold bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg">
              <span className="text-brand-green uppercase mr-1.5">
                {currentUser.username === 'mkkim'
                  ? 'IR News 관리자'
                  : currentUser.role === 'super_admin'
                  ? '최고관리자'
                  : currentUser.role === 'editor'
                  ? '콘텐츠관리자'
                  : currentUser.role === 'connect_editor'
                  ? '뉴스룸관리자'
                  : '조회권한자'}
              </span>
              {currentUser.name}님
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setPasswordModalMode('manual');
              setShowPasswordModal(true);
            }}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-white/10 text-gray-400 hover:border-brand-green/30 hover:text-brand-green text-xs font-bold transition-all bg-white/5 cursor-pointer hover:bg-white/10"
          >
            <KeyRound size={14} />
            <span>비밀번호 변경</span>
          </button>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-white/10 text-gray-400 hover:border-brand-green/30 hover:text-brand-green text-xs font-bold transition-all bg-white/5 cursor-pointer hover:bg-white/10"
          >
            <Globe size={14} />
            <span>사용자 페이지 바로가기</span>
          </a>
          <button
            onClick={handleLogout}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-white/10 text-gray-400 hover:border-red-500/30 hover:text-red-450 text-xs font-bold transition-all bg-white/5 cursor-pointer hover:bg-white/10"
          >
            <LogOut size={14} />
            <span>로그아웃</span>
          </button>
        </div>
      </header>

      {/* 2. Main Section */}
      <div className="flex-1 flex w-full relative">
        
        {/* Left Sidebar */}
        <aside className="w-64 border-r border-white/10 bg-[#0a1120]/40 backdrop-blur-sm min-h-[calc(100vh-80px)] shrink-0 hidden md:block select-none">
          <nav className="p-4 space-y-3">
            {navigationData
              .map((grand) => {
                if (currentUser?.username === 'editor3') {
                  if (grand.name !== 'Business' && grand.name !== 'Product') return null;
                  const filteredMajors = grand.majors
                    .filter((major) => major.name === '완제의약품')
                    .map((major) => ({
                      ...major,
                      subMenus: major.subMenus.filter(
                        (sub) => sub.link === '/business/finished/search'
                      ),
                    }));
                  return { ...grand, majors: filteredMajors };
                }
                if (currentUser?.username === 'junmyoung.lee') {
                  if (grand.name !== 'Innovation') return null;
                  const filteredMajors = grand.majors.map((major) => ({
                    ...major,
                    subMenus: major.subMenus.filter(
                      (sub) =>
                        sub.link === '/rd/intro' ||
                        sub.link === '/rd/activities' ||
                        sub.link === '/rd/pipeline'
                    ),
                  }));
                  return { ...grand, majors: filteredMajors };
                }
                if (currentUser?.username === 'mkkim') {
                  if (grand.name !== 'Company') return null;
                  const filteredMajors = grand.majors
                    .filter((major) => major.name === 'IR')
                    .map((major) => ({
                      ...major,
                      subMenus: major.subMenus.filter(
                        (sub) => sub.link === '/about/ir/news'
                      ),
                    }));
                  return { ...grand, majors: filteredMajors };
                }
                if (currentUser?.role === 'connect_editor') {
                  if (grand.name !== 'Connect') return null;
                  const filteredMajors = grand.majors
                    .filter((major) => major.name === '뉴스룸')
                    .map((major) => ({
                      ...major,
                      subMenus: major.subMenus.filter(
                        (sub) =>
                          sub.link === '/contact/newsroom/press' ||
                          sub.link === '/contact/newsroom/media'
                      ),
                    }));
                  return { ...grand, majors: filteredMajors };
                }
                return grand;
              })
              .filter((grand): grand is GrandMenu => grand !== null)
              .map((grand) => {
              // Skip the dummy ENG menu
              if (grand.name === 'Connect' && grand.majors[grand.majors.length - 1].name === '상단메뉴') {
                grand.majors = grand.majors.filter(m => m.name !== '상단메뉴');
              }
              const isGrandOpen = sidebarOpenKeys[grand.name];

              return (
                <div key={grand.name} className="space-y-1">
                  {/* Grand Menu Button */}
                  <button
                    onClick={() => toggleSidebarAccordion(grand.name)}
                    className="flex items-center justify-between w-full px-3 py-2 text-[11px] font-black uppercase tracking-wider text-gray-400 hover:text-white text-left rounded-lg hover:bg-white/5 cursor-pointer transition-colors"
                  >
                    <span>{grand.name}</span>
                    {isGrandOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                  </button>

                  {/* Majors & Subs Accordion */}
                  {isGrandOpen && (
                    <div className="pl-2.5 space-y-2.5 mt-1 border-l border-white/5 ml-3.5">
                      {grand.majors.map((major) => {
                        const hasSubMenus = major.subMenus && major.subMenus.length > 0;
                        const majorRelativeLink = major.link ? major.link.replace(/^\//, '') : '';
                        const isMajorActive = majorRelativeLink ? (
                          currentSubPath === majorRelativeLink ||
                          (majorRelativeLink === 'business/api/raw' && (currentSubPath === 'business/api' || currentSubPath === 'business/api/raw' || currentSubPath === 'business/api/intermediates')) ||
                          (majorRelativeLink === 'business/cdmo' && currentSubPath.startsWith('business/cdmo'))
                        ) : false;

                        if (!hasSubMenus && major.link) {
                          return (
                            <div key={major.name} className="space-y-0.5">
                              <button
                                onClick={() => navigateTo(majorRelativeLink)}
                                className={`w-full text-left py-2 rounded-r-xl text-[11px] font-black uppercase tracking-wider transition-all duration-300 cursor-pointer border-l-[3px] flex items-center justify-between ${
                                  isMajorActive
                                    ? 'bg-gradient-to-r from-brand-green/15 via-brand-green/5 to-transparent text-brand-green border-brand-green font-extrabold pl-4 shadow-[inset_1px_0_10px_rgba(0,212,178,0.05)]'
                                    : 'text-white hover:text-brand-green hover:bg-white/5 border-transparent pl-3.5'
                                }`}
                              >
                                <span>{major.name}</span>
                              </button>
                            </div>
                          );
                        }

                        return (
                          <div key={major.name} className="space-y-1">
                            <h4 className="text-[10px] font-black tracking-wider text-white px-2 py-0.5 uppercase">
                              {major.name}
                            </h4>
                            <ul className="space-y-0.5">
                              {major.subMenus.map((sub) => {
                                // Skip hash links
                                if (sub.link.startsWith('#')) return null;

                                const relativeLink = sub.link.replace(/^\//, '');
                                const isActive = currentSubPath === relativeLink;

                                return (
                                  <li key={sub.name}>
                                    <button
                                      onClick={() => navigateTo(relativeLink)}
                                      className={`w-full text-left py-2 rounded-r-xl text-[11px] transition-all duration-300 cursor-pointer font-semibold border-l-[3px] ${
                                        isActive
                                          ? 'bg-gradient-to-r from-brand-green/15 via-brand-green/5 to-transparent text-brand-green border-brand-green font-extrabold pl-4 shadow-[inset_1px_0_10px_rgba(0,212,178,0.05)]'
                                          : 'text-gray-400 hover:text-white hover:bg-white/5 border-transparent pl-3.5'
                                      }`}
                                    >
                                      {sub.name}
                                    </button>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Custom SEO Settings Accordion */}
            {currentUser?.role !== 'connect_editor' && currentUser?.username !== 'editor3' && currentUser?.username !== 'junmyoung.lee' && currentUser?.username !== 'mkkim' && (
              <div className="pt-2.5 mt-2.5 border-t border-white/5 space-y-1">
                <button
                  onClick={() => {
                    setInquiryCategoryFilter('all');
                    navigateTo('inquiries');
                  }}
                  className={`w-full flex items-center justify-between py-2 rounded-r-xl text-[11px] font-black uppercase tracking-wider transition-all duration-300 cursor-pointer border-l-[3px] ${
                    currentSubPath === 'inquiries' || currentSubPath === 'contact/inquiry/check'
                      ? 'bg-gradient-to-r from-brand-green/15 via-brand-green/5 to-transparent text-brand-green border-brand-green font-extrabold pl-4 shadow-[inset_1px_0_10px_rgba(0,212,178,0.05)] pr-3'
                      : 'text-gray-400 hover:text-white hover:bg-white/5 border-transparent pl-3.5 pr-3'
                  }`}
                >
                  <span>1:1 문의 / 접수 관리</span>
                  {inquiries.length > 0 && (
                    <span className="text-[10px] bg-rose-500/20 text-rose-400 border border-rose-500/30 px-1.5 py-0.5 rounded-full font-bold">
                      {inquiries.length}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => navigateTo('main-settings')}
                  className={`w-full text-left py-2 rounded-r-xl text-[11px] font-black uppercase tracking-wider transition-all duration-300 cursor-pointer block border-l-[3px] ${
                    currentSubPath === 'main-settings'
                      ? 'bg-gradient-to-r from-brand-green/15 via-brand-green/5 to-transparent text-brand-green border-brand-green font-extrabold pl-4 shadow-[inset_1px_0_10px_rgba(0,212,178,0.05)]'
                      : 'text-gray-400 hover:text-white hover:bg-white/5 border-transparent pl-3.5'
                  }`}
                >
                  <span>메인페이지 섹션 관리</span>
                </button>

                <button
                  onClick={() => navigateTo('seo-settings')}
                  className={`w-full text-left py-2 rounded-r-xl text-[11px] font-black uppercase tracking-wider transition-all duration-300 cursor-pointer block border-l-[3px] ${
                    currentSubPath === 'seo-settings'
                      ? 'bg-gradient-to-r from-brand-green/15 via-brand-green/5 to-transparent text-brand-green border-brand-green font-extrabold pl-4 shadow-[inset_1px_0_10px_rgba(0,212,178,0.05)]'
                      : 'text-gray-400 hover:text-white hover:bg-white/5 border-transparent pl-3.5'
                  }`}
                >
                  <span>SEO 설정 관리</span>
                </button>

                <button
                  onClick={() => navigateTo('popups')}
                  className={`w-full text-left py-2 rounded-r-xl text-[11px] font-black uppercase tracking-wider transition-all duration-300 cursor-pointer block border-l-[3px] ${
                    currentSubPath === 'popups'
                      ? 'bg-gradient-to-r from-brand-green/15 via-brand-green/5 to-transparent text-brand-green border-brand-green font-extrabold pl-4 shadow-[inset_1px_0_10px_rgba(0,212,178,0.05)]'
                      : 'text-gray-400 hover:text-white hover:bg-white/5 border-transparent pl-3.5'
                  }`}
                >
                  <span>팝업 관리</span>
                </button>

                {/* Admin Users management (Super admin only) */}
                {currentUser?.role === 'super_admin' && (
                  <>
                    <button
                      onClick={() => navigateTo('admin-users')}
                      className={`w-full text-left py-2 rounded-r-xl text-[11px] font-black uppercase tracking-wider transition-all duration-300 cursor-pointer block border-l-[3px] ${
                        currentSubPath === 'admin-users'
                          ? 'bg-gradient-to-r from-brand-green/15 via-brand-green/5 to-transparent text-brand-green border-brand-green font-extrabold pl-4 shadow-[inset_1px_0_10px_rgba(0,212,178,0.05)]'
                          : 'text-gray-400 hover:text-white hover:bg-white/5 border-transparent pl-3.5'
                      }`}
                    >
                      <span>관리자 계정 관리</span>
                    </button>

                    <button
                      onClick={() => navigateTo('activity-logs')}
                      className={`w-full text-left py-2 rounded-r-xl text-[11px] font-black uppercase tracking-wider transition-all duration-300 cursor-pointer block border-l-[3px] ${
                        currentSubPath === 'activity-logs'
                          ? 'bg-gradient-to-r from-brand-green/15 via-brand-green/5 to-transparent text-brand-green border-brand-green font-extrabold pl-4 shadow-[inset_1px_0_10px_rgba(0,212,178,0.05)]'
                          : 'text-gray-400 hover:text-white hover:bg-white/5 border-transparent pl-3.5'
                      }`}
                    >
                      <span>활동 로그</span>
                    </button>

                    <button
                      onClick={() => navigateTo('backup-settings')}
                      className={`w-full text-left py-2 rounded-r-xl text-[11px] font-black uppercase tracking-wider transition-all duration-300 cursor-pointer block border-l-[3px] ${
                        currentSubPath === 'backup-settings'
                          ? 'bg-gradient-to-r from-brand-green/15 via-brand-green/5 to-transparent text-brand-green border-brand-green font-extrabold pl-4 shadow-[inset_1px_0_10px_rgba(0,212,178,0.05)]'
                          : 'text-gray-400 hover:text-white hover:bg-white/5 border-transparent pl-3.5'
                      }`}
                    >
                      <span>백업 설정</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </nav>
        </aside>

        {/* Right Dashboard Area */}
        <main className="flex-1 p-6 md:p-8 lg:p-10 max-w-[1800px] w-full min-w-0">
          {/* Active page header */}
          <div className="mb-8 pb-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2 text-[10px] font-bold uppercase tracking-widest text-brand-green mb-1.5">
                <span>Dashboard</span>
                <span>/</span>
                <span className="text-gray-500">{currentSubPath === '' ? 'Main' : currentSubPath.split('/')[0]}</span>
              </div>
              <h2 className="text-2xl font-black text-white tracking-tight">
                {currentSubPath === 'seo-settings'
                  ? 'SEO 설정 관리'
                  : currentSubPath === 'main-settings'
                  ? '메인페이지 섹션 관리'
                  : currentSubPath === 'popups'
                  ? '팝업 관리'
                  : currentSubPath === 'admin-users'
                  ? '관리자 계정 관리'
                  : currentSubPath === 'activity-logs'
                  ? '활동 로그'
                  : currentSubPath === 'backup-settings'
                  ? '백업 설정 관리'
                  : currentSubPath === 'inquiries' || currentSubPath === 'contact/inquiry/check'
                  ? '1:1 문의 / 접수 관리'
                  : navigationData
                      .flatMap(g => g.majors.flatMap(m => m.subMenus))
                      .find(s => s.link.replace(/^\//, '') === currentSubPath)?.name ||
                    navigationData
                      .flatMap(g => g.majors)
                      .find(m => m.link && (m.link.replace(/^\//, '') === currentSubPath || (currentSubPath.startsWith('business/api') && m.link.includes('business/api')) || (currentSubPath.startsWith('business/cdmo') && m.link.includes('business/cdmo'))))?.name || '관리자 메인'}
              </h2>
            </div>
             {/* Context Actions */}
             {(currentSubPath === 'business/finished/search' || 
               currentSubPath === 'rd/pipeline' ||
               currentSubPath === 'contact/newsroom/press' ||
               currentSubPath === 'contact/newsroom/media' ||
               currentSubPath === 'about/ir/news' ||
               currentSubPath === 'contact/careers/jobs' ||
               currentSubPath === 'business/finished/news') && (
               <div className="flex items-center space-x-2 ml-auto sm:ml-0">
                 {(currentUser?.role !== 'viewer' || (currentSubPath === 'business/finished/search' && currentUser?.username === 'editor3') || (currentSubPath === 'about/ir/news' && currentUser?.username === 'mkkim')) && (
                   <>
                     {currentSubPath === 'rd/pipeline' && (
                        <>
                          <button
                            onClick={handleResetPipelineOrder}
                             disabled={!isPipelineOrderChanged}
                             className={`inline-flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all shadow-sm ${
                               isPipelineOrderChanged
                                 ? 'bg-gray-700 hover:bg-gray-600 text-white cursor-pointer border border-white/20'
                                 : 'bg-white/5 text-gray-500 border border-white/5 cursor-not-allowed opacity-40'
                             }`}
                             title="저장 전 기존 순서로 되돌리기"
                           >
                             <RotateCcw size={14} />
                             <span>순서 초기화</span>
                           </button>
                           <button
                             onClick={handleSavePipelineOrder}
                             disabled={!isPipelineOrderChanged || isSavingPipelineOrder}
                             className={`inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-sm ${
                               isPipelineOrderChanged
                                 ? 'bg-amber-500 hover:bg-amber-600 text-white cursor-pointer animate-pulse shadow-amber-500/20'
                                 : 'bg-white/10 text-gray-400 border border-white/10 cursor-not-allowed opacity-60'
                             }`}
                           >
                             <Save size={14} />
                             <span>{isSavingPipelineOrder ? '저장 중...' : '순서 저장'}</span>
                           </button>
                           <button
                             onClick={openCategoryManager}
                            className="inline-flex items-center space-x-1.5 bg-[#2E7D32] hover:bg-[#1b5e20] text-white font-bold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer shadow-sm"
                          >
                            <Layers size={14} />
                            <span>분류 설정</span>
                          </button>
                          <button
                            onClick={openPhaseManager}
                         className="inline-flex items-center space-x-1.5 bg-[#1F4E78] hover:bg-[#153a5b] text-white font-bold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer shadow-sm"
                       >
                         <Settings size={14} />
                         <span>단계 설정</span>
                          </button>
                        </>
                      )}
                     <button
                       onClick={openCreateModal}
                       className="inline-flex items-center space-x-1.5 bg-brand-green hover:bg-brand-green-dark text-white font-bold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer shadow-md shadow-brand-green/10"
                     >
                       <Plus size={14} />
                       <span>{currentSubPath === 'contact/newsroom/media' ? '새 홍보사진 등록' : currentSubPath === 'business/finished/news' ? '신규 제품소식 등록' : '신규 등록'}</span>
                     </button>
                   </>
                 )}
                 <button
                   onClick={handleExportExcel}
                   className="inline-flex items-center space-x-1.5 bg-white/20 border border-white/30 hover:bg-white/30 text-white font-bold px-4 py-2 rounded-lg text-xs transition-all cursor-pointer shadow-sm"
                 >
                   <Download size={14} />
                   <span>엑셀 다운로드</span>
                 </button>
               </div>
             )}
          </div>

          {/* 3. Panel Switcher based on currentSubPath */}
          <div className="w-full relative">
              
              {/* Case A: Products Manager */}
              {currentSubPath === 'business/finished/search' && (
                <div className="space-y-4">
                  {/* 메인페이지 PRODUCT LIST 쇼케이스 섹션 노출 토글 배너 */}
                  <div className="bg-[#0a1120]/65 border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                        isMainProductsHidden ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 'bg-brand-green/10 border-brand-green/20 text-brand-green'
                      }`}>
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-white">메인페이지 PRODUCT LIST 쇼케이스 섹션 노출</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            isMainProductsHidden 
                              ? 'bg-rose-500/15 text-rose-400 border-rose-500/30' 
                              : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          }`}>
                            {isMainProductsHidden ? '현재 숨김 상태' : '현재 정상 노출 상태'}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-400 mt-0.5">
                          메인페이지의 '기술과 혁신으로' 인트로 애니메이션 및 대표 완제의약품 쇼케이스(PRODUCT LIST) 섹션의 노출 여부입니다.
                        </p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer select-none shrink-0 self-end sm:self-center">
                      <input
                        type="checkbox"
                        checked={isMainProductsHidden}
                        onChange={(e) => handleToggleMainProducts(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-400 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-green"></div>
                      <span className={`ml-3 text-[11px] font-black min-w-[65px] ${
                        isMainProductsHidden ? 'text-amber-400' : 'text-brand-green'
                      }`}>
                        {isMainProductsHidden ? '숨김 처리됨' : '정상 노출'}
                      </span>
                    </label>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-2">
                    <div className="flex items-center text-white text-sm font-bold">
                      총 제품수: <span className="text-brand-green ml-1">{filteredAdminProducts.length}</span>개
                      {productSearchQuery && (
                        <span className="text-xs text-gray-400 font-normal ml-2">
                          (전체 {products.length}개 중 {filteredAdminProducts.length}개 검색됨)
                        </span>
                      )}
                    </div>
                    <div className="relative w-full sm:w-80">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={15} />
                      <input
                        type="text"
                        placeholder="제품명 또는 영문명 검색 (예: 레 -> 레보드로프)..."
                        value={productSearchQuery}
                        onChange={(e) => {
                          setProductSearchQuery(e.target.value);
                          setProductCurrentPage(1);
                        }}
                        className="w-full bg-[#0d1527] border border-white/15 rounded-xl pl-9 pr-9 py-2 text-xs md:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-green/60 focus:ring-1 focus:ring-brand-green/30 transition-all shadow-inner"
                      />
                      {productSearchQuery && (
                        <button
                          onClick={() => {
                            setProductSearchQuery('');
                            setProductCurrentPage(1);
                          }}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white p-0.5 rounded-full hover:bg-white/10 transition-colors"
                          title="검색어 초기화"
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="bg-[#0a1120]/65 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs md:text-sm">
                      <thead className="bg-white/[0.03] border-b border-white/10 text-gray-400 font-bold uppercase tracking-wider">
                        <tr>
                          <th className="px-4 py-4 w-[6%] text-center font-mono text-gray-400">NO</th>
                          <th className="px-5 py-4 w-[12%]">구분</th>
                          <th className="px-5 py-4 w-[25%]">제품명</th>
                          <th className="px-5 py-4 w-[24%]">영문명</th>
                          <th className="px-5 py-4 w-[20%]">효능/효과</th>
                          <th className="px-5 py-4 w-[13%] text-right">관리</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-gray-300 font-medium">
                        {paginatedAdminProducts.length > 0 ? (
                          paginatedAdminProducts.map((p, index) => {
                            const itemIndex = (productCurrentPage - 1) * adminProductsPerPage + index + 1;
                            return (
                              <tr key={p.id} className="hover:bg-white/[0.02] border-b border-white/5 last:border-0 transition-colors">
                                <td className="px-4 py-4 text-center font-mono text-xs text-gray-400 font-bold">
                                  {itemIndex}
                                </td>
                                <td className="px-5 py-4">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border ${
                                    p.type === '전문의약품' 
                                      ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' 
                                      : 'bg-brand-green/20 text-brand-green border-brand-green/30'
                                  }`}>
                                    {p.type}
                                  </span>
                                </td>
                                <td className="px-5 py-4 font-bold text-white">
                                  {(currentUser?.role !== 'viewer' || currentUser?.username === 'editor3') ? (
                                    <span 
                                      onClick={() => openEditModal(p, 'product')}
                                      className="cursor-pointer hover:text-brand-green hover:underline transition-colors"
                                    >
                                      {p.name}
                                    </span>
                                  ) : (
                                    <span>{p.name}</span>
                                  )}
                                </td>
                                <td className="px-5 py-4 text-gray-500 font-mono text-xs">{p.englishName || '-'}</td>
                                <td className="px-5 py-4 text-xs text-gray-400">{p.efficacy}</td>
                                <td className="px-5 py-4 text-right space-x-2">
                                  {(currentUser?.role !== 'viewer' || currentUser?.username === 'editor3') && (
                                    <button
                                      onClick={() => openEditModal(p, 'product')}
                                      className="text-gray-500 hover:text-brand-green p-1 transition-colors cursor-pointer inline-block"
                                    >
                                      <Edit size={14} />
                                    </button>
                                  )}
                                  {(currentUser?.role === 'super_admin' || currentUser?.username === 'editor3') && (
                                    <button
                                      onClick={() => handleDeleteItem(p.id, 'product')}
                                      className="text-gray-500 hover:text-red-450 p-1 transition-colors cursor-pointer inline-block"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr>
                            <td colSpan={6} className="text-center py-12 text-gray-500 text-xs">
                              등록된 완제의약품이 없습니다.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Pagination */}
                {adminTotalPages > 1 && (
                  <div className="flex justify-center items-center space-x-2 pt-6">
                    {/* First Page Button << */}
                    <button
                      onClick={() => setProductCurrentPage(1)}
                      disabled={productCurrentPage === 1}
                      className="w-8 h-8 flex items-center justify-center rounded-md border border-white/10 text-gray-400 hover:bg-white/5 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-bold text-xs"
                      title="첫 페이지"
                    >
                      &lt;&lt;
                    </button>

                    {/* Prev Page Button < */}
                    <button
                      onClick={() => setProductCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={productCurrentPage === 1}
                      className="w-8 h-8 flex items-center justify-center rounded-md border border-white/10 text-gray-400 hover:bg-white/5 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      title="이전 페이지"
                    >
                      &lt;
                    </button>
                    
                    {Array.from({ length: adminTotalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => setProductCurrentPage(page)}
                        className={`w-8 h-8 flex items-center justify-center rounded-md text-sm font-semibold transition-colors ${
                          productCurrentPage === page
                            ? 'bg-brand-green text-[#0a1120] border-transparent'
                            : 'border border-white/10 text-gray-400 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        {page}
                      </button>
                    ))}

                    {/* Next Page Button > */}
                    <button
                      onClick={() => setProductCurrentPage(prev => Math.min(prev + 1, adminTotalPages))}
                      disabled={productCurrentPage === adminTotalPages}
                      className="w-8 h-8 flex items-center justify-center rounded-md border border-white/10 text-gray-400 hover:bg-white/5 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      title="다음 페이지"
                    >
                      &gt;
                    </button>

                    {/* Last Page Button >> */}
                    <button
                      onClick={() => setProductCurrentPage(adminTotalPages)}
                      disabled={productCurrentPage === adminTotalPages}
                      className="w-8 h-8 flex items-center justify-center rounded-md border border-white/10 text-gray-400 hover:bg-white/5 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-bold text-xs"
                      title="마지막 페이지"
                    >
                      &gt;&gt;
                    </button>
                  </div>
                )}
              </div>
              )}

              {/* Case B: Pipeline Manager */}
              {currentSubPath === 'rd/pipeline' && (
                <div className="bg-[#0a1120]/65 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs md:text-sm">
                      <thead className="bg-white/[0.03] border-b border-white/10 text-gray-400 font-bold uppercase tracking-wider">
                        <tr>
                          <th className="px-3 py-4 w-[40px] text-center">순서</th>
                          <th className="px-5 py-4 w-[18%]">분류</th>
                          {!hideProjectName && (
                            <th className="px-5 py-4 w-[20%]">프로젝트명</th>
                          )}
                          <th className="px-5 py-4 w-[25%]">적응증</th>
                          <th className="px-5 py-4 w-[15%]">단계</th>
                          <th className="px-5 py-4 w-[10%]">협력기관</th>
                          <th className="px-5 py-4 w-[10%] text-right">관리</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-gray-300 font-medium">
                        {pipelines.length > 0 ? (
                          pipelines.map((p, idx) => (
                            <tr 
                              key={p.id} 
                              draggable={currentUser?.role !== 'viewer'}
                              onDragStart={(e) => handlePipelineDragStart(e, idx)}
                              onDragOver={(e) => handlePipelineDragOver(e, idx)}
                              onDragEnd={handlePipelineDragEnd}
                              className={`hover:bg-white/[0.04] border-b border-white/5 last:border-0 transition-colors select-none ${
                                draggedPipelineIndex === idx ? 'bg-brand-green/20 opacity-60 border-brand-green/50' : ''
                              }`}
                            >
                              <td className="px-3 py-4 text-center cursor-grab active:cursor-grabbing text-gray-500">
                                <GripVertical size={16} className="mx-auto text-gray-400 hover:text-white" />
                              </td>
                              <td className="px-5 py-4 font-bold text-white">
                                {currentUser?.role !== 'viewer' ? (
                                  <span 
                                    className="cursor-pointer hover:underline transition-colors"
                                    onClick={() => openEditModal(p, 'pipeline')}
                                  >
                                    {p.category}
                                  </span>
                                ) : (
                                  p.category
                                )}
                              </td>
                              {!hideProjectName && (
                                <td className="px-5 py-4 font-mono font-bold text-brand-green">
                                  {currentUser?.role !== 'viewer' ? (
                                    <span 
                                      className="cursor-pointer hover:underline transition-colors"
                                      onClick={() => openEditModal(p, 'pipeline')}
                                    >
                                      {p.project_name || '(미입력)'}
                                    </span>
                                  ) : (
                                    p.project_name || '-'
                                  )}
                                </td>
                              )}
                              <td className="px-5 py-4 text-gray-300 font-medium">
                                {currentUser?.role !== 'viewer' ? (
                                  <span 
                                    className="cursor-pointer hover:underline text-white font-bold transition-colors"
                                    onClick={() => openEditModal(p, 'pipeline')}
                                  >
                                    {p.disease}
                                  </span>
                                ) : (
                                  p.disease
                                )}
                              </td>
                              <td className="px-5 py-4">
                                <span className="bg-white/5 text-gray-300 border border-white/10 px-2 py-0.5 rounded text-[10px] font-bold">
                                  {p.phase}
                                </span>
                              </td>
                              <td className="px-5 py-4 text-xs text-gray-500">{p.partner || '-'}</td>
                              <td className="px-5 py-4 text-right space-x-2">
                                {currentUser?.role !== 'viewer' && (
                                  <button
                                    onClick={() => openEditModal(p, 'pipeline')}
                                    className="text-gray-500 hover:text-brand-green p-1 transition-colors cursor-pointer inline-block"
                                  >
                                    <Edit size={14} />
                                  </button>
                                )}
                                {currentUser?.role === 'super_admin' && (
                                  <button
                                    onClick={() => handleDeleteItem(p.id, 'pipeline')}
                                    className="text-gray-500 hover:text-red-450 p-1 transition-colors cursor-pointer inline-block"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="text-center py-12 text-gray-400 text-xs">
                              등록된 파이프라인 항목이 없습니다.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Case C: News / IR Manager */}
              {(currentSubPath === 'contact/newsroom/press' ||
                currentSubPath === 'contact/newsroom/media' ||
                currentSubPath === 'about/ir/news' ||
                currentSubPath === 'contact/careers/jobs' ||
                currentSubPath === 'business/finished/news') && (
                <div className="bg-[#0a1120]/65 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs md:text-sm">
                      <thead className="bg-white/[0.03] border-b border-white/10 text-gray-400 font-bold uppercase tracking-wider">
                        {currentSubPath === 'contact/careers/jobs' ? (
                          <tr>
                            <th className="px-5 py-4 w-[12%]">채용구분</th>
                            <th className="px-5 py-4 w-[35%]">공고명</th>
                            <th className="px-5 py-4 w-[25%]">자격요건</th>
                            <th className="px-5 py-4 w-[10%]">마감일</th>
                            <th className="px-5 py-4 w-[8%]">조회수</th>
                            <th className="px-5 py-4 w-[10%] text-right">관리</th>
                          </tr>
                        ) : currentSubPath === 'contact/newsroom/media' ? (
                          <tr>
                            <th className="px-5 py-4 w-[12%]">사진</th>
                            <th className="px-5 py-4 w-[48%]">홍보자료 제목</th>
                            <th className="px-5 py-4 w-[10%]">조회수</th>
                            <th className="px-5 py-4 w-[15%]">등록일</th>
                            <th className="px-5 py-4 w-[15%] text-right">관리</th>
                          </tr>
                        ) : currentSubPath === 'business/finished/news' ? (
                          <tr>
                            <th className="px-5 py-4 w-[8%]">No.</th>
                            <th className="px-5 py-4 w-[12%]">구분</th>
                            <th className="px-5 py-4 w-[45%]">제품소식 제목</th>
                            <th className="px-5 py-4 w-[15%]">첨부파일</th>
                            <th className="px-5 py-4 w-[8%] text-center">조회수</th>
                            <th className="px-5 py-4 w-[12%]">등록일</th>
                            <th className="px-5 py-4 w-[10%] text-right">관리</th>
                          </tr>
                        ) : (
                          <tr>
                            <th className="px-5 py-4 w-[15%]">구분</th>
                            <th className="px-5 py-4 w-[50%]">제목</th>
                            <th className="px-5 py-4 w-[10%]">조회수</th>
                            <th className="px-5 py-4 w-[15%]">작성일</th>
                            <th className="px-5 py-4 w-[10%] text-right">관리</th>
                          </tr>
                        )}
                      </thead>
                      <tbody className="divide-y divide-white/5 text-gray-300 font-medium">
                        {(() => {
                          const activeNewsCategory = getNewsCategory(currentSubPath);
                          const isNewsReady = newsListCategory === activeNewsCategory;
                          const newsColSpan =
                            currentSubPath === 'business/finished/news'
                              ? 7
                              : currentSubPath === 'contact/careers/jobs'
                              ? 6
                              : 5;

                          if (!isNewsReady) {
                            return (
                              <tr>
                                <td colSpan={newsColSpan} className="text-center py-12 text-gray-400 text-xs">
                                  <div className="inline-flex items-center gap-2">
                                    <span className="w-3.5 h-3.5 rounded-full border-2 border-brand-green/30 border-t-brand-green animate-spin" />
                                    <span>{getNewsCategoryLabel(activeNewsCategory)} 목록을 불러오는 중입니다...</span>
                                  </div>
                                </td>
                              </tr>
                            );
                          }

                          const visibleNewsList = newsList.filter(
                            (item) => !item?.category || item.category === activeNewsCategory
                          );

                          if (visibleNewsList.length === 0) {
                            return (
                              <tr>
                                <td colSpan={newsColSpan} className="text-center py-12 text-gray-500 text-xs">
                                  등록된 게시글이 없습니다.
                                </td>
                              </tr>
                            );
                          }

                          return visibleNewsList.map(n => {
                            let jobType = '신입/경력';
                            let jobQual = '학사 이상';
                            let jobDead = '상시채용';
                            if (currentSubPath === 'contact/careers/jobs') {
                              const parts = (n.content || '').split('|');
                              jobType = parts[0] || '신입/경력';
                              jobQual = parts[1] || '학사 이상';
                              jobDead = parts[2] || '상시채용';
                            }
                            return (
                              <tr key={n.id} className="hover:bg-white/[0.02] border-b border-white/5 last:border-0 transition-colors">
                                {currentSubPath === 'contact/careers/jobs' ? (
                                  <>
                                    <td className="px-5 py-4">
                                      <span className="bg-brand-green/10 text-brand-green border border-brand-green/20 px-2 py-0.5 rounded text-[10px] font-bold">
                                        {jobType}
                                      </span>
                                    </td>
                                    <td className="px-5 py-4 font-bold text-white">
                                      {currentUser?.role !== 'viewer' ? (
                                        <span
                                          onClick={() => openEditModal(n, 'news')}
                                          className="cursor-pointer hover:text-brand-green hover:underline transition-colors"
                                        >
                                          {n.title}
                                        </span>
                                      ) : (
                                        n.title
                                      )}
                                    </td>
                                    <td className="px-5 py-4 text-xs text-gray-400 truncate max-w-[200px]">{jobQual}</td>
                                    <td className="px-5 py-4 font-bold text-rose-500">{jobDead}</td>
                                    <td className="px-5 py-4 font-mono text-gray-500">{Number(n.views ?? 0).toLocaleString('ko-KR')}</td>
                                  </>
                                ) : currentSubPath === 'contact/newsroom/media' ? (
                                  <>
                                    <td className="px-5 py-4">
                                      {n.file_url ? (
                                        <div 
                                          onClick={() => currentUser?.role !== 'viewer' && openEditModal(n, 'news')}
                                          className="w-16 h-11 rounded-lg overflow-hidden border border-white/10 bg-black/40 flex items-center justify-center flex-shrink-0 shadow-sm cursor-pointer hover:opacity-80 transition-opacity"
                                        >
                                          {/* eslint-disable-next-line @next/next/no-img-element */}
                                          <img
                                            src={n.file_url}
                                            alt={n.title}
                                            className="w-full h-full object-cover"
                                          />
                                        </div>
                                      ) : (
                                        <div className="w-16 h-11 rounded-lg border border-dashed border-white/10 bg-white/5 flex items-center justify-center text-gray-500 text-[10px]">
                                          사진 없음
                                        </div>
                                      )}
                                    </td>
                                    <td className="px-5 py-4 font-bold text-white">
                                      {currentUser?.role !== 'viewer' ? (
                                        <span
                                          onClick={() => openEditModal(n, 'news')}
                                          className="cursor-pointer hover:text-brand-green hover:underline transition-colors"
                                        >
                                          {n.title}
                                        </span>
                                      ) : (
                                        n.title
                                      )}
                                    </td>
                                    <td className="px-5 py-4 font-mono text-gray-500">{Number(n.views ?? 0).toLocaleString('ko-KR')}</td>
                                    <td className="px-5 py-4 text-xs text-gray-400">
                                      {new Date(n.created_at).toLocaleDateString()}
                                    </td>
                                  </>
                                ) : currentSubPath === 'business/finished/news' ? (
                                  <>
                                    <td className="px-5 py-4 text-gray-500 font-mono text-xs">{n.id}</td>
                                    <td className="px-5 py-4">
                                      <span className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                                        n.sub_category === '신제품' ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30' :
                                        n.sub_category === '허가변경' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' :
                                        n.sub_category === '낱알변경' ? 'bg-purple-500/15 text-purple-400 border border-purple-500/30' :
                                        'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                                      }`}>
                                        {n.sub_category || '신제품'}
                                      </span>
                                    </td>
                                    <td className="px-5 py-4 font-bold text-white">
                                      {currentUser?.role !== 'viewer' ? (
                                        <span
                                          onClick={() => openEditModal(n, 'news')}
                                          className="cursor-pointer hover:text-brand-green hover:underline transition-colors"
                                        >
                                          {n.title}
                                        </span>
                                      ) : (
                                        n.title
                                      )}
                                    </td>
                                    <td className="px-5 py-4 text-xs text-gray-400">
                                      {n.file_name ? (
                                        <span className="inline-flex items-center gap-1 text-brand-green/80 truncate max-w-[150px]" title={n.file_name}>
                                          📎 {n.file_name}
                                        </span>
                                      ) : (
                                        <span className="text-gray-600">-</span>
                                      )}
                                    </td>
                                    <td className="px-5 py-4 text-center font-mono text-xs text-gray-400">{Number(n.views ?? 0).toLocaleString('ko-KR')}</td>
                                    <td className="px-5 py-4 text-xs text-gray-400">
                                      {n.created_at ? new Date(n.created_at).toLocaleDateString() : ''}
                                    </td>
                                  </>
                                ) : (
                                  <>
                                    <td className="px-5 py-4">
                                      {n.category === 'press' && n.sub_category === '공지' ? (
                                        <span className="bg-brand-green/15 text-brand-green border border-brand-green/30 px-2 py-0.5 rounded text-[10px] font-bold">
                                          공지
                                        </span>
                                      ) : (
                                        <span className="bg-brand-teal/10 text-brand-teal border border-brand-teal/20 px-2 py-0.5 rounded text-[10px] font-bold">
                                          {getNewsCategoryLabel(n.category)}
                                        </span>
                                      )}
                                    </td>
                                    <td className="px-5 py-4 font-bold text-white">
                                      {(currentUser?.role !== 'viewer' || (currentSubPath === 'about/ir/news' && currentUser?.username === 'mkkim')) ? (
                                        <span
                                          onClick={() => openEditModal(n, 'news')}
                                          className="cursor-pointer hover:text-brand-green hover:underline transition-colors"
                                        >
                                          {n.title}
                                        </span>
                                      ) : (
                                        n.title
                                      )}
                                    </td>
                                    <td className="px-5 py-4 font-mono text-gray-500">{Number(n.views ?? 0).toLocaleString('ko-KR')}</td>
                                    <td className="px-5 py-4 text-xs text-gray-400">
                                      {new Date(n.created_at).toLocaleDateString()}
                                    </td>
                                  </>
                                )}
                                <td className="px-5 py-4 text-right space-x-2">
                                  {(currentUser?.role !== 'viewer' || (currentSubPath === 'about/ir/news' && currentUser?.username === 'mkkim')) && (
                                    <button
                                      onClick={() => openEditModal(n, 'news')}
                                      className="text-gray-500 hover:text-brand-green p-1 transition-colors cursor-pointer inline-block"
                                    >
                                      <Edit size={14} />
                                    </button>
                                  )}
                                  {(currentUser?.role === 'super_admin' || (currentSubPath === 'about/ir/news' && currentUser?.username === 'mkkim')) && (
                                    <button
                                      onClick={() => handleDeleteItem(n.id, 'news')}
                                      className="text-gray-500 hover:text-red-450 p-1 transition-colors cursor-pointer inline-block"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  )}
                                </td>
                              </tr>
                            );
                          });
                        })()}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Case D: Inquiries View */}
              {(currentSubPath === 'inquiries' ||
                currentSubPath === 'contact/inquiry/check' ||
                currentSubPath === 'contact/inquiry' ||
                currentSubPath === 'contact/inquiry/sales' ||
                currentSubPath === 'contact/inquiry/corruption') && (
                <div className="space-y-4">
                  {(currentSubPath === 'inquiries' || currentSubPath === 'contact/inquiry/check') && (
                    <div className="flex items-center gap-2 pb-2 overflow-x-auto text-xs">
                      <button
                        onClick={() => setInquiryCategoryFilter('all')}
                        className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                          inquiryCategoryFilter === 'all'
                            ? 'bg-brand-green text-gray-950 shadow-md font-extrabold'
                            : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        전체 ({inquiries.length})
                      </button>
                      <button
                        onClick={() => setInquiryCategoryFilter('careers')}
                        className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                          inquiryCategoryFilter === 'careers'
                            ? 'bg-emerald-500 text-gray-950 shadow-md font-extrabold'
                            : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        상시 채용지원 ({inquiries.filter(i => i.subject.startsWith('[상시 채용지원]')).length})
                      </button>
                      <button
                        onClick={() => setInquiryCategoryFilter('product')}
                        className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                          inquiryCategoryFilter === 'product'
                            ? 'bg-teal-400 text-gray-950 shadow-md font-extrabold'
                            : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        제품 문의 ({inquiries.filter(i => i.subject.startsWith('[제품 문의]')).length})
                      </button>
                      <button
                        onClick={() => setInquiryCategoryFilter('sales')}
                        className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                          inquiryCategoryFilter === 'sales'
                            ? 'bg-cyan-400 text-gray-950 shadow-md font-extrabold'
                            : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        영업 문의 ({inquiries.filter(i => i.subject.startsWith('[영업 문의]')).length})
                      </button>
                      <button
                        onClick={() => setInquiryCategoryFilter('corruption')}
                        className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                          inquiryCategoryFilter === 'corruption'
                            ? 'bg-rose-500 text-white shadow-md font-extrabold'
                            : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        부패신고 ({inquiries.filter(i => i.subject.startsWith('[부패신고 문의]')).length})
                      </button>
                      <button
                        onClick={() => setInquiryCategoryFilter('ci')}
                        className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                          inquiryCategoryFilter === 'ci'
                            ? 'bg-brand-green text-white shadow-md font-extrabold'
                            : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        CI 사용 신청 ({inquiries.filter(i => i.subject.startsWith('[CI 사용 신청]')).length})
                      </button>
                    </div>
                  )}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Column: Inquiries List */}
                  <div className="lg:col-span-2 bg-[#0a1120]/65 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs md:text-sm">
                        <thead className="bg-white/[0.03] border-b border-white/10 text-gray-400 font-bold uppercase tracking-wider">
                          <tr>
                            <th className="px-4 py-4 w-[25%]">작성자</th>
                            <th className="px-4 py-4 w-[43%]">제목</th>
                            <th className="px-4 py-4 w-[20%]">작성일</th>
                            <th className="px-4 py-4 w-[12%] text-right">관리</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-gray-300 font-medium">
                          {filteredInquiries.length > 0 ? (
                            filteredInquiries.map(inq => {
                              const { prefix, clean } = getCleanSubjectAndPrefix(inq.subject);
                              return (
                                <tr 
                                  key={inq.id} 
                                  onClick={() => setSelectedInquiry(inq)}
                                  className={`hover:bg-white/[0.02] border-b border-white/5 transition-colors cursor-pointer ${
                                    selectedInquiry?.id === inq.id ? 'bg-brand-green/10 text-white' : ''
                                  }`}
                                >
                                  <td className="px-4 py-4 font-bold text-white">
                                    {inq.name}
                                    <span className="block text-[10px] text-gray-500 font-normal font-mono">{inq.email}</span>
                                  </td>
                                  <td className="px-4 py-4 font-bold text-gray-200">
                                    {prefix && (
                                      <span className={`inline-block mr-2 px-1.5 py-0.5 text-[9px] font-black rounded ${
                                        prefix === '제품 문의' ? 'bg-brand-teal/10 text-brand-teal border border-brand-teal/20' :
                                        prefix === '영업 문의' ? 'bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20' :
                                        prefix === '부패신고' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                                        prefix === '상시 채용' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                        prefix === 'CI 사용 신청' ? 'bg-brand-green/15 text-emerald-300 border border-emerald-400/30' :
                                        'bg-brand-blue/10 text-brand-blue border border-brand-blue/20'
                                      }`}>
                                        {prefix}
                                      </span>
                                    )}
                                    {clean}
                                  </td>
                                  <td className="px-4 py-4 text-xs text-gray-400">
                                    {new Date(inq.created_at).toLocaleDateString()}
                                  </td>
                                  <td className="px-4 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                                    <div className="flex items-center justify-end space-x-1.5">
                                      <button
                                        onClick={() => handleOpenResendModal(inq)}
                                        className="text-gray-400 hover:text-emerald-400 p-1 cursor-pointer transition-colors"
                                        title="알림 메일 재발송"
                                      >
                                        <Mail size={14} />
                                      </button>
                                      {currentUser?.role === 'super_admin' ? (
                                        <button
                                          onClick={() => handleDeleteItem(inq.id, 'inquiry')}
                                          className="text-gray-500 hover:text-red-450 p-1 cursor-pointer transition-colors"
                                          title="삭제"
                                        >
                                          <Trash2 size={14} />
                                        </button>
                                      ) : (
                                        <span className="text-[10px] text-gray-650">권한없음</span>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              );
                            })
                          ) : (
                            <tr>
                              <td colSpan={4} className="text-center py-12 text-gray-550 text-xs">
                                등록된 고객 문의사항이 없습니다.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  {/* Right Column: Inquiry detail */}
                  <div className="bg-[#0a1120]/65 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-md space-y-4 h-fit text-white">
                    <div className="pb-2 border-b border-white/10 flex items-center justify-between">
                      <h3 className="text-sm font-extrabold text-white flex items-center space-x-1.5">
                        <span>문의내용 상세 확인</span>
                      </h3>
                      {selectedInquiry && (
                        <button
                          onClick={() => handleOpenResendModal(selectedInquiry)}
                          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 transition-all cursor-pointer shadow-xs hover:border-emerald-400"
                          title="담당자 알림 메일 재발송"
                        >
                          <Mail size={13} />
                          <span>메일 재발송</span>
                        </button>
                      )}
                    </div>

                    {selectedInquiry ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3 text-xs bg-white/5 p-3.5 rounded-lg border border-white/10 font-semibold">
                          <div>
                            <span className="text-[10px] text-gray-400 uppercase block">작성자</span>
                            <span className="text-white font-bold">{selectedInquiry.name}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-gray-400 uppercase block">연락처</span>
                            <span className="text-white font-mono">{selectedInquiry.phone || '미기재'}</span>
                          </div>
                          <div className="col-span-2">
                            <span className="text-[10px] text-gray-400 uppercase block">이메일</span>
                            <span className="text-white font-mono">{selectedInquiry.email || '미기재'}</span>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <span className="text-[10px] text-gray-400 uppercase block">제목</span>
                          <div className="text-white font-bold bg-white/5 p-3 rounded-lg border border-white/10 text-xs">
                            {(() => {
                              const { prefix, clean } = getCleanSubjectAndPrefix(selectedInquiry.subject);
                              return (
                                <>
                                  {prefix && (
                                    <span className={`inline-block mr-2 px-1.5 py-0.5 text-[9px] font-black rounded ${
                                      prefix === '제품 문의' ? 'bg-brand-teal/10 text-brand-teal border border-brand-teal/20' :
                                      prefix === '영업 문의' ? 'bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20' :
                                      prefix === '부패신고' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                                      prefix === '상시 채용' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                      'bg-brand-blue/10 text-brand-blue border border-brand-blue/20'
                                    }`}>
                                      {prefix}
                                    </span>
                                  )}
                                  {clean}
                                </>
                              );
                            })()}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <span className="text-[10px] text-gray-400 uppercase block">문의내용</span>
                          <div className="text-gray-200 bg-white/5 p-3.5 rounded-lg border border-white/10 text-xs min-h-[150px] whitespace-pre-wrap font-medium">
                            {selectedInquiry.content}
                          </div>
                        </div>

                        {(() => {
                          const safeFileHref = sanitizeUrl(selectedInquiry.file_url, false);
                          if (!safeFileHref) return null;
                          return (
                            <div className="space-y-1.5 pt-1">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] text-gray-400 uppercase">첨부파일</span>
                                <span className="text-[10px] font-semibold text-emerald-400/90 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                                  🔒 영구 보관 (관리자 전용)
                                </span>
                              </div>
                              <a
                                href={safeFileHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 hover:text-emerald-200 text-xs font-semibold transition-colors w-full"
                              >
                                <span>📎</span>
                                <span className="truncate flex-1">{selectedInquiry.file_name || '첨부파일 다운로드'}</span>
                                <span className="text-[11px] text-emerald-400/80 font-normal">다운로드 ↗</span>
                              </a>
                            </div>
                          );
                        })()}
                      </div>
                    ) : (
                      <div className="text-center py-12 text-gray-550 text-xs">
                        확인할 문의사항을 선택해 주세요.
                      </div>
                    )}
                  </div>
                </div>
                </div>
              )}

              {/* Case E: Static Text Content CMS Editor */}
              {currentSubPath !== '' && 
               currentSubPath !== 'business/finished/search' && 
               currentSubPath !== 'business/finished/news' && 
               currentSubPath !== 'rd/pipeline' && 
               currentSubPath !== 'contact/newsroom/press' && 
               currentSubPath !== 'contact/newsroom/media' && 
               currentSubPath !== 'about/ir/news' && 
               currentSubPath !== 'contact/careers/jobs' && 
               currentSubPath !== 'contact/inquiry/check' && 
               currentSubPath !== 'contact/inquiry' && 
               currentSubPath !== 'contact/inquiry/sales' && 
               currentSubPath !== 'contact/inquiry/corruption' && 
               currentSubPath !== 'inquiries' && 
               currentSubPath !== 'admin-users' && 
               currentSubPath !== 'activity-logs' && 
               currentSubPath !== 'popups' && 
               currentSubPath !== 'backup-settings' && 
               currentSubPath !== 'seo-settings' && 
               currentSubPath !== 'main-settings' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Left: Content Editor Form */}
                    <div className={`${
                      previewWidthMode === 'hidden'
                        ? 'lg:col-span-12 2xl:col-span-12'
                        : previewWidthMode === 'expanded' 
                        ? 'lg:col-span-4 2xl:col-span-3' 
                        : previewWidthMode === 'normal' 
                        ? 'lg:col-span-6 2xl:col-span-6' 
                        : 'lg:col-span-5 2xl:col-span-4'
                    } bg-[#0a1120]/65 border border-white/10 rounded-2xl p-5 md:p-6 shadow-2xl backdrop-blur-md space-y-4 text-white transition-all duration-300 min-w-0`}>
                      <div className="flex items-center justify-between pb-2 border-b border-white/10 gap-2">
                        <h3 className="text-sm font-extrabold text-white">
                          {currentSubPath === 'about/intro'
                            ? '문구 에디터 (기업개요)'
                            : currentSubPath === 'about/ci' ? 'CI 소개'
                            : currentSubPath === 'about/ir/announcement' ? '공시정보 관리'
                            : currentSubPath === 'about/ir/financial' ? '재무정보 관리'
                            : '문구 에디터'}
                        </h3>
                        <div className="flex items-center gap-2">
                          {previewWidthMode === 'hidden' && (
                            <button
                              type="button"
                              onClick={() => handleSetPreviewWidthMode('wide')}
                              className="inline-flex items-center space-x-1.5 bg-white/10 hover:bg-white/15 border border-white/15 text-gray-200 hover:text-white px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer"
                              title="실시간 미리보기 다시 표시"
                            >
                              <Eye size={13} />
                              <span>미리보기 표시</span>
                            </button>
                          )}
                          {currentUser?.role !== 'viewer' && (
                            <button
                              onClick={async () => {
                                const activeKey = currentSubPath === 'about/intro' ? activeIntroTab : currentSubPath;
                                setSavingStatic(true);
                                try {
                                  const res = await fetch('/api/management/contents', {
                                    method: 'PUT',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ page_key: activeKey, content: staticContent }),
                                  });
                                  if (res.ok) {
                                    alert('콘텐츠가 성공적으로 저장되었습니다.');
                                    fetchStaticContent(activeKey);
                                  } else {
                                    alert('저장에 실패했습니다.');
                                  }
                                } catch (e) {
                                  console.error(e);
                                  alert('저장 중 오류 발생');
                                } finally {
                                  setSavingStatic(false);
                                }
                              }}
                              disabled={savingStatic}
                              className="inline-flex items-center space-x-1 bg-brand-green hover:bg-brand-green-dark text-white px-3.5 py-2 rounded-lg text-xs font-bold transition-all hover:scale-[1.02] shadow-md shadow-brand-green/10 cursor-pointer disabled:opacity-50"
                            >
                              <Save size={14} />
                              <span>저장하기</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="space-y-4">
                        {/* 1. 회사소개 본문 */}
                        {currentSubPath === 'about/intro' && activeIntroTab === 'about/intro' && (
                          <div className="space-y-4">
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-gray-400 block">소개글 제목 (Title)</label>
                              <input
                                type="text"
                                value={staticContent.split('|')[0] || ''}
                                onChange={(e) => {
                                  const parts = staticContent.split('|');
                                  const body = parts.slice(1).join('|');
                                  setStaticContent(e.target.value + '|' + body);
                                }}
                                className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] focus:shadow-md focus:shadow-brand-green/5 transition-all"
                                placeholder="기업개요 제목을 입력하세요 (줄바꿈이 필요한 경우 \n 입력)."
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-gray-400 block">소개글 본문 내용 (Content)</label>
                              <div className="bg-white rounded-xl overflow-hidden text-gray-900">
                                <RichTextEditor
                                  value={(() => {
                                    const parts = (staticContent || '').split('|');
                                    const hasImg = parts.length >= 3 && (parts[1].startsWith('/') || parts[1].startsWith('http'));
                                    return hasImg ? parts.slice(2).join('|') : parts.slice(1).join('|') || '';
                                  })()}
                                  onChange={(val) => {
                                    const parts = staticContent.split('|');
                                    const title = parts[0] || '';
                                    setStaticContent(title + '|' + val);
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 2. 핵심역량 */}
                        {currentSubPath === 'about/intro' && activeIntroTab === 'about/intro/competencies' && (
                          <div className="space-y-4">
                            {[0, 1, 2].map((idx) => {
                              const line = (staticContent || '').split('\n')[idx] || '';
                              const lineParts = line.split('|');
                              const title = lineParts[0] || '';
                              const desc = lineParts[1] || '';
                              return (
                                <div key={idx} className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                  <span className="text-[10px] font-bold text-brand-green uppercase">역량 #{idx + 1}</span>
                                  <div className="space-y-1">
                                    <label className="text-[11px] text-gray-400 block">역량 제목</label>
                                    <input
                                      type="text"
                                      value={title}
                                      onChange={(e) => {
                                        const lines = (staticContent || '').split('\n');
                                        while (lines.length <= idx) lines.push('');
                                        const currentLineParts = lines[idx].split('|');
                                        currentLineParts[0] = e.target.value;
                                        if (currentLineParts.length < 2) currentLineParts.push('');
                                        lines[idx] = currentLineParts.join('|');
                                        setStaticContent(lines.join('\n'));
                                      }}
                                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                      placeholder="역량 제목을 입력하세요."
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[11px] text-gray-400 block">역량 설명</label>
                                    <textarea
                                      value={desc}
                                      onChange={(e) => {
                                        const lines = (staticContent || '').split('\n');
                                        while (lines.length <= idx) lines.push('');
                                        const currentLineParts = lines[idx].split('|');
                                        if (currentLineParts.length < 2) currentLineParts.push('');
                                        currentLineParts[1] = e.target.value;
                                        lines[idx] = currentLineParts.join('|');
                                        setStaticContent(lines.join('\n'));
                                      }}
                                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none min-h-[60px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                      placeholder="설명 내용을 입력하세요."
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* 3. 비전/미션 */}
                        {currentSubPath === 'about/intro' && activeIntroTab === 'about/intro/vision' && (
                          <div className="space-y-4">
                            {['Mission', 'Vision'].map((type, idx) => {
                              const line = (staticContent || '').split('\n')[idx] || '';
                              const lineParts = line.split('|');
                              const title = lineParts[0] || '';
                              const desc = lineParts[1] || '';
                              return (
                                <div key={type} className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                  <span className="text-[10px] font-bold text-brand-green uppercase">{type} 설정</span>
                                  <div className="space-y-1">
                                    <label className="text-[11px] text-gray-400 block">{type} 제목</label>
                                    <input
                                      type="text"
                                      value={title}
                                      onChange={(e) => {
                                        const lines = (staticContent || '').split('\n');
                                        while (lines.length <= idx) lines.push('');
                                        const currentLineParts = lines[idx].split('|');
                                        currentLineParts[0] = e.target.value;
                                        if (currentLineParts.length < 2) currentLineParts.push('');
                                        lines[idx] = currentLineParts.join('|');
                                        setStaticContent(lines.join('\n'));
                                      }}
                                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                      placeholder={`${type} 제목을 입력하세요.`}
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[11px] text-gray-400 block">{type} 설명</label>
                                    <textarea
                                      value={desc}
                                      onChange={(e) => {
                                        const lines = (staticContent || '').split('\n');
                                        while (lines.length <= idx) lines.push('');
                                        const currentLineParts = lines[idx].split('|');
                                        if (currentLineParts.length < 2) currentLineParts.push('');
                                        currentLineParts[1] = e.target.value;
                                        lines[idx] = currentLineParts.join('|');
                                        setStaticContent(lines.join('\n'));
                                      }}
                                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none min-h-[70px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                      placeholder={`${type} 설명을 입력하세요.`}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* 4. 핵심가치 */}
                        {currentSubPath === 'about/intro' && activeIntroTab === 'about/intro/values' && (
                          <div className="space-y-4">
                            {[0, 1, 2, 3, 4].map((idx) => {
                              const line = (staticContent || '').split('\n')[idx] || '';
                              const lineParts = line.split('|');
                              const valueName = lineParts[0] || '';
                              const subtitle = lineParts[1] || '';
                              const desc = lineParts[2] || '';
                              const letter = ['D', 'A', 'S', 'A', 'N'][idx];
                              return (
                                <div key={idx} className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                  <div className="flex items-center space-x-2">
                                    <span className="w-5 h-5 rounded bg-brand-green/20 text-brand-green flex items-center justify-center font-bold text-xs">{letter}</span>
                                    <span className="text-[10px] font-bold text-brand-green uppercase">핵심 가치 #{idx + 1}</span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                      <label className="text-[11px] text-gray-400 block">가치 영문명 (Value Name)</label>
                                      <input
                                        type="text"
                                        value={valueName}
                                        onChange={(e) => {
                                          const lines = (staticContent || '').split('\n');
                                          while (lines.length <= idx) lines.push('');
                                          const currentLineParts = lines[idx].split('|');
                                          currentLineParts[0] = e.target.value;
                                          while (currentLineParts.length < 3) currentLineParts.push('');
                                          lines[idx] = currentLineParts.join('|');
                                          setStaticContent(lines.join('\n'));
                                        }}
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                        placeholder="예: Devotion"
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[11px] text-gray-400 block">소제목 (Subtitle)</label>
                                      <input
                                        type="text"
                                        value={subtitle}
                                        onChange={(e) => {
                                          const lines = (staticContent || '').split('\n');
                                          while (lines.length <= idx) lines.push('');
                                          const currentLineParts = lines[idx].split('|');
                                          while (currentLineParts.length < 2) currentLineParts.push('');
                                          currentLineParts[1] = e.target.value;
                                          while (currentLineParts.length < 3) currentLineParts.push('');
                                          lines[idx] = currentLineParts.join('|');
                                          setStaticContent(lines.join('\n'));
                                        }}
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                        placeholder="예: 신뢰와 책임"
                                      />
                                    </div>
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[11px] text-gray-400 block">가치 설명</label>
                                    <textarea
                                      value={desc}
                                      onChange={(e) => {
                                        const lines = (staticContent || '').split('\n');
                                        while (lines.length <= idx) lines.push('');
                                        const currentLineParts = lines[idx].split('|');
                                        while (currentLineParts.length < 3) currentLineParts.push('');
                                        currentLineParts[2] = e.target.value;
                                        lines[idx] = currentLineParts.join('|');
                                        setStaticContent(lines.join('\n'));
                                      }}
                                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none min-h-[60px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                      placeholder="핵심 가치 상세 설명 내용을 입력하세요."
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* 5. 경영철학 */}
                        {currentSubPath === 'about/intro' && activeIntroTab === 'about/intro/philosophy' && (
                          <div className="space-y-4">
                            {(() => {
                              const lines = (staticContent || '').split('\n');
                              const quote = lines[0] || '';
                              return (
                                <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                  <span className="text-[10px] font-bold text-brand-green uppercase">경영철학 인용구</span>
                                  <div className="space-y-1">
                                    <label className="text-[11px] text-gray-400 block">메인 인용구 (Quote)</label>
                                    <input
                                      type="text"
                                      value={quote}
                                      onChange={(e) => {
                                        const currentLines = (staticContent || '').split('\n');
                                        currentLines[0] = e.target.value;
                                        setStaticContent(currentLines.join('\n'));
                                      }}
                                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                      placeholder="경영철학 메인 문구를 입력하세요."
                                    />
                                  </div>
                                </div>
                              );
                            })()}

                            {[1, 2, 3].map((idx) => {
                              const line = (staticContent || '').split('\n')[idx] || '';
                              const lineParts = line.split('|');
                              const title = lineParts[0] || '';
                              const desc = lineParts[1] || '';
                              return (
                                <div key={idx} className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                  <span className="text-[10px] font-bold text-brand-green uppercase">핵심 기둥 #{idx} (Pillar)</span>
                                  <div className="space-y-1">
                                    <label className="text-[11px] text-gray-400 block">기둥 제목</label>
                                    <input
                                      type="text"
                                      value={title}
                                      onChange={(e) => {
                                        const lines = (staticContent || '').split('\n');
                                        while (lines.length <= idx) lines.push('');
                                        const currentLineParts = lines[idx].split('|');
                                        currentLineParts[0] = e.target.value;
                                        if (currentLineParts.length < 2) currentLineParts.push('');
                                        lines[idx] = currentLineParts.join('|');
                                        setStaticContent(lines.join('\n'));
                                      }}
                                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                      placeholder="기둥 제목을 입력하세요."
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[11px] text-gray-400 block">기둥 설명</label>
                                    <textarea
                                      value={desc}
                                      onChange={(e) => {
                                        const lines = (staticContent || '').split('\n');
                                        while (lines.length <= idx) lines.push('');
                                        const currentLineParts = lines[idx].split('|');
                                        if (currentLineParts.length < 2) currentLineParts.push('');
                                        currentLineParts[1] = e.target.value;
                                        lines[idx] = currentLineParts.join('|');
                                        setStaticContent(lines.join('\n'));
                                      }}
                                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none min-h-[60px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                      placeholder="상세 설명 내용을 입력하세요."
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* 6. 건강한 문화 */}
                        {currentSubPath === 'about/intro' && activeIntroTab === 'about/intro/culture' && (
                          <div className="space-y-4">
                            {(() => {
                              const lines = (staticContent || '').split('\n');
                              let mainTitle = '다산인의 건강한 문화';
                              let subText = '';
                              const isLegacy = lines.length < 5;

                              if (isLegacy) {
                                subText = lines[0] || '';
                              } else {
                                mainTitle = lines[0] || '다산인의 건강한 문화';
                                subText = lines[1] || '';
                              }

                              return (
                                <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-4">
                                  <span className="text-[10px] font-bold text-brand-green uppercase block">건강한 문화 소개글</span>
                                  <div className="space-y-1">
                                    <label className="text-[11px] text-gray-400 block">메인 타이틀 (Main Title)</label>
                                    <input
                                      type="text"
                                      value={mainTitle}
                                      onChange={(e) => {
                                        const currentLines = (staticContent || '').split('\n');
                                        if (currentLines.length < 5) {
                                          // Upgrade to 5 lines
                                          const newLines = [
                                            e.target.value,
                                            currentLines[0] || '',
                                            currentLines[1] || '',
                                            currentLines[2] || '',
                                            currentLines[3] || ''
                                          ];
                                          setStaticContent(newLines.join('\n'));
                                        } else {
                                          currentLines[0] = e.target.value;
                                          setStaticContent(currentLines.join('\n'));
                                        }
                                      }}
                                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                      placeholder="예: 다산인의 건강한 문화"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[11px] text-gray-400 block">서브 카피 (Sub Text)</label>
                                    <input
                                      type="text"
                                      value={subText}
                                      onChange={(e) => {
                                        const currentLines = (staticContent || '').split('\n');
                                        if (currentLines.length < 5) {
                                          // Upgrade to 5 lines
                                          const newLines = [
                                            '다산인의 건강한 문화',
                                            e.target.value,
                                            currentLines[1] || '',
                                            currentLines[2] || '',
                                            currentLines[3] || ''
                                          ];
                                          setStaticContent(newLines.join('\n'));
                                        } else {
                                          currentLines[1] = e.target.value;
                                          setStaticContent(currentLines.join('\n'));
                                        }
                                      }}
                                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                      placeholder="소개 서브 문구를 입력하세요."
                                    />
                                  </div>
                                </div>
                              );
                            })()}

                            {[1, 2, 3].map((idx) => {
                              const lines = (staticContent || '').split('\n');
                              const isLegacy = lines.length < 5;
                              const lineIndex = isLegacy ? idx : idx + 1;

                              const line = lines[lineIndex] || '';
                              const lineParts = line.split('|');
                              const title = lineParts[0] || '';
                              const desc = lineParts[1] || '';

                              const icons = [
                                <Heart size={14} key="heart" className="text-brand-teal" />,
                                <BookOpen size={14} key="book" className="text-brand-cyan" />,
                                <MessageSquare size={14} key="msg" className="text-blue-400" />
                              ];

                              return (
                                <div key={idx} className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                  <div className="flex items-center space-x-2">
                                    <div className="w-6 h-6 rounded bg-white/5 flex items-center justify-center">
                                      {icons[(idx - 1) % icons.length]}
                                    </div>
                                    <span className="text-[10px] font-bold text-brand-green uppercase">문화 요목 #{idx}</span>
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[11px] text-gray-400 block">항목 제목</label>
                                    <input
                                      type="text"
                                      value={title}
                                      onChange={(e) => {
                                        const currentLines = (staticContent || '').split('\n');
                                        const targetIndex = currentLines.length < 5 ? idx : idx + 1;
                                        
                                        while (currentLines.length <= targetIndex) {
                                          currentLines.push('');
                                        }

                                        const currentLineParts = currentLines[targetIndex].split('|');
                                        currentLineParts[0] = e.target.value;
                                        if (currentLineParts.length < 2) currentLineParts.push('');
                                        currentLines[targetIndex] = currentLineParts.join('|');
                                        setStaticContent(currentLines.join('\n'));
                                      }}
                                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                      placeholder="항목 제목을 입력하세요."
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[11px] text-gray-400 block">설명</label>
                                    <textarea
                                      value={desc}
                                      onChange={(e) => {
                                        const currentLines = (staticContent || '').split('\n');
                                        const targetIndex = currentLines.length < 5 ? idx : idx + 1;
                                        
                                        while (currentLines.length <= targetIndex) {
                                          currentLines.push('');
                                        }

                                        const currentLineParts = currentLines[targetIndex].split('|');
                                        if (currentLineParts.length < 2) currentLineParts.push('');
                                        currentLineParts[1] = e.target.value;
                                        currentLines[targetIndex] = currentLineParts.join('|');
                                        setStaticContent(currentLines.join('\n'));
                                      }}
                                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none min-h-[60px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                      placeholder="항목 상세 설명 내용을 입력하세요."
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* 다른 모든 정적 페이지 (사업영역, 연혁, CI, 공장및연구소, 찾아오시는길, IR 공시/재무, 연구소 소개/활동 제외) */}
                        {currentSubPath !== 'about/intro' && 
                         currentSubPath !== 'about/business-area' && 
                         currentSubPath !== 'about/history' && 
                         currentSubPath !== 'about/ci' && 
                         currentSubPath !== 'about/facilities' && 
                         currentSubPath !== 'about/location' &&
                         currentSubPath !== 'about/ir/announcement' &&
                         currentSubPath !== 'about/ir/financial' &&
                         currentSubPath !== 'rd/intro' &&
                         currentSubPath !== 'rd/activities' &&
                         currentSubPath !== 'business/finished/news' &&
                         currentSubPath !== 'business/api' &&
                         currentSubPath !== 'business/api/raw' &&
                         currentSubPath !== 'business/api/intermediates' &&
                         currentSubPath !== 'business/cdmo' &&
                         currentSubPath !== 'business/cdmo/quality' &&
                         currentSubPath !== 'business/cdmo/advantages' &&
                         currentSubPath !== 'business/cdmo/logistics' &&
                         currentSubPath !== 'contact/careers/talent' &&
                         currentSubPath !== 'contact/careers/process' &&
                          currentSubPath !== 'about/esg/ethics' &&
                          currentSubPath !== 'about/esg/environment' &&
                          currentSubPath !== 'about/esg/safety' &&
                          currentSubPath !== 'about/esg/anti-corruption' &&
                          currentSubPath !== 'about/esg/code-of-ethics' && (
                          <div className="space-y-4">
                            {/* Case Greeting: 인사말 좌측 대표 사진 업로드 */}
                            {currentSubPath === 'about/greeting' && (() => {
                              const parts = (staticContent || '').split('|');
                              const maybeImg = parts.length >= 3 ? (parts[1] || '').trim() : '';
                              const hasImg = Boolean(maybeImg && (maybeImg.startsWith('/') || /^https?:\/\//i.test(maybeImg)));
                              const currentPhoto = hasImg ? maybeImg : '/images/greeting_factory.jpg';
                              return (
                                <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[10px] font-bold text-brand-green uppercase flex items-center gap-1.5">
                                      <ImageIcon size={14} />
                                      <span>인사말 대표 사진 (좌측 5:6 세로형)</span>
                                    </span>
                                    <span className="text-[9px] text-gray-400">CEO 메시지 좌측에 노출됩니다</span>
                                  </div>
                                  <div className="flex flex-col sm:flex-row items-center gap-4">
                                    <div className="w-24 sm:w-28 aspect-[5/6] rounded-lg overflow-hidden bg-white border border-white/15 relative shrink-0">
                                      <img
                                        src={currentPhoto}
                                        alt="인사말 대표 사진 미리보기"
                                        className="w-full h-full object-cover object-center"
                                      />
                                    </div>
                                    <div className="flex-1 space-y-2 w-full text-center sm:text-left">
                                      {currentUser?.role !== 'viewer' && (
                                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                                          <input
                                            type="file"
                                            accept="image/*"
                                            id="greeting-photo-upload"
                                            className="hidden"
                                            disabled={uploadingHeroBanner}
                                            onChange={async (e) => {
                                              const file = e.target.files?.[0];
                                              if (!file) return;
                                              setUploadingHeroBanner(true);
                                              try {
                                                const formData = new FormData();
                                                formData.append('file', file);
                                                const res = await fetch('/api/upload', { method: 'POST', body: formData });
                                                if (res.ok) {
                                                  const data = await res.json();
                                                  const curParts = (staticContent || '').split('|');
                                                  const curTitle = curParts[0] || 'CEO 메시지';
                                                  const curMaybeImg = curParts.length >= 3 ? (curParts[1] || '').trim() : '';
                                                  const curHasImg = Boolean(curMaybeImg && (curMaybeImg.startsWith('/') || /^https?:\/\//i.test(curMaybeImg)));
                                                  const curBody = curHasImg ? curParts.slice(2).join('|') : curParts.slice(1).join('|');
                                                  setStaticContent(`${curTitle}|${data.url}|${curBody}`);
                                                } else {
                                                  const errData = await res.json().catch(() => ({}));
                                                  alert(errData.error || '사진 업로드 실패');
                                                }
                                              } catch (err) {
                                                console.error(err);
                                                alert('업로드 중 오류 발생');
                                              } finally {
                                                setUploadingHeroBanner(false);
                                                e.target.value = '';
                                              }
                                            }}
                                          />
                                          <label
                                            htmlFor="greeting-photo-upload"
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green hover:bg-brand-green-dark text-white rounded-lg text-xs font-bold cursor-pointer transition-colors"
                                          >
                                            <UploadCloud size={13} />
                                            <span>{uploadingHeroBanner ? '업로드 중...' : '사진 업로드 / 변경'}</span>
                                          </label>
                                          {hasImg && (
                                            <button
                                              type="button"
                                              onClick={() => {
                                                const curParts = (staticContent || '').split('|');
                                                const curTitle = curParts[0] || 'CEO 메시지';
                                                const curBody = curParts.slice(2).join('|');
                                                setStaticContent(`${curTitle}|${curBody}`);
                                              }}
                                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white/10 hover:bg-white/15 text-gray-300 rounded-lg text-[11px] font-medium transition-colors cursor-pointer"
                                            >
                                              <RotateCcw size={12} />
                                              <span>기본 사진으로 복원</span>
                                            </button>
                                          )}
                                        </div>
                                      )}
                                      <p className="text-[10px] text-gray-400 leading-relaxed">
                                        권장 규격: 5:6 세로 비율 (예: 900×1080px 이상 고해상도 JPG/PNG/WebP)<br />
                                        업로드 후 우측 상단의 <strong className="text-gray-200">저장하기</strong>를 눌러야 실제 페이지에 반영됩니다.
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              );
                            })()}
                            {/* Case ESG: Ethics (지속가능경영) 대표 히어로 배너 사진 업로드 */}
                            {currentSubPath === 'about/esg/ethics' && (() => {
                              const parts = (staticContent || '').split('|');
                              const hasImg = parts.length >= 3 && (parts[1].startsWith('/') || parts[1].startsWith('http'));
                              const currentHero = hasImg ? parts[1] : '/images/ESG.jpg';
                              return (
                                <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3 mb-2">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-bold text-brand-green uppercase flex items-center gap-1.5">
                                      <ImageIcon size={14} />
                                      <span>지속가능경영 대표 비주얼 사진 (상단 21:9 와이드)</span>
                                    </span>
                                    <span className="text-[9px] text-gray-400">사용자 페이지 상단 와이드 화면에 노출됩니다</span>
                                  </div>
                                  <div className="flex flex-col sm:flex-row items-center gap-4">
                                    <div className="w-full sm:w-44 aspect-[21/9] rounded-lg overflow-hidden bg-slate-900 border border-white/15 relative shrink-0">
                                      <img
                                        src={currentHero}
                                        alt="ESG Hero Banner Preview"
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                    <div className="flex-1 space-y-2 w-full text-center sm:text-left">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <input
                                          type="file"
                                          accept="image/*"
                                          id="esg-ethics-hero-upload"
                                          className="hidden"
                                          disabled={uploadingHeroBanner}
                                          onChange={async (e) => {
                                            const file = e.target.files?.[0];
                                            if (!file) return;
                                            setUploadingHeroBanner(true);
                                            try {
                                              const formData = new FormData();
                                              formData.append('file', file);
                                              const res = await fetch('/api/upload', { method: 'POST', body: formData });
                                              if (res.ok) {
                                                const data = await res.json();
                                                const curParts = (staticContent || '').split('|');
                                                const curTitle = curParts[0] || '지속가능경영 (ESG Management)';
                                                const curBody = curParts.length >= 3 && (curParts[1].startsWith('/') || curParts[1].startsWith('http')) ? curParts.slice(2).join('|') : curParts.slice(1).join('|');
                                                setStaticContent(`${curTitle}|${data.url}|${curBody}`);
                                              } else {
                                                alert('사진 업로드 실패');
                                              }
                                            } catch (err) {
                                              console.error(err);
                                              alert('업로드 중 오류 발생');
                                            } finally {
                                              setUploadingHeroBanner(false);
                                            }
                                          }}
                                        />
                                        <label
                                          htmlFor="esg-ethics-hero-upload"
                                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green hover:bg-brand-green-dark text-white rounded-lg text-xs font-bold cursor-pointer transition-colors"
                                        >
                                          <UploadCloud size={13} />
                                          <span>{uploadingHeroBanner ? '업로드 중...' : '대표 사진 업로드 / 변경'}</span>
                                        </label>
                                        {hasImg && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const curParts = (staticContent || '').split('|');
                                              const curTitle = curParts[0] || '지속가능경영 (ESG Management)';
                                              const curBody = curParts.slice(2).join('|');
                                              setStaticContent(`${curTitle}|${curBody}`);
                                            }}
                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white/10 hover:bg-white/15 text-gray-300 rounded-lg text-[11px] font-medium transition-colors"
                                          >
                                            <RotateCcw size={12} />
                                            <span>기본 사진으로 복원</span>
                                          </button>
                                        )}
                                      </div>
                                      <p className="text-[9px] text-gray-400">
                                        권장 규격: 21:9 와이드 비율 (1920x820px 이상 고해상도)
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              );
                            })()}
                            {currentSubPath === 'about/esg/ethics' ? (
                              <div className="bg-brand-green/10 border border-brand-green/20 rounded-xl p-4 text-xs text-gray-300 space-y-2">
                                <div className="flex items-center gap-1.5 font-bold text-brand-green">
                                  <Sparkles size={14} />
                                  <span>ESG 지속가능경영 고도화 디자인 적용 페이지</span>
                                </div>
                                <p className="leading-relaxed text-gray-400">
                                  지속가능경영 페이지는 상단 대표 비주얼 사진과 함께 친환경(E), 사회적 책임(S), 정도경영(G)의 대형 쇼케이스 카드 및 공인 인증(ISO 14001, ISO 45001, ISO 37001, K-ESG) 규격이 체계적으로 자동 구성되어 제공됩니다. 상단 사진 변경 시 사용자 페이지와 우측 실시간 미리보기에 즉시 반영됩니다.
                                </p>
                              </div>
                            ) : (
                              <>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">제목 (Title)</label>
                                  <input
                                    type="text"
                                    value={staticContent.split('|')[0] || ''}
                                    onChange={(e) => {
                                      const parts = (staticContent || '').split('|');
                                      const hasImg = parts.length >= 3 && (parts[1].startsWith('/') || parts[1].startsWith('http'));
                                      if (hasImg) {
                                        parts[0] = e.target.value;
                                        setStaticContent(parts.join('|'));
                                      } else {
                                        if (parts.length < 2) parts.push('');
                                        parts[0] = e.target.value;
                                        setStaticContent(parts.join('|'));
                                      }
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] focus:shadow-md focus:shadow-brand-green/5 transition-all"
                                    placeholder="제목을 입력하세요 (줄바꿈이 필요한 경우 \n 입력)."
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">내용 (Content)</label>
                                  <div className="min-h-[150px] bg-white text-gray-900 rounded-xl overflow-hidden border border-white/10">
                                    <RichTextEditor
                                      value={(() => {
                                        const parts = (staticContent || '').split('|');
                                        const hasImg = parts.length >= 3 && (parts[1].startsWith('/') || parts[1].startsWith('http'));
                                        return hasImg ? parts.slice(2).join('|') : parts.slice(1).join('|') || '';
                                      })()}
                                      onChange={(value) => {
                                        const parts = (staticContent || '').split('|');
                                        const hasImg = parts.length >= 3 && (parts[1].startsWith('/') || parts[1].startsWith('http'));
                                        if (hasImg) {
                                          setStaticContent((parts[0] || '') + '|' + parts[1] + '|' + value);
                                        } else {
                                          setStaticContent((parts[0] || '') + '|' + value);
                                        }
                                      }}
                                      placeholder="내용을 입력하세요."
                                    />
                                  </div>
                                </div>
                              </>
                            )}
                          </div>
                        )}

                        {/* CI 정적 페이지 */}
                        {currentSubPath === 'about/ci' && (
                          <div className="space-y-4">
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-gray-400 block">Corporate Identity</label>
                              <div className="bg-white rounded-xl overflow-hidden text-gray-900">
                                <RichTextEditor
                                  value={(staticContent || '').split('\n')[0] || ''}
                                  onChange={(val) => {
                                    const lines = (staticContent || '').split('\n');
                                    while (lines.length <= 0) lines.push('');
                                    lines[0] = val.replace(/\n/g, ''); // Replace newlines in HTML to prevent breaking DB structure
                                    setStaticContent(lines.join('\n'));
                                  }}
                                />
                              </div>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-gray-400 block">심볼마크의 의미</label>
                              <div className="bg-white rounded-xl overflow-hidden text-gray-900">
                                <RichTextEditor
                                  value={(staticContent || '').split('\n')[1] || ''}
                                  onChange={(val) => {
                                    const lines = (staticContent || '').split('\n');
                                    while (lines.length <= 1) lines.push('');
                                    lines[1] = val.replace(/\n/g, ''); // Replace newlines in HTML to prevent breaking DB structure
                                    setStaticContent(lines.join('\n'));
                                  }}
                                />
                              </div>
                            </div>

                            {/* CI 로고 업로드 */}
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                              <span className="text-[10px] font-bold text-brand-green uppercase">CI 로고 이미지 업로드</span>
                              <div className="flex items-center space-x-3">
                                <div className="bg-white rounded-lg p-2 flex items-center justify-center min-h-[50px] w-24 border border-white/10">
                                  <img
                                    src={(staticContent || '').split('\n')[10] || '/clear_space_grid.png'}
                                    alt="CI Logo Preview"
                                    className="object-contain max-h-[40px]"
                                  />
                                </div>
                                <div className="flex-1 space-y-1">
                                  <input
                                    type="file"
                                    accept="image/*"
                                    id="ci-logo-upload"
                                    className="hidden"
                                    onChange={async (e) => {
                                      const file = e.target.files?.[0];
                                      if (!file) return;
                                      setUploadingCiLogo(true);
                                      try {
                                        const formData = new FormData();
                                        formData.append('file', file);
                                        const res = await fetch('/api/upload', {
                                          method: 'POST',
                                          body: formData
                                        });
                                        if (res.ok) {
                                          const data = await res.json();
                                          const lines = (staticContent || '').split('\n');
                                          while (lines.length <= 10) lines.push('');
                                          lines[10] = data.url;
                                          setStaticContent(lines.join('\n'));
                                        } else {
                                          alert('로고 업로드에 실패했습니다.');
                                        }
                                      } catch (err) {
                                        console.error('CI logo upload error:', err);
                                        alert('업로드 중 오류가 발생했습니다.');
                                      } finally {
                                        setUploadingCiLogo(false);
                                      }
                                    }}
                                  />
                                  <label
                                    htmlFor="ci-logo-upload"
                                    className="px-3 py-2 bg-brand-green hover:bg-brand-green-dark text-white rounded-lg font-bold cursor-pointer transition-colors block text-center text-xs w-fit"
                                  >
                                    {uploadingCiLogo ? '업로드 중...' : '이미지 선택'}
                                  </label>
                                  <p className="text-[9px] text-gray-400">
                                    권장 크기: 가로 280px / 세로 80px (배경이 투명한 PNG 권장)
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-gray-400 block">Primary Logo 설명</label>
                              <div className="bg-white rounded-xl overflow-hidden text-gray-900">
                                <RichTextEditor
                                  value={(staticContent || '').split('\n')[11] || '다산제약 브랜드 아이덴티티를 대표하는 메인 로고입니다.<br/>다산제약의 기업 이미지를 일관되게 표현하는 가장 핵심적인 요소이므로, 적용 시 본 매뉴얼의 규정을 엄격하게 준수해야 합니다.'}
                                  onChange={(val) => {
                                    const lines = (staticContent || '').split('\n');
                                    while (lines.length <= 11) lines.push('');
                                    lines[11] = val.replace(/\n/g, '');
                                    setStaticContent(lines.join('\n'));
                                  }}
                                />
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-gray-400 block">Clear Space 설명</label>
                              <div className="bg-white rounded-xl overflow-hidden text-gray-900">
                                <RichTextEditor
                                  value={(staticContent || '').split('\n')[13] || '로고 최상의 시각적 효과, 가독성 및 식별을 보장하기 위해 단독 적용 시 최소 사용 여백을 유지해야 합니다. 표시된 심볼 주변 공간은 최소 여백을 나타내며 이 공간에는 다른 요소가 나타나지 않도록 적용하여야 합니다.<br/>(서브 로고형도 동일하게 적용합니다.)<br/><br/>최소 공간 규정의 기준 단위(X)는 심볼(육각형)의 절반 높이를 기준으로 설정한 가상선과 워드마크(DASAN) 상단 간의 거리에서 도출하였습니다. 이는 심볼과 워드마크 간의 구조적 비례 관계를 반영한 값으로, 로고의 일체감과 시각적 균형을 유지하기 위한 기준입니다.'}
                                  onChange={(val) => {
                                    const lines = (staticContent || '').split('\n');
                                    while (lines.length <= 13) lines.push('');
                                    lines[13] = val.replace(/\n/g, '');
                                    setStaticContent(lines.join('\n'));
                                  }}
                                />
                              </div>
                            </div>

                            {/* Green Color System */}
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                              <span className="text-[10px] font-bold text-brand-green uppercase">DASAN GREEN 색상 설정</span>
                              <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">색상명</label>
                                  <input
                                    type="text"
                                    value={(staticContent || '').split('\n')[2] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 2) lines.push('');
                                      lines[2] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="DASAN GREEN"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">HEX 코드 (예: #008953)</label>
                                  <input
                                    type="text"
                                    value={(staticContent || '').split('\n')[4] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 4) lines.push('');
                                      lines[4] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="#008953"
                                  />
                                </div>
                              </div>
                              <div className="space-y-1">
                                <label className="text-[11px] text-gray-400 block">RGB 및 HEX 전체 표기 (예: RGB: 0, 137, 83 | HEX: #008953)</label>
                                <input
                                  type="text"
                                  value={(staticContent || '').split('\n')[3] || ''}
                                  onChange={(e) => {
                                    const lines = (staticContent || '').split('\n');
                                    while (lines.length <= 3) lines.push('');
                                    lines[3] = e.target.value;
                                    setStaticContent(lines.join('\n'));
                                  }}
                                  className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                  placeholder="RGB: 0, 137, 83 | HEX: #008953"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[11px] text-gray-400 block">색상 설명</label>
                                <input
                                  type="text"
                                  value={(staticContent || '').split('\n')[5] || ''}
                                  onChange={(e) => {
                                    const lines = (staticContent || '').split('\n');
                                    while (lines.length <= 5) lines.push('');
                                    lines[5] = e.target.value;
                                    setStaticContent(lines.join('\n'));
                                  }}
                                  className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                  placeholder="생명력, 인류의 건강, 지속 가능한 경영 가치 상징"
                                />
                              </div>
                            </div>

                            {/* Light Green Color System */}
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                              <span className="text-[10px] font-bold text-brand-green uppercase">DASAN LIGHT GREEN 색상 설정</span>
                              <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">색상명</label>
                                  <input
                                    type="text"
                                    value={(staticContent || '').split('\n')[14] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 14) lines.push('');
                                      lines[14] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="DASAN LIGHT GREEN"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">HEX 코드 (예: #84BD00)</label>
                                  <input
                                    type="text"
                                    value={(staticContent || '').split('\n')[16] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 16) lines.push('');
                                      lines[16] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="#84BD00"
                                  />
                                </div>
                              </div>
                              <div className="space-y-1">
                                <label className="text-[11px] text-gray-400 block">RGB 및 HEX 전체 표기 (예: RGB: 132, 189, 0 | HEX: #84BD00)</label>
                                <input
                                  type="text"
                                  value={(staticContent || '').split('\n')[15] || ''}
                                  onChange={(e) => {
                                    const lines = (staticContent || '').split('\n');
                                    while (lines.length <= 15) lines.push('');
                                    lines[15] = e.target.value;
                                    setStaticContent(lines.join('\n'));
                                  }}
                                  className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                  placeholder="RGB: 141, 198, 63 | HEX: #8dc63f"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[11px] text-gray-400 block">색상 설명</label>
                                <input
                                  type="text"
                                  value={(staticContent || '').split('\n')[17] || ''}
                                  onChange={(e) => {
                                    const lines = (staticContent || '').split('\n');
                                    while (lines.length <= 17) lines.push('');
                                    lines[17] = e.target.value;
                                    setStaticContent(lines.join('\n'));
                                  }}
                                  className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                  placeholder="자연, 치유, 역동적인 에너지 상징"
                                />
                              </div>
                            </div>

                            {/* Charcoal Color System */}
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                              <span className="text-[10px] font-bold text-brand-green uppercase">DASAN CHARCOAL 색상 설정</span>
                              <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">색상명</label>
                                  <input
                                    type="text"
                                    value={(staticContent || '').split('\n')[6] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 6) lines.push('');
                                      lines[6] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="DASAN CHARCOAL"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">HEX 코드 (예: #2B2B2B)</label>
                                  <input
                                    type="text"
                                    value={(staticContent || '').split('\n')[8] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 8) lines.push('');
                                      lines[8] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="#2B2B2B"
                                  />
                                </div>
                              </div>
                              <div className="space-y-1">
                                <label className="text-[11px] text-gray-400 block">RGB 및 HEX 전체 표기 (예: RGB: 43, 43, 43 | HEX: #2B2B2B)</label>
                                <input
                                  type="text"
                                  value={(staticContent || '').split('\n')[7] || ''}
                                  onChange={(e) => {
                                    const lines = (staticContent || '').split('\n');
                                    while (lines.length <= 7) lines.push('');
                                    lines[7] = e.target.value;
                                    setStaticContent(lines.join('\n'));
                                  }}
                                  className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                  placeholder="RGB: 43, 43, 43 | HEX: #2B2B2B"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[11px] text-gray-400 block">색상 설명</label>
                                <input
                                  type="text"
                                  value={(staticContent || '').split('\n')[9] || ''}
                                  onChange={(e) => {
                                    const lines = (staticContent || '').split('\n');
                                    while (lines.length <= 9) lines.push('');
                                    lines[9] = e.target.value;
                                    setStaticContent(lines.join('\n'));
                                  }}
                                  className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                  placeholder="기술적인 전문성, 정직한 기업 경영과 신뢰성 상징"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 공장 및 연구소 정적 페이지 */}
                        {currentSubPath === 'about/facilities' && (
                          <div className="space-y-6">
                            {/* 글로벌 인프라 대표 히어로 배너 사진 업로드 */}
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-brand-green uppercase flex items-center gap-1.5">
                                  <ImageIcon size={14} />
                                  <span>글로벌 인프라 대표 비주얼 사진 (상단 21:9 와이드)</span>
                                </span>
                                <span className="text-[9px] text-gray-400">사용자 페이지 상단 와이드 화면에 노출됩니다</span>
                              </div>
                              <div className="flex flex-col sm:flex-row items-center gap-4">
                                <div className="w-full sm:w-44 aspect-[21/9] rounded-lg overflow-hidden bg-slate-900 border border-white/15 relative shrink-0">
                                  <img
                                    src={(staticContent || '').split('\n')[15] || '/global_infrastructure_highway.jpg'}
                                    alt="Facilities Banner Preview"
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="flex-1 space-y-2 w-full text-center sm:text-left">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <input
                                      type="file"
                                      accept="image/*"
                                      id="facilities-hero-upload"
                                      className="hidden"
                                      disabled={uploadingHeroBanner}
                                      onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;
                                        setUploadingHeroBanner(true);
                                        try {
                                          const formData = new FormData();
                                          formData.append('file', file);
                                          const res = await fetch('/api/upload', { method: 'POST', body: formData });
                                          if (res.ok) {
                                            const data = await res.json();
                                            const lines = (staticContent || '').split('\n');
                                            while (lines.length <= 15) lines.push('');
                                            lines[15] = data.url;
                                            setStaticContent(lines.join('\n'));
                                          } else {
                                            alert('사진 업로드 실패');
                                          }
                                        } catch (err) {
                                          console.error(err);
                                          alert('업로드 중 오류 발생');
                                        } finally {
                                          setUploadingHeroBanner(false);
                                        }
                                      }}
                                    />
                                    <label
                                      htmlFor="facilities-hero-upload"
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green hover:bg-brand-green-dark text-white rounded-lg text-xs font-bold cursor-pointer transition-colors"
                                    >
                                      <UploadCloud size={13} />
                                      <span>{uploadingHeroBanner ? '업로드 중...' : '대표 사진 업로드 / 변경'}</span>
                                    </label>
                                    {((staticContent || '').split('\n')[15]) && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const lines = (staticContent || '').split('\n');
                                          lines[15] = '';
                                          setStaticContent(lines.join('\n'));
                                        }}
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white/10 hover:bg-white/15 text-gray-300 rounded-lg text-[11px] font-medium transition-colors"
                                      >
                                        <RotateCcw size={12} />
                                        <span>기본 사진으로 복원</span>
                                      </button>
                                    )}
                                  </div>
                                  <p className="text-[9px] text-gray-400">
                                    권장 규격: 21:9 와이드 비율 (1920x820px 이상 고해상도)
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-gray-400 block">메인 소개글 설명</label>
                              <textarea
                                value={(staticContent || '').split('\n')[0] || ''}
                                onChange={(e) => {
                                  const lines = (staticContent || '').split('\n');
                                  while (lines.length <= 0) lines.push('');
                                  lines[0] = e.target.value;
                                  setStaticContent(lines.join('\n'));
                                }}
                                className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3.5 text-xs md:text-sm text-white placeholder-gray-500 min-h-[80px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                placeholder="소개 문구를 입력하세요."
                              />
                            </div>

                            {/* 수원 중앙연구소 */}
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                              <span className="text-[10px] font-bold text-brand-blue uppercase">수원 중앙연구소 설정</span>
                              <div className="space-y-3">
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">연구소 명칭</label>
                                  <input
                                    type="text"
                                    value={(staticContent || '').split('\n')[1] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 1) lines.push('');
                                      lines[1] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="수원 중앙연구소"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">소재지</label>
                                  <input
                                    type="text"
                                    value={(staticContent || '').split('\n')[2] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 2) lines.push('');
                                      lines[2] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="경기 수원시 영통구..."
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">주요 연구 분야</label>
                                  <textarea
                                    value={(staticContent || '').split('\n')[3] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 3) lines.push('');
                                      lines[3] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all min-h-[60px]"
                                    placeholder="연구 분야에 대해 입력하세요."
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">연구 인프라</label>
                                  <textarea
                                    value={(staticContent || '').split('\n')[4] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 4) lines.push('');
                                      lines[4] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all min-h-[60px]"
                                    placeholder="연구 인프라 설비를 입력하세요."
                                  />
                                </div>
                              </div>
                            </div>

                            {/* 아산 제1공장 */}
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                              <span className="text-[10px] font-bold text-brand-green uppercase">아산 제1공장 설정</span>
                              <div className="space-y-3">
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">공장 명칭</label>
                                  <input
                                    type="text"
                                    value={(staticContent || '').split('\n')[5] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 5) lines.push('');
                                      lines[5] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="아산 제1공장"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">소재지</label>
                                  <input
                                    type="text"
                                    value={(staticContent || '').split('\n')[6] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 6) lines.push('');
                                      lines[6] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="충청남도 아산시 도고면..."
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">주요 생산 품목</label>
                                  <input
                                    type="text"
                                    value={(staticContent || '').split('\n')[7] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 7) lines.push('');
                                      lines[7] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="완제의약품..."
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">핵심 생산 설비</label>
                                  <textarea
                                    value={(staticContent || '').split('\n')[8] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 8) lines.push('');
                                      lines[8] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all min-h-[60px]"
                                    placeholder="핵심 생산 설비 목록을 입력하세요."
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">연간 생산 능력</label>
                                  <input
                                    type="text"
                                    value={(staticContent || '').split('\n')[9] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 9) lines.push('');
                                      lines[9] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="연간 최대 9억 정 규모 고형제 생산 라인"
                                  />
                                </div>
                              </div>
                            </div>

                            {/* 아산 제2공장 */}
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                              <span className="text-[10px] font-bold text-brand-cyan uppercase">아산 제2공장 설정</span>
                              <div className="space-y-3">
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">공장 명칭</label>
                                  <input
                                    type="text"
                                    value={(staticContent || '').split('\n')[10] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 10) lines.push('');
                                      lines[10] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="아산 제2공장"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">소재지</label>
                                  <input
                                    type="text"
                                    value={(staticContent || '').split('\n')[11] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 11) lines.push('');
                                      lines[11] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="충청남도 아산시 도고면..."
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">주요 생산 기능</label>
                                  <input
                                    type="text"
                                    value={(staticContent || '').split('\n')[12] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 12) lines.push('');
                                      lines[12] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="의약품 포장 공정 자동화..."
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">핵심 생산 설비</label>
                                  <textarea
                                    value={(staticContent || '').split('\n')[13] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 13) lines.push('');
                                      lines[13] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all min-h-[60px]"
                                    placeholder="핵심 생산 설비 목록을 입력하세요."
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] text-gray-400 block">친환경 스마트 설비</label>
                                  <textarea
                                    value={(staticContent || '').split('\n')[14] || ''}
                                    onChange={(e) => {
                                      const lines = (staticContent || '').split('\n');
                                      while (lines.length <= 14) lines.push('');
                                      lines[14] = e.target.value;
                                      setStaticContent(lines.join('\n'));
                                    }}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all min-h-[60px]"
                                    placeholder="친환경 스마트 설비 목록을 입력하세요."
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 찾아오시는 길 정적 페이지 */}
                        {currentSubPath === 'about/location' && (
                          <div className="space-y-6">
                            {/* 찾아오시는 길 대표 히어로 배너 사진 업로드 */}
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-brand-green uppercase flex items-center gap-1.5">
                                  <ImageIcon size={14} />
                                  <span>찾아오시는 길 대표 비주얼 사진 (상단 21:9 와이드)</span>
                                </span>
                                <span className="text-[9px] text-gray-400">사용자 페이지 상단 와이드 화면에 노출됩니다</span>
                              </div>
                              <div className="flex flex-col sm:flex-row items-center gap-4">
                                <div className="w-full sm:w-44 aspect-[21/9] rounded-lg overflow-hidden bg-slate-900 border border-white/15 relative shrink-0">
                                  <img
                                    src={(() => {
                                      const lines = (staticContent || '').split('\n');
                                      const l48 = lines[48]?.trim();
                                      if (l48 && (l48.startsWith('/') || l48.startsWith('http'))) return l48;
                                      const l40 = lines[40]?.trim();
                                      if (l40 && (l40.startsWith('/') || l40.startsWith('http'))) return l40;
                                      const l32 = lines[32]?.trim();
                                      if (l32 && (l32.startsWith('/uploads/') || l32.startsWith('http'))) return l32;
                                      return '/location_hero.jpg';
                                    })()}
                                    alt="Location Banner Preview"
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="flex-1 space-y-2 w-full text-center sm:text-left">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <input
                                      type="file"
                                      accept="image/*"
                                      id="location-hero-upload"
                                      className="hidden"
                                      disabled={uploadingHeroBanner}
                                      onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;
                                        setUploadingHeroBanner(true);
                                        try {
                                          const formData = new FormData();
                                          formData.append('file', file);
                                          const res = await fetch('/api/upload', { method: 'POST', body: formData });
                                          if (res.ok) {
                                            const data = await res.json();
                                            const lines = (staticContent || '').split('\n');
                                            while (lines.length <= 48) lines.push('');
                                            if (lines[40] && (lines[40].startsWith('/') || lines[40].startsWith('http'))) {
                                              lines[40] = '중국 안후이성 공장';
                                            }
                                            lines[48] = data.url;
                                            setStaticContent(lines.join('\n'));
                                          } else {
                                            alert('사진 업로드 실패');
                                          }
                                        } catch (err) {
                                          console.error(err);
                                          alert('업로드 중 오류 발생');
                                        } finally {
                                          setUploadingHeroBanner(false);
                                        }
                                      }}
                                    />
                                    <label
                                      htmlFor="location-hero-upload"
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green hover:bg-brand-green-dark text-white rounded-lg text-xs font-bold cursor-pointer transition-colors"
                                    >
                                      <UploadCloud size={13} />
                                      <span>{uploadingHeroBanner ? '업로드 중...' : '대표 사진 업로드 / 변경'}</span>
                                    </label>
                                    {(() => {
                                      const lines = (staticContent || '').split('\n');
                                      const l48 = lines[48]?.trim();
                                      const l40 = lines[40]?.trim();
                                      const l32 = lines[32]?.trim();
                                      const hasCustom = (l48 && (l48.startsWith('/') || l48.startsWith('http')) && l48 !== '/location_hero.jpg') ||
                                                        (l40 && (l40.startsWith('/') || l40.startsWith('http')) && l40 !== '/location_hero.jpg') ||
                                                        (l32 && (l32.startsWith('/uploads/') || l32.startsWith('http')));
                                      if (!hasCustom) return null;
                                      return (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const lines = (staticContent || '').split('\n');
                                            while (lines.length <= 48) lines.push('');
                                            lines[48] = '/location_hero.jpg';
                                            if (lines[40] && (lines[40].startsWith('/') || lines[40].startsWith('http'))) {
                                              lines[40] = '중국 안후이성 공장';
                                            }
                                            if (lines[32] && (lines[32].startsWith('/uploads/') || lines[32].startsWith('http'))) {
                                              lines[32] = '중국 선양연구소';
                                            }
                                            setStaticContent(lines.join('\n'));
                                          }}
                                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white/10 hover:bg-white/15 text-gray-300 rounded-lg text-[11px] font-medium transition-colors cursor-pointer"
                                        >
                                          <RotateCcw size={12} />
                                          <span>기본 사진으로 복원</span>
                                        </button>
                                      );
                                    })()}
                                  </div>
                                  <p className="text-[9px] text-gray-400">
                                    권장 규격: 21:9 와이드 비율 (1920x820px 이상 고해상도)
                                  </p>
                                </div>
                              </div>
                            </div>
                            <span className="text-xs font-bold text-gray-400 block mb-2">
                              총 6개의 지점 정보를 관리합니다. 각 지점별로 상세한 정보를 정확히 입력해 주세요.
                            </span>

                            {[0, 1, 2, 3, 4, 5].map((locIdx) => {
                              const offset = locIdx * 8;
                              const titleColor = locIdx === 0 ? 'text-brand-teal' : locIdx === 1 ? 'text-brand-blue' : locIdx === 2 ? 'text-brand-green' : locIdx === 3 ? 'text-brand-cyan' : locIdx === 4 ? 'text-amber-400' : 'text-purple-400';
                              const labelPrefix = locIdx === 0 ? '서울 사무실' : locIdx === 1 ? '수원 중앙연구소' : locIdx === 2 ? '아산 제1공장' : locIdx === 3 ? '아산 제2공장' : locIdx === 4 ? '중국 선양연구소' : '중국 안후이성 공장';

                              return (
                                <div key={locIdx} className="bg-white/5 p-5 rounded-xl border border-white/10 space-y-4">
                                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                                    <span className={`text-xs font-bold uppercase ${titleColor}`}>{labelPrefix} 설정</span>
                                    <span className="text-[10px] text-gray-400">지점 #{locIdx + 1}</span>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                      <label className="text-[11px] text-gray-400 block font-semibold">지점 명칭 (예: 서울 사무실)</label>
                                      <input
                                        type="text"
                                        value={(staticContent || '').split('\n')[offset] || ''}
                                        onChange={(e) => {
                                          const lines = (staticContent || '').split('\n');
                                          while (lines.length <= offset) lines.push('');
                                          lines[offset] = e.target.value;
                                          setStaticContent(lines.join('\n'));
                                        }}
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                        placeholder="지점 명칭 입력"
                                      />
                                    </div>

                                    <div className="space-y-1">
                                      <label className="text-[11px] text-gray-400 block font-semibold">부서/역할 설명 (예: 경영총괄, 해외 영업본부...)</label>
                                      <input
                                        type="text"
                                        value={(staticContent || '').split('\n')[offset + 1] || ''}
                                        onChange={(e) => {
                                          const lines = (staticContent || '').split('\n');
                                          while (lines.length <= offset + 1) lines.push('');
                                          lines[offset + 1] = e.target.value;
                                          setStaticContent(lines.join('\n'));
                                        }}
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                        placeholder="역할 설명 입력"
                                      />
                                    </div>

                                    <div className="space-y-1">
                                      <label className="text-[11px] text-gray-400 block font-semibold">위도, 경도 좌표 (예: 37.5186,126.8906)</label>
                                      <input
                                        type="text"
                                        value={(staticContent || '').split('\n')[offset + 2] || ''}
                                        onChange={(e) => {
                                          const lines = (staticContent || '').split('\n');
                                          while (lines.length <= offset + 2) lines.push('');
                                          lines[offset + 2] = e.target.value;
                                          setStaticContent(lines.join('\n'));
                                        }}
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                        placeholder="37.5186,126.8906"
                                      />
                                    </div>

                                    <div className="space-y-1">
                                      <label className="text-[11px] text-gray-400 block font-semibold">지도 마커 표시명 (예: 다산제약 서울 사무실)</label>
                                      <input
                                        type="text"
                                        value={(staticContent || '').split('\n')[offset + 3] || ''}
                                        onChange={(e) => {
                                          const lines = (staticContent || '').split('\n');
                                          while (lines.length <= offset + 3) lines.push('');
                                          lines[offset + 3] = e.target.value;
                                          setStaticContent(lines.join('\n'));
                                        }}
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                        placeholder="지도 마커명 입력"
                                      />
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                      <label className="text-[11px] text-gray-400 block font-semibold">도로명 주소</label>
                                      <input
                                        type="text"
                                        value={(staticContent || '').split('\n')[offset + 4] || ''}
                                        onChange={(e) => {
                                          const lines = (staticContent || '').split('\n');
                                          while (lines.length <= offset + 4) lines.push('');
                                          lines[offset + 4] = e.target.value;
                                          setStaticContent(lines.join('\n'));
                                        }}
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                        placeholder="도로명 주소 입력"
                                      />
                                    </div>

                                    <div className="space-y-1">
                                      <label className="text-[11px] text-gray-400 block font-semibold">대표 전화번호</label>
                                      <input
                                        type="text"
                                        value={(staticContent || '').split('\n')[offset + 5] || ''}
                                        onChange={(e) => {
                                          const lines = (staticContent || '').split('\n');
                                          while (lines.length <= offset + 5) lines.push('');
                                          lines[offset + 5] = e.target.value;
                                          setStaticContent(lines.join('\n'));
                                        }}
                                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                        placeholder="전화번호 입력"
                                      />
                                    </div>
                                  </div>

                                  <div className="space-y-1">
                                    <label className="text-[11px] text-gray-400 block font-semibold">지하철 오시는 길 정보 (파이프 `|` 기호로 구분하여 여러 개 작성 가능)</label>
                                    <textarea
                                      value={(staticContent || '').split('\n')[offset + 6] || ''}
                                      onChange={(e) => {
                                        const lines = (staticContent || '').split('\n');
                                        while (lines.length <= offset + 6) lines.push('');
                                        lines[offset + 6] = e.target.value;
                                        setStaticContent(lines.join('\n'));
                                      }}
                                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all min-h-[60px]"
                                      placeholder="예: 2호선 문래역 3번 출구 도보 8분|2/5호선 영등포구청역 6번 출구 도보 10분"
                                    />
                                  </div>

                                  <div className="space-y-1">
                                    <label className="text-[11px] text-gray-400 block font-semibold">버스 오시는 길 정보 (파이프 `|` 기호로 구분하여 여러 개 작성 가능)</label>
                                    <textarea
                                      value={(staticContent || '').split('\n')[offset + 7] || ''}
                                      onChange={(e) => {
                                        const lines = (staticContent || '').split('\n');
                                        while (lines.length <= offset + 7) lines.push('');
                                        lines[offset + 7] = e.target.value;
                                        setStaticContent(lines.join('\n'));
                                      }}
                                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all min-h-[60px]"
                                      placeholder="예: 우리벤처타운 정류장 하차|지선 6625, 6640A번 / 마을 영등포05번"
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* 공시정보 정적 페이지 */}
                        {currentSubPath === 'about/ir/announcement' && (() => {
                          const parts = (staticContent || '').split('|');
                          const titleVal = parts[0] || '';
                          const descVal = parts[1] || '';
                          const dartUrlVal = parts[2] || '';

                          const updateAnnouncement = (idx: number, val: string) => {
                            const newParts = (staticContent || '').split('|');
                            while (newParts.length < 3) newParts.push('');
                            newParts[idx] = val;
                            setStaticContent(newParts.join('|'));
                          };

                          return (
                            <div className="space-y-5">
                              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                                <span className="text-[11px] font-bold text-brand-green uppercase flex items-center gap-1.5">
                                  <LineChart size={14} />
                                  <span>DART 전자공시 시스템 연동 설정</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (confirm('기본 DART 공시정보 설정값으로 복원하시겠습니까?')) {
                                      setStaticContent(DEFAULT_ANNOUNCEMENT_CONTENT);
                                    }
                                  }}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/10 hover:bg-white/15 text-gray-300 rounded-lg text-[11px] font-medium transition-colors cursor-pointer"
                                >
                                  <RotateCcw size={12} />
                                  <span>기본값 복원</span>
                                </button>
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-[11px] font-bold text-gray-300 block">
                                  공시정보 페이지 타이틀
                                </label>
                                <input
                                  type="text"
                                  value={titleVal}
                                  onChange={(e) => updateAnnouncement(0, e.target.value)}
                                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs md:text-sm text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                  placeholder="주주 중심 경영과 공정한 기업 가치 평가"
                                />
                              </div>

                              <div className="space-y-1.5">
                                <label className="text-[11px] font-bold text-gray-300 block">
                                  설명 문구 (Description)
                                </label>
                                <textarea
                                  value={descVal}
                                  onChange={(e) => updateAnnouncement(1, e.target.value)}
                                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-xs md:text-sm text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all min-h-[90px] leading-relaxed resize-y"
                                  placeholder="다산제약의 경영 실적 및 투자 공시 자료는 관련 법령에 의거하여..."
                                />
                                <span className="text-[10px] text-gray-500 block">
                                  문장 끝 마침표(.) 뒤에서 사용자 페이지에 맞게 자연스럽게 줄바꿈됩니다.
                                </span>
                              </div>

                              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-2.5">
                                <label className="text-[11px] font-bold text-brand-cyan block">
                                  금융감독원 DART 공시 Iframe 주소 (URL)
                                </label>
                                <input
                                  type="text"
                                  value={dartUrlVal}
                                  onChange={(e) => updateAnnouncement(2, e.target.value)}
                                  className="w-full bg-black/40 border border-white/10 rounded-lg p-2.5 text-xs text-brand-green font-mono outline-none focus:border-brand-green transition-all"
                                  placeholder="https://dart.fss.or.kr/html/search/SearchCompanyIR3_M.html?textCrpNM=%EB%8B%A4%EC%82%B0%EC%A0%9C%EC%95%BD"
                                />
                                <div className="flex items-center justify-between pt-1">
                                  <span className="text-[10px] text-gray-400">
                                    DART 기업 IR 전용 검색 URL 또는 외부 공시 링크를 입력하세요.
                                  </span>
                                  {dartUrlVal && (
                                    <a
                                      href={dartUrlVal}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 underline font-medium"
                                    >
                                      <Globe size={12} />
                                      <span>새 창에서 링크 확인</span>
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })()}

                        {/* 재무정보 정적 페이지 */}
                        {currentSubPath === 'about/ir/financial' && (() => {
                          const lines = (staticContent || '').split('\n');
                          while (lines.length < 46) lines.push('');
                          
                          const titleVal = lines[0] || '';
                          const descVal = lines[1] || '';
                          const headers = (lines[2] || '').split('|').map(s => s.trim());
                          while (headers.length < 3) headers.push('');

                          const updateFinancialLine = (lineIdx: number, colIdx: number, val: string) => {
                            const newLines = (staticContent || '').split('\n');
                            while (newLines.length < 46) newLines.push('');
                            const parts = (newLines[lineIdx] || '').split('|').map(s => s.trim());
                            while (parts.length < 4) parts.push('');
                            parts[colIdx] = val;
                            newLines[lineIdx] = parts.join(' | ');
                            setStaticContent(newLines.join('\n'));
                          };

                          const updateFinancialHeader = (colIdx: number, val: string) => {
                            const newLines = (staticContent || '').split('\n');
                            while (newLines.length < 46) newLines.push('');
                            const currentHeaders = (newLines[2] || '').split('|').map(s => s.trim());
                            while (currentHeaders.length < 3) currentHeaders.push('');
                            currentHeaders[colIdx] = val;
                            newLines[2] = currentHeaders.join(' | ');
                            setStaticContent(newLines.join('\n'));
                          };

                          const updateFinancialTitle = (val: string) => {
                            const newLines = (staticContent || '').split('\n');
                            while (newLines.length < 46) newLines.push('');
                            newLines[0] = val;
                            setStaticContent(newLines.join('\n'));
                          };

                          const updateFinancialDesc = (val: string) => {
                            const newLines = (staticContent || '').split('\n');
                            while (newLines.length < 46) newLines.push('');
                            newLines[1] = val;
                            setStaticContent(newLines.join('\n'));
                          };

                          const financialEditorTabs: { key: typeof financialEditorTab; label: string; count?: number }[] = [
                            { key: 'summary', label: '핵심 실적 (3개년)' },
                            { key: 'cons_bs', label: '연결 재무상태표', count: 13 },
                            { key: 'sep_bs', label: '별도 재무상태표', count: 11 },
                            { key: 'cons_is', label: '연결 손익계산서', count: 8 },
                            { key: 'sep_is', label: '별도 손익계산서', count: 8 }
                          ];

                          const renderRowInputs = (lineIdx: number, defaultLabel: string, isHighlighted: boolean = false) => {
                            const parts = (lines[lineIdx] || '').split('|').map(s => s.trim());
                            const label = parts[0] || defaultLabel;
                            const v1 = parts[1] || '';
                            const v2 = parts[2] || '';
                            const v3 = parts[3] || '';

                            return (
                              <tr key={lineIdx} className={isHighlighted ? 'bg-brand-green/10 border-t border-b border-brand-green/30' : 'hover:bg-white/[0.02]'}>
                                <td className="p-1.5 w-1/4">
                                  <input
                                    type="text"
                                    value={label}
                                    onChange={(e) => updateFinancialLine(lineIdx, 0, e.target.value)}
                                    className={`w-full bg-white/5 border ${isHighlighted ? 'border-brand-green/40 text-brand-green font-bold' : 'border-white/10 text-white font-medium'} rounded p-1.5 text-xs outline-none focus:border-brand-green`}
                                    placeholder={defaultLabel}
                                  />
                                </td>
                                <td className="p-1.5 w-1/4">
                                  <input
                                    type="text"
                                    value={v1}
                                    onChange={(e) => updateFinancialLine(lineIdx, 1, e.target.value)}
                                    className={`w-full bg-white/5 border border-white/10 rounded p-1.5 text-xs ${isHighlighted ? 'text-brand-green font-bold' : 'text-gray-200'} text-center outline-none focus:border-brand-green`}
                                    placeholder="금액"
                                  />
                                </td>
                                <td className="p-1.5 w-1/4">
                                  <input
                                    type="text"
                                    value={v2}
                                    onChange={(e) => updateFinancialLine(lineIdx, 2, e.target.value)}
                                    className={`w-full bg-white/5 border border-white/10 rounded p-1.5 text-xs ${isHighlighted ? 'text-brand-green font-bold' : 'text-gray-200'} text-center outline-none focus:border-brand-green`}
                                    placeholder="금액"
                                  />
                                </td>
                                <td className="p-1.5 w-1/4">
                                  <input
                                    type="text"
                                    value={v3}
                                    onChange={(e) => updateFinancialLine(lineIdx, 3, e.target.value)}
                                    className={`w-full bg-white/5 border border-white/10 rounded p-1.5 text-xs ${isHighlighted ? 'text-brand-green font-bold' : 'text-gray-200'} text-center outline-none focus:border-brand-green`}
                                    placeholder="금액"
                                  />
                                </td>
                              </tr>
                            );
                          };

                          const excelFinancialHeaders = (lines[2] ? lines[2].split('|').map(s => s.trim()) : ['2023년 (개별)', '2024년 (개별)', '2025년 (연결)']);
                          const excelSalesRow = (lines[3] ? lines[3].split('|').map(s => s.trim()) : ['매출액', '79,275', '92,734', '110,191']);
                          const excelProfitRow = (lines[4] ? lines[4].split('|').map(s => s.trim()) : ['영업이익', '2,389', '6,068', '338']);
                          const excelConsolidatedBSDefs: { idx: number; fallback: string[] }[] = [
                            { idx: 6, fallback: ['유동자산', '42,060', '49,466', '67,118'] },
                            { idx: 7, fallback: ['비유동자산', '31,197', '38,595', '43,297'] },
                            { idx: 8, fallback: ['자산총계', '73,257', '88,061', '110,415'] },
                            { idx: 9, fallback: ['유동부채', '39,071', '42,281', '61,929'] },
                            { idx: 10, fallback: ['비유동부채', '11,223', '14,582', '12,099'] },
                            { idx: 11, fallback: ['부채총계', '50,294', '56,863', '74,028'] },
                            { idx: 12, fallback: ['자본금', '1,120', '1,120', '1,120'] },
                            { idx: 13, fallback: ['자본잉여금', '3,583', '3,583', '3,583'] },
                            { idx: 14, fallback: ['기타자본', '-7,766', '-7,766', '-7,966'] },
                            { idx: 45, fallback: ['기타포괄손익누계액', '4', '-5', '190'] },
                            { idx: 15, fallback: ['이익잉여금', '26,153', '34,249', '39,645'] },
                            { idx: 16, fallback: ['비지배지분', '-131', '17', '-185'] },
                            { idx: 17, fallback: ['자본총계', '22,963', '31,198', '36,387'] },
                          ];
                          const excelConsolidatedBS = excelConsolidatedBSDefs.map(({ idx, fallback }) =>
                            (lines[idx] && lines[idx].trim() ? lines[idx].split('|').map(s => s.trim()) : fallback)
                          );
                          const excelSeparateBS = [
                            ['유동자산', '41,899', '49,031', '65,211'],
                            ['비유동자산', '31,032', '38,621', '45,426'],
                            ['자산총계', '72,931', '87,652', '110,637'],
                            ['유동부채', '38,309', '41,738', '61,197'],
                            ['비유동부채', '11,223', '14,582', '11,887'],
                            ['부채총계', '49,532', '56,320', '73,084'],
                            ['자본금', '1,120', '1,120', '1,120'],
                            ['자본잉여금', '3,583', '3,583', '3,583'],
                            ['기타자본', '-7,766', '-7,766', '-7,766'],
                            ['이익잉여금', '26,462', '34,395', '40,616'],
                            ['자본총계', '23,399', '31,332', '37,553'],
                          ].map((fallback, idx) => (lines[18 + idx] ? lines[18 + idx].split('|').map(s => s.trim()) : fallback));
                          const excelConsolidatedIS = [
                            ['매출액', '80,027', '93,817', '110,191'],
                            ['매출원가', '48,409', '48,242', '58,375'],
                            ['매출총이익', '31,618', '45,575', '51,816'],
                            ['판매관리비', '29,751', '39,414', '51,478'],
                            ['연구개발비', '1,561', '1,682', '2,304'],
                            ['영업이익', '1,867', '6,161', '338'],
                            ['영업외손익', '-1,821', '2,086', '2,900'],
                            ['세전이익', '46', '8,247', '3,238'],
                          ].map((fallback, idx) => (lines[29 + idx] ? lines[29 + idx].split('|').map(s => s.trim()) : fallback));
                          const excelSeparateIS = [
                            ['매출액', '79,275', '92,734', '106,877'],
                            ['매출원가', '47,876', '47,915', '56,109'],
                            ['매출총이익', '31,399', '44,819', '50,768'],
                            ['판매관리비', '29,010', '38,751', '49,369'],
                            ['연구개발비', '2,246', '3,160', '2,766'],
                            ['영업이익', '2,389', '6,068', '1,399'],
                            ['영업외손익', '-1,842', '2,082', '3,148'],
                            ['세전이익', '547', '8,150', '4,547'],
                          ].map((fallback, idx) => (lines[37 + idx] ? lines[37 + idx].split('|').map(s => s.trim()) : fallback));

                          return (
                            <div className="space-y-5">
                              {/* Header & Reset Button */}
                              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                                <span className="text-[11px] font-bold text-brand-cyan uppercase flex items-center gap-1.5">
                                  <LineChart size={14} />
                                  <span>재무제표 데이터 편집 (단위: 백만 원)</span>
                                </span>
                                <div className="flex items-center gap-2">
                                  <ExcelDownloadButton
                                    financialHeaders={excelFinancialHeaders}
                                    salesRow={excelSalesRow}
                                    profitRow={excelProfitRow}
                                    consolidatedBS={excelConsolidatedBS}
                                    separateBS={excelSeparateBS}
                                    consolidatedIS={excelConsolidatedIS}
                                    separateIS={excelSeparateIS}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-brand-green hover:bg-brand-green-dark text-white rounded-lg text-[11px] font-bold transition-colors cursor-pointer shadow-xs"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (confirm('기본 재무제표 전체 데이터로 복원하시겠습니까?')) {
                                        setStaticContent(DEFAULT_FINANCIAL_CONTENT);
                                      }
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/10 hover:bg-white/15 text-gray-300 rounded-lg text-[11px] font-medium transition-colors cursor-pointer"
                                  >
                                    <RotateCcw size={12} />
                                    <span>기본값 복원</span>
                                  </button>
                                </div>
                              </div>

                              {/* Sub-tab Navigation */}
                              <div className="flex flex-wrap gap-1.5 p-1 bg-black/30 rounded-xl border border-white/10">
                                {financialEditorTabs.map((t) => {
                                  const isActive = financialEditorTab === t.key;
                                  return (
                                    <button
                                      key={t.key}
                                      type="button"
                                      onClick={() => setFinancialEditorTab(t.key)}
                                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                        isActive
                                          ? 'bg-brand-green text-white shadow-sm'
                                          : 'text-gray-400 hover:text-white hover:bg-white/5'
                                      }`}
                                    >
                                      <span>{t.label}</span>
                                      {t.count && (
                                        <span className={`ml-1 text-[10px] px-1.5 py-0.2 rounded-full ${isActive ? 'bg-black/20 text-white' : 'bg-white/10 text-gray-400'}`}>
                                          {t.count}
                                        </span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>

                              {/* Tab Content 1: Summary */}
                              {financialEditorTab === 'summary' && (
                                <div className="space-y-4">
                                  <div className="space-y-1.5">
                                    <label className="text-[11px] font-bold text-gray-300 block">재무정보 타이틀</label>
                                    <input
                                      type="text"
                                      value={titleVal}
                                      onChange={(e) => updateFinancialTitle(e.target.value)}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs md:text-sm text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                      placeholder="주주 중심 경영과 공정한 기업 가치 평가"
                                    />
                                  </div>

                                  <div className="space-y-1.5">
                                    <label className="text-[11px] font-bold text-gray-300 block">설명 문구 (Description)</label>
                                    <textarea
                                      value={descVal}
                                      onChange={(e) => updateFinancialDesc(e.target.value)}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3.5 text-xs md:text-sm text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all min-h-[80px] leading-relaxed resize-y"
                                      placeholder="다산제약의 경영 실적 및 투자 공시 자료는 관련 법령에 의거하여..."
                                    />
                                    <span className="text-[10px] text-gray-500 block">
                                      문장 끝 마침표(.) 뒤에서 사용자 페이지에 맞게 자연스럽게 줄바꿈됩니다.
                                    </span>
                                  </div>

                                  <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                    <span className="text-[11px] font-bold text-brand-green uppercase block">3개년 연도 표기 설정</span>
                                    <div className="grid grid-cols-3 gap-2">
                                      {[0, 1, 2].map((colIdx) => (
                                        <div key={colIdx} className="space-y-1">
                                          <label className="text-[10px] text-gray-400 block">{colIdx + 1}차년도 라벨</label>
                                          <input
                                            type="text"
                                            value={headers[colIdx] || ''}
                                            onChange={(e) => updateFinancialHeader(colIdx, e.target.value)}
                                            className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-xs text-white text-center font-bold outline-none focus:border-brand-green"
                                            placeholder={`202${3 + colIdx}년`}
                                          />
                                        </div>
                                      ))}
                                    </div>
                                  </div>

                                  <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                    <span className="text-[11px] font-bold text-brand-cyan uppercase block">핵심 경영 실적 요약 테이블</span>
                                    <div className="overflow-x-auto">
                                      <table className="w-full text-xs text-left min-w-[450px]">
                                        <thead>
                                          <tr className="border-b border-white/10 text-gray-400">
                                            <th className="p-2 w-1/4">재무 항목</th>
                                            <th className="p-2 w-1/4 text-center">{headers[0] || '1차년도'}</th>
                                            <th className="p-2 w-1/4 text-center">{headers[1] || '2차년도'}</th>
                                            <th className="p-2 w-1/4 text-center">{headers[2] || '3차년도'}</th>
                                          </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                          {renderRowInputs(3, '매출액', true)}
                                          {renderRowInputs(4, '영업이익', true)}
                                        </tbody>
                                      </table>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* Tab Content 2: Consolidated BS (13 rows: lines 6..14, 45, 15..17) */}
                              {financialEditorTab === 'cons_bs' && (
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-white">연결 재무상태표 (13개 항목)</span>
                                    <span className="text-[10px] text-gray-400">단위: 백만 원</span>
                                  </div>
                                  <div className="overflow-x-auto bg-white/5 p-3 rounded-xl border border-white/10">
                                    <table className="w-full text-xs text-left min-w-[480px]">
                                      <thead>
                                        <tr className="border-b border-white/10 text-gray-400">
                                          <th className="p-2 w-1/4">구분</th>
                                          <th className="p-2 w-1/4 text-center">{headers[0] || '1차년도'}</th>
                                          <th className="p-2 w-1/4 text-center">{headers[1] || '2차년도'}</th>
                                          <th className="p-2 w-1/4 text-center">{headers[2] || '3차년도'}</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-white/5">
                                        {[
                                          { idx: 6, label: '유동자산', highlight: false },
                                          { idx: 7, label: '비유동자산', highlight: false },
                                          { idx: 8, label: '자산총계', highlight: true },
                                          { idx: 9, label: '유동부채', highlight: false },
                                          { idx: 10, label: '비유동부채', highlight: false },
                                          { idx: 11, label: '부채총계', highlight: true },
                                          { idx: 12, label: '자본금', highlight: false },
                                          { idx: 13, label: '자본잉여금', highlight: false },
                                          { idx: 14, label: '기타자본', highlight: false },
                                          { idx: 45, label: '기타포괄손익누계액', highlight: false },
                                          { idx: 15, label: '이익잉여금', highlight: false },
                                          { idx: 16, label: '비지배지분', highlight: false },
                                          { idx: 17, label: '자본총계', highlight: true },
                                        ].map(item => renderRowInputs(item.idx, item.label, item.highlight))}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              )}

                              {/* Tab Content 3: Separate BS (11 rows: lines 18 to 28) */}
                              {financialEditorTab === 'sep_bs' && (
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-white">별도 재무상태표 (11개 항목)</span>
                                    <span className="text-[10px] text-gray-400">단위: 백만 원</span>
                                  </div>
                                  <div className="overflow-x-auto bg-white/5 p-3 rounded-xl border border-white/10">
                                    <table className="w-full text-xs text-left min-w-[480px]">
                                      <thead>
                                        <tr className="border-b border-white/10 text-gray-400">
                                          <th className="p-2 w-1/4">구분</th>
                                          <th className="p-2 w-1/4 text-center">{headers[0] || '1차년도'}</th>
                                          <th className="p-2 w-1/4 text-center">{headers[1] || '2차년도'}</th>
                                          <th className="p-2 w-1/4 text-center">{headers[2] || '3차년도'}</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-white/5">
                                        {[
                                          { idx: 18, label: '유동자산', highlight: false },
                                          { idx: 19, label: '비유동자산', highlight: false },
                                          { idx: 20, label: '자산총계', highlight: true },
                                          { idx: 21, label: '유동부채', highlight: false },
                                          { idx: 22, label: '비유동부채', highlight: false },
                                          { idx: 23, label: '부채총계', highlight: true },
                                          { idx: 24, label: '자본금', highlight: false },
                                          { idx: 25, label: '자본잉여금', highlight: false },
                                          { idx: 26, label: '기타자본', highlight: false },
                                          { idx: 27, label: '이익잉여금', highlight: false },
                                          { idx: 28, label: '자본총계', highlight: true },
                                        ].map(item => renderRowInputs(item.idx, item.label, item.highlight))}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              )}

                              {/* Tab Content 4: Consolidated IS (8 rows: lines 29 to 36) */}
                              {financialEditorTab === 'cons_is' && (
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-white">연결 손익계산서 (8개 항목)</span>
                                    <span className="text-[10px] text-gray-400">단위: 백만 원</span>
                                  </div>
                                  <div className="overflow-x-auto bg-white/5 p-3 rounded-xl border border-white/10">
                                    <table className="w-full text-xs text-left min-w-[480px]">
                                      <thead>
                                        <tr className="border-b border-white/10 text-gray-400">
                                          <th className="p-2 w-1/4">구분</th>
                                          <th className="p-2 w-1/4 text-center">{headers[0] || '1차년도'}</th>
                                          <th className="p-2 w-1/4 text-center">{headers[1] || '2차년도'}</th>
                                          <th className="p-2 w-1/4 text-center">{headers[2] || '3차년도'}</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-white/5">
                                        {[
                                          { idx: 29, label: '매출액', highlight: false },
                                          { idx: 30, label: '매출원가', highlight: false },
                                          { idx: 31, label: '매출총이익', highlight: false },
                                          { idx: 32, label: '판매관리비', highlight: false },
                                          { idx: 33, label: '연구개발비', highlight: false },
                                          { idx: 34, label: '영업이익', highlight: true },
                                          { idx: 35, label: '영업외손익', highlight: false },
                                          { idx: 36, label: '세전이익', highlight: true },
                                        ].map(item => renderRowInputs(item.idx, item.label, item.highlight))}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              )}

                              {/* Tab Content 5: Separate IS (8 rows: lines 37 to 44) */}
                              {financialEditorTab === 'sep_is' && (
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-white">별도 손익계산서 (8개 항목)</span>
                                    <span className="text-[10px] text-gray-400">단위: 백만 원</span>
                                  </div>
                                  <div className="overflow-x-auto bg-white/5 p-3 rounded-xl border border-white/10">
                                    <table className="w-full text-xs text-left min-w-[480px]">
                                      <thead>
                                        <tr className="border-b border-white/10 text-gray-400">
                                          <th className="p-2 w-1/4">구분</th>
                                          <th className="p-2 w-1/4 text-center">{headers[0] || '1차년도'}</th>
                                          <th className="p-2 w-1/4 text-center">{headers[1] || '2차년도'}</th>
                                          <th className="p-2 w-1/4 text-center">{headers[2] || '3차년도'}</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-white/5">
                                        {[
                                          { idx: 37, label: '매출액', highlight: false },
                                          { idx: 38, label: '매출원가', highlight: false },
                                          { idx: 39, label: '매출총이익', highlight: false },
                                          { idx: 40, label: '판매관리비', highlight: false },
                                          { idx: 41, label: '연구개발비', highlight: false },
                                          { idx: 42, label: '영업이익', highlight: true },
                                          { idx: 43, label: '영업외손익', highlight: false },
                                          { idx: 44, label: '세전이익', highlight: true },
                                        ].map(item => renderRowInputs(item.idx, item.label, item.highlight))}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })()}

                        {/* 연구소 소개 정적 페이지 */}
                        {currentSubPath === 'rd/intro' && (() => {
                          const rdData = parseRdIntroData(staticContent);
                          const updateRdIntro = (updater: (prev: RdIntroData) => RdIntroData) => {
                            const next = updater(rdData);
                            setStaticContent(serializeRdIntroData(next));
                          };

                          return (
                            <div className="space-y-6">
                              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                                <div>
                                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                    <Sparkles size={16} className="text-brand-green" />
                                    연구소 소개 콘텐츠 설정
                                  </h3>
                                  <p className="text-[11px] text-gray-400 mt-0.5">
                                    헤어로 비전, 중앙연구소 소개, 핵심 연구 분야를 실시간 편집합니다.
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setStaticContent(serializeRdIntroData(DEFAULT_RD_INTRO_DATA))}
                                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
                                >
                                  <RotateCcw size={12} />
                                  기본값 복원
                                </button>
                              </div>

                              {/* 1. 헤어로 비전 */}
                              <div className="space-y-4 bg-white/5 p-4 rounded-xl border border-white/10">
                                <h4 className="text-xs font-bold text-brand-green">1. 헤어로 비전 (Hero & Vision)</h4>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">메인 헤드라인 (Main Headline)</label>
                                  <input
                                    type="text"
                                    value={rdData.heroTitle}
                                    onChange={(e) => updateRdIntro(prev => ({ ...prev, heroTitle: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] transition-all font-medium"
                                    placeholder="다산제약은 세계 무대에서 인정받는 연구 중심 기업으로 나아갑니다."
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">서브 설명문 (Sub Headline)</label>
                                  <textarea
                                    value={rdData.heroSubtitle}
                                    onChange={(e) => updateRdIntro(prev => ({ ...prev, heroSubtitle: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 min-h-[60px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all font-normal"
                                    placeholder="차별화된 R&D 파이프라인과 글로벌 네트워크를 기반으로 세계 시장과 함께 성장하는 연구 파트너가 되겠습니다."
                                  />
                                </div>
                                <div className="space-y-1.5 pt-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">대표 배너 이미지 첨부</label>
                                  <div className="flex flex-col sm:flex-row items-center gap-3 p-2.5 rounded-xl bg-black/20 border border-white/10">
                                    <div className="w-36 h-16 rounded-lg overflow-hidden bg-black/40 border border-white/10 shrink-0">
                                      <img
                                        src={rdData.heroImage || '/poster_rd.jpg'}
                                        alt="R&D Center Hero Banner"
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                      <input
                                        type="file"
                                        accept="image/*"
                                        id="rd-hero-img-upload"
                                        className="hidden"
                                        disabled={uploadingHeroBanner}
                                        onChange={async (e) => {
                                          const file = e.target.files?.[0];
                                          if (!file) return;
                                          setUploadingHeroBanner(true);
                                          try {
                                            const formData = new FormData();
                                            formData.append('file', file);
                                            const res = await fetch('/api/upload', { method: 'POST', body: formData });
                                            if (res.ok) {
                                              const data = await res.json();
                                              updateRdIntro(prev => ({ ...prev, heroImage: data.url }));
                                            } else {
                                              alert('이미지 업로드에 실패했습니다.');
                                            }
                                          } catch (err) {
                                            console.error(err);
                                            alert('업로드 중 오류가 발생했습니다.');
                                          } finally {
                                            setUploadingHeroBanner(false);
                                            e.target.value = '';
                                          }
                                        }}
                                      />
                                      <label
                                        htmlFor="rd-hero-img-upload"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green hover:bg-brand-green-dark text-white rounded-lg text-xs font-bold cursor-pointer transition-colors"
                                      >
                                        <UploadCloud size={13} />
                                        <span>{uploadingHeroBanner ? '업로드 중...' : '파일 첨부 / 변경'}</span>
                                      </label>
                                      {rdData.heroImage && rdData.heroImage !== '/poster_rd.jpg' && (
                                        <button
                                          type="button"
                                          onClick={() => updateRdIntro(prev => ({ ...prev, heroImage: '/poster_rd.jpg' }))}
                                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-gray-200 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                                        >
                                          <RotateCcw size={12} />
                                          <span>기본 복원</span>
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* 2. 중앙연구소 소개 */}
                              <div className="space-y-4 bg-white/5 p-4 rounded-xl border border-white/10">
                                <h4 className="text-xs font-bold text-brand-green">2. 중앙연구소 소개 (Central Research Institute)</h4>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">섹션 타이틀</label>
                                  <input
                                    type="text"
                                    value={rdData.centerTitle}
                                    onChange={(e) => updateRdIntro(prev => ({ ...prev, centerTitle: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] transition-all font-medium"
                                    placeholder="중앙연구소"
                                  />
                                </div>

                                <div className="space-y-2.5 pt-2 border-t border-white/10">
                                  <label className="text-[11px] font-bold text-gray-400 block">
                                    중앙연구소 소개 문단 (3개 문단 · **단어** 입력 시 굵게 강조)
                                  </label>
                                  <div className="space-y-2.5">
                                    {(rdData.centerHighlights || []).map((line, hIdx) => (
                                      <div key={hIdx} className="space-y-1">
                                        <span className="text-[10px] font-bold text-brand-green block">문단 {hIdx + 1}</span>
                                        <textarea
                                          value={line}
                                          onChange={(e) => updateRdIntro(prev => {
                                            const nextHighlights = [...(prev.centerHighlights || [])];
                                            nextHighlights[hIdx] = e.target.value;
                                            return { ...prev, centerHighlights: nextHighlights };
                                          })}
                                          className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-xs text-white outline-none focus:border-brand-green min-h-[64px] leading-relaxed resize-y"
                                          placeholder={`핵심 소개 문단 ${hIdx + 1}`}
                                        />
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              {/* 3. 함께 만드는 혁신 (제제연구 & 합성연구) */}
                              <div className="space-y-4 bg-white/5 p-4 rounded-xl border border-white/10">
                                <h4 className="text-xs font-bold text-brand-green">3. 함께 만드는 혁신 (연구 분야)</h4>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">섹션 타이틀</label>
                                  <input
                                    type="text"
                                    value={rdData.synergySectionTitle}
                                    onChange={(e) => updateRdIntro(prev => ({ ...prev, synergySectionTitle: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] transition-all font-medium"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">섹션 설명문</label>
                                  <input
                                    type="text"
                                    value={rdData.synergySectionDesc}
                                    onChange={(e) => updateRdIntro(prev => ({ ...prev, synergySectionDesc: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] transition-all font-normal"
                                  />
                                </div>
                                <div className="space-y-4 pt-2 border-t border-white/10">
                                  {rdData.divisions.map((div, dIdx) => {
                                    const defaultImg = div.id === 'A' ? '/core_business_api.jpg' : '/rd_synthesis_lab.jpg';
                                    const currentImg = div.image || defaultImg;
                                    const hasCustomImg = Boolean(div.image && div.image !== defaultImg);
                                    const uploadInputId = `rd-division-img-upload-${div.id}`;
                                    return (
                                    <div key={div.id} className="p-3.5 rounded-xl bg-black/20 border border-white/10 space-y-3">
                                      <span className="text-xs font-bold text-brand-green">{div.name} ({div.subTitle})</span>
                                      <div className="space-y-1.5">
                                        <label className="text-[10px] text-gray-400 block">대표 이미지 첨부</label>
                                        <div className="flex flex-col sm:flex-row items-center gap-3 p-2.5 rounded-lg bg-white/5 border border-white/10">
                                          <div className="w-28 h-20 rounded-md overflow-hidden bg-black/40 border border-white/10 shrink-0">
                                            <img
                                              src={currentImg}
                                              alt={div.name}
                                              className="w-full h-full object-cover"
                                            />
                                          </div>
                                          <div className="flex flex-wrap items-center gap-2">
                                            <input
                                              type="file"
                                              accept="image/*"
                                              id={uploadInputId}
                                              className="hidden"
                                              disabled={uploadingHeroBanner}
                                              onChange={async (e) => {
                                                const file = e.target.files?.[0];
                                                if (!file) return;
                                                setUploadingHeroBanner(true);
                                                try {
                                                  const formData = new FormData();
                                                  formData.append('file', file);
                                                  const res = await fetch('/api/upload', { method: 'POST', body: formData });
                                                  if (res.ok) {
                                                    const data = await res.json();
                                                    updateRdIntro(prev => {
                                                      const newDivs = [...prev.divisions];
                                                      newDivs[dIdx] = { ...newDivs[dIdx], image: data.url };
                                                      return { ...prev, divisions: newDivs };
                                                    });
                                                  } else {
                                                    alert('이미지 업로드에 실패했습니다.');
                                                  }
                                                } catch (err) {
                                                  console.error(err);
                                                  alert('업로드 중 오류가 발생했습니다.');
                                                } finally {
                                                  setUploadingHeroBanner(false);
                                                  e.target.value = '';
                                                }
                                              }}
                                            />
                                            <label
                                              htmlFor={uploadInputId}
                                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green hover:bg-brand-green-dark text-white rounded-lg text-xs font-bold cursor-pointer transition-colors"
                                            >
                                              <UploadCloud size={13} />
                                              <span>{uploadingHeroBanner ? '업로드 중...' : '파일 첨부 / 변경'}</span>
                                            </label>
                                            {hasCustomImg && (
                                              <button
                                                type="button"
                                                onClick={() => updateRdIntro(prev => {
                                                  const newDivs = [...prev.divisions];
                                                  newDivs[dIdx] = { ...newDivs[dIdx], image: defaultImg };
                                                  return { ...prev, divisions: newDivs };
                                                })}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-gray-200 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                                              >
                                                <RotateCcw size={12} />
                                                <span>기본 복원</span>
                                              </button>
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                      <div className="space-y-1">
                                        <label className="text-[10px] text-gray-400 block">개요 설명</label>
                                        <textarea
                                          value={div.leadDesc}
                                          onChange={(e) => updateRdIntro(prev => {
                                            const newDivs = [...prev.divisions];
                                            newDivs[dIdx] = { ...newDivs[dIdx], leadDesc: e.target.value };
                                            return { ...prev, divisions: newDivs };
                                          })}
                                          className="w-full bg-white/5 border border-white/10 rounded p-2 text-xs text-white outline-none focus:border-brand-green min-h-[60px]"
                                        />
                                      </div>
                                      <div className="space-y-1">
                                        <label className="text-[10px] text-gray-400 block">상세 기술 설명 (빈 줄로 문단 구분 · **단어** 굵게 강조)</label>
                                        <textarea
                                          value={div.detailDesc}
                                          onChange={(e) => updateRdIntro(prev => {
                                            const newDivs = [...prev.divisions];
                                            newDivs[dIdx] = { ...newDivs[dIdx], detailDesc: e.target.value };
                                            return { ...prev, divisions: newDivs };
                                          })}
                                          className="w-full bg-white/5 border border-white/10 rounded p-2 text-xs text-white outline-none focus:border-brand-green min-h-[110px]"
                                        />
                                      </div>
                                      {(div.subFields || []).length > 0 && (
                                        <div className="space-y-2 pt-2 border-t border-white/10">
                                          <label className="text-[10px] font-bold text-brand-green block">세부 연구 분야 (4대 항목)</label>
                                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                            {(div.subFields || []).map((sf, sfIdx) => (
                                              <div key={sfIdx} className="p-2.5 rounded-lg bg-white/5 border border-white/10 space-y-1.5">
                                                <input
                                                  type="text"
                                                  value={sf.title}
                                                  onChange={(e) => updateRdIntro(prev => {
                                                    const newDivs = [...prev.divisions];
                                                    const newSubFields = [...(newDivs[dIdx].subFields || [])];
                                                    newSubFields[sfIdx] = { ...newSubFields[sfIdx], title: e.target.value };
                                                    newDivs[dIdx] = { ...newDivs[dIdx], subFields: newSubFields };
                                                    return { ...prev, divisions: newDivs };
                                                  })}
                                                  className="w-full bg-black/30 border border-white/10 rounded p-1.5 text-xs font-bold text-white outline-none focus:border-brand-green"
                                                  placeholder="세부 분야명"
                                                />
                                                <textarea
                                                  value={sf.desc}
                                                  onChange={(e) => updateRdIntro(prev => {
                                                    const newDivs = [...prev.divisions];
                                                    const newSubFields = [...(newDivs[dIdx].subFields || [])];
                                                    newSubFields[sfIdx] = { ...newSubFields[sfIdx], desc: e.target.value };
                                                    newDivs[dIdx] = { ...newDivs[dIdx], subFields: newSubFields };
                                                    return { ...prev, divisions: newDivs };
                                                  })}
                                                  className="w-full bg-black/30 border border-white/10 rounded p-1.5 text-[11px] text-gray-200 outline-none focus:border-brand-green min-h-[54px]"
                                                  placeholder="세부 분야 설명"
                                                />
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          );
                        })()}

                        {/* 연구 활동 정적 페이지 */}
                        {currentSubPath === 'rd/activities' && (() => {
                          const actData = parseRdActivitiesData(staticContent);
                          const updateActivities = (updater: (prev: RdActivitiesData) => RdActivitiesData) => {
                            const next = updater(actData);
                            setStaticContent(serializeRdActivitiesData(next));
                          };

                          return (
                            <div className="space-y-6">
                              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                                <div>
                                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                    <Sparkles size={16} className="text-brand-green" />
                                    연구 활동 콘텐츠 설정
                                  </h3>
                                  <p className="text-[11px] text-gray-400 mt-0.5">
                                    핵심 제제 플랫폼 Multi-Stra® 및 5대 핵심 기술을 실시간 편집합니다.
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setStaticContent(serializeRdActivitiesData(DEFAULT_RD_ACTIVITIES_DATA))}
                                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
                                >
                                  <RotateCcw size={12} />
                                  기본값 복원
                                </button>
                              </div>

                              {/* 1. 플랫폼 소개 */}
                              <div className="space-y-4 bg-white/5 p-4 rounded-xl border border-white/10">
                                <h4 className="text-xs font-bold text-brand-green">1. 플랫폼 소개 (Platform Intro)</h4>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">플랫폼 제목</label>
                                  <input
                                    type="text"
                                    value={actData.platformTitle}
                                    onChange={(e) => updateActivities(prev => ({ ...prev, platformTitle: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] transition-all font-medium"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">플랫폼 설명</label>
                                  <textarea
                                    value={actData.platformDesc}
                                    onChange={(e) => updateActivities(prev => ({ ...prev, platformDesc: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 min-h-[70px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all font-normal"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">핵심 연구 항목 (줄바꿈 구분 · **강조** 지원)</label>
                                  <textarea
                                    value={(actData.platformBullets || []).join('\n')}
                                    onChange={(e) => updateActivities(prev => ({ ...prev, platformBullets: e.target.value.split('\n') }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 min-h-[90px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all font-normal"
                                  />
                                </div>
                                <div className="space-y-1.5 pt-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">대표 배너 이미지 첨부</label>
                                  <div className="flex flex-col sm:flex-row items-center gap-3 p-2.5 rounded-xl bg-black/20 border border-white/10">
                                    <div className="w-36 h-16 rounded-lg overflow-hidden bg-black/40 border border-white/10 shrink-0">
                                      <img
                                        src={actData.heroImage || '/rd_activities_hero.jpg?v=3'}
                                        alt="R&D Activities Hero Banner"
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                      <input
                                        type="file"
                                        accept="image/*"
                                        id="rd-activities-hero-img-upload"
                                        className="hidden"
                                        disabled={uploadingHeroBanner}
                                        onChange={async (e) => {
                                          const file = e.target.files?.[0];
                                          if (!file) return;
                                          setUploadingHeroBanner(true);
                                          try {
                                            const formData = new FormData();
                                            formData.append('file', file);
                                            const res = await fetch('/api/upload', { method: 'POST', body: formData });
                                            if (res.ok) {
                                              const data = await res.json();
                                              updateActivities(prev => ({ ...prev, heroImage: data.url }));
                                            } else {
                                              alert('이미지 업로드에 실패했습니다.');
                                            }
                                          } catch (err) {
                                            console.error(err);
                                            alert('업로드 중 오류가 발생했습니다.');
                                          } finally {
                                            setUploadingHeroBanner(false);
                                            e.target.value = '';
                                          }
                                        }}
                                      />
                                      <label
                                        htmlFor="rd-activities-hero-img-upload"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green hover:bg-brand-green-dark text-white rounded-lg text-xs font-bold cursor-pointer transition-colors"
                                      >
                                        <UploadCloud size={13} />
                                        <span>{uploadingHeroBanner ? '업로드 중...' : '파일 첨부 / 변경'}</span>
                                      </label>
                                      {actData.heroImage && actData.heroImage !== '/rd_activities_hero.jpg?v=3' && (
                                        <button
                                          type="button"
                                          onClick={() => updateActivities(prev => ({ ...prev, heroImage: '/rd_activities_hero.jpg?v=3' }))}
                                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-gray-200 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                                        >
                                          <RotateCcw size={12} />
                                          <span>기본 복원</span>
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* 2. 연구 활동 연혁 (연구활동 리스트) */}
                              <div className="space-y-4 bg-white/5 p-4 rounded-xl border border-white/10">
                                <h4 className="text-xs font-bold text-brand-green">2. 연구 활동 연혁 (연구활동 리스트)</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 block">연혁 섹션 제목</label>
                                    <input
                                      type="text"
                                      value={actData.historyTitle}
                                      onChange={(e) => updateActivities(prev => ({ ...prev, historyTitle: e.target.value }))}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-2.5 text-xs text-white focus:border-brand-green"
                                      placeholder="연구 활동 연혁"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 block">연혁 소개 문구</label>
                                    <input
                                      type="text"
                                      value={actData.historySubtitle}
                                      onChange={(e) => updateActivities(prev => ({ ...prev, historySubtitle: e.target.value }))}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-2.5 text-xs text-white focus:border-brand-green"
                                    />
                                  </div>
                                </div>

                                <div className="space-y-3 pt-2 border-t border-white/10">
                                  {(actData.historyEras || []).map((era, eIdx) => (
                                    <div key={eIdx} className="p-3.5 rounded-xl bg-black/20 border border-white/10 space-y-3">
                                      <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/10">
                                        <span className="text-xs font-bold text-brand-green">시대 구분 {eIdx + 1}</span>
                                        <input
                                          type="text"
                                          value={era.eraTitle}
                                          onChange={(e) => updateActivities(prev => {
                                            const nextEras = [...prev.historyEras];
                                            nextEras[eIdx] = { ...nextEras[eIdx], eraTitle: e.target.value };
                                            return { ...prev, historyEras: nextEras };
                                          })}
                                          className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs md:text-sm font-bold text-white outline-none focus:border-brand-green w-44"
                                        />
                                      </div>

                                      <div className="space-y-2.5">
                                        {era.events.map((ev, evIdx) => (
                                          <div key={evIdx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-start">
                                            <div className="md:col-span-2">
                                              <input
                                                type="text"
                                                value={ev.year}
                                                onChange={(e) => updateActivities(prev => {
                                                  const nextEras = [...prev.historyEras];
                                                  const nextEvents = [...nextEras[eIdx].events];
                                                  nextEvents[evIdx] = { ...nextEvents[evIdx], year: e.target.value };
                                                  nextEras[eIdx] = { ...nextEras[eIdx], events: nextEvents };
                                                  return { ...prev, historyEras: nextEras };
                                                })}
                                                className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-xs md:text-sm font-bold text-brand-green outline-none focus:border-brand-green"
                                                placeholder="연도"
                                              />
                                            </div>
                                            <div className="md:col-span-10">
                                              <textarea
                                                value={(ev.details || []).join('\n')}
                                                onChange={(e) => updateActivities(prev => {
                                                  const nextEras = [...prev.historyEras];
                                                  const nextEvents = [...nextEras[eIdx].events];
                                                  nextEvents[evIdx] = { ...nextEvents[evIdx], details: e.target.value.split('\n') };
                                                  nextEras[eIdx] = { ...nextEras[eIdx], events: nextEvents };
                                                  return { ...prev, historyEras: nextEras };
                                                })}
                                                className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-xs md:text-sm text-white leading-relaxed outline-none focus:border-brand-green min-h-[76px] resize-y"
                                                placeholder="연구활동 항목 (줄바꿈 구분)"
                                              />
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          );
                        })()}



                        {/* 원료의약품(API) / 중간체 정적 페이지 */}
                        {(currentSubPath === 'business/api' || currentSubPath === 'business/api/raw' || currentSubPath === 'business/api/intermediates') && (() => {
                          const apiData = parseBusinessApiData(staticContent);
                          const updateApi = (updater: (prev: BusinessApiData) => BusinessApiData) => {
                            const next = updater(apiData);
                            setStaticContent(serializeBusinessApiData(next));
                          };

                          return (
                            <div className="space-y-6">
                              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                                <div>
                                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                    <Sparkles size={16} className="text-brand-green" />
                                    원료의약품(API) 콘텐츠 설정
                                  </h3>
                                  <p className="text-[11px] text-gray-400 mt-0.5">
                                    사용자 페이지 원료의약품 비전 및 5대 핵심 경쟁력 카드를 실시간 편집합니다.
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setStaticContent(serializeBusinessApiData(DEFAULT_BUSINESS_API_DATA))}
                                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
                                >
                                  <RotateCcw size={12} />
                                  기본값 복원
                                </button>
                              </div>
                              {/* Section 1: Hero Header */}
                              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-4">
                                <span className="text-xs font-bold text-brand-green uppercase tracking-wider block">
                                  상단 히어로 배너 & 비전 영역
                                </span>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">메인 타이틀 (Hero Title)</label>
                                  <input
                                    type="text"
                                    value={apiData.title}
                                    onChange={(e) => updateApi(prev => ({ ...prev, title: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="원료를 넘어, 의약품의 새로운 가능성을 만듭니다."
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">소개 문구 1 (Intro Paragraph 1)</label>
                                  <textarea
                                    value={apiData.desc1}
                                    onChange={(e) => updateApi(prev => ({ ...prev, desc1: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 min-h-[70px] resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="다산제약은 축적된 의약품 개발 경험과..."
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">소개 문구 2 (Intro Paragraph 2)</label>
                                  <textarea
                                    value={apiData.desc2}
                                    onChange={(e) => updateApi(prev => ({ ...prev, desc2: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 min-h-[70px] resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="Prodrug를 비롯한 고부가가치 원료 개발부터..."
                                  />
                                </div>
                              </div>

                              {/* Section 2: Core Competencies Section Title */}
                              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-4">
                                <span className="text-xs font-bold text-brand-green uppercase tracking-wider block">
                                  원료의약품 핵심 경쟁력 섹션
                                </span>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 block">섹션 대제목</label>
                                    <input
                                      type="text"
                                      value={apiData.sectionTitle}
                                      onChange={(e) => updateApi(prev => ({ ...prev, sectionTitle: e.target.value }))}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 block">섹션 부가설명</label>
                                    <input
                                      type="text"
                                      value={apiData.sectionDesc}
                                      onChange={(e) => updateApi(prev => ({ ...prev, sectionDesc: e.target.value }))}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    />
                                  </div>
                                </div>
                              </div>

                              {/* Section 3: 5 Core Cards */}
                              <div className="space-y-4">
                                <span className="text-xs font-bold text-gray-300 block">5대 핵심 경쟁력 카드 관리</span>
                                {apiData.cards.map((card, cIdx) => (
                                  <div key={card.num || cIdx} className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                    <div className="flex items-center justify-between">
                                      <span className="text-xs font-black text-brand-green font-mono">
                                        CARD {card.num}
                                      </span>
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[10px] text-gray-400 block">카드 소제목 (SubTitle)</label>
                                      <input
                                        type="text"
                                        value={card.subTitle}
                                        onChange={(e) => {
                                          const nextCards = [...apiData.cards];
                                          nextCards[cIdx] = { ...card, subTitle: e.target.value };
                                          updateApi(prev => ({ ...prev, cards: nextCards }));
                                        }}
                                        className="w-full bg-white/5 border border-white/10 rounded p-2 text-xs text-white outline-none focus:border-brand-green"
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[10px] text-gray-400 block">강조 인용 문구 (Intro Highlight)</label>
                                      <input
                                        type="text"
                                        value={card.intro}
                                        onChange={(e) => {
                                          const nextCards = [...apiData.cards];
                                          nextCards[cIdx] = { ...card, intro: e.target.value };
                                          updateApi(prev => ({ ...prev, cards: nextCards }));
                                        }}
                                        className="w-full bg-white/5 border border-white/10 rounded p-2 text-xs text-white outline-none focus:border-brand-green"
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[10px] text-gray-400 block">상세 설명 (Body)</label>
                                      <textarea
                                        value={card.body}
                                        onChange={(e) => {
                                          const nextCards = [...apiData.cards];
                                          nextCards[cIdx] = { ...card, body: e.target.value };
                                          updateApi(prev => ({ ...prev, cards: nextCards }));
                                        }}
                                        className="w-full bg-white/5 border border-white/10 rounded p-2 text-xs text-white outline-none focus:border-brand-green min-h-[70px] resize-y"
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })()}

                        {/* CDMO (서비스품질/특장점/물류) 정적 페이지 */}
                        {(currentSubPath === 'business/cdmo' ||
                          currentSubPath === 'business/cdmo/quality' || 
                          currentSubPath === 'business/cdmo/advantages' || 
                          currentSubPath === 'business/cdmo/logistics') && (() => {
                          const cdmoData = parseBusinessCdmoData(staticContent);
                          const updateCdmo = (updater: (prev: BusinessCdmoData) => BusinessCdmoData) => {
                            const next = updater(cdmoData);
                            setStaticContent(serializeBusinessCdmoData(next));
                          };

                          return (
                            <div className="space-y-6">
                              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                                <div>
                                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                    <Sparkles size={16} className="text-brand-green" />
                                    CDMO 솔루션 콘텐츠 설정
                                  </h3>
                                  <p className="text-[11px] text-gray-400 mt-0.5">
                                    사용자 페이지 순서 그대로 글로벌 확장, CDMO 헤더, 5대 프로세스, What We Develop(Multi-Stra®), WHY DASAN, Manufacturing Facility 전 영역을 실시간 편집합니다.
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setStaticContent(serializeBusinessCdmoData(DEFAULT_BUSINESS_CDMO_DATA))}
                                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer shrink-0"
                                >
                                  <RotateCcw size={12} />
                                  기본값 복원
                                </button>
                              </div>

                              {/* Section 0: 전략적 글로벌 확장 (세계지도 섹션) */}
                              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                <span className="text-xs font-bold text-brand-green uppercase tracking-wider block">
                                  1. 전략적 글로벌 확장 영역 (세계지도 상단)
                                </span>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 block">섹션 제목</label>
                                    <input
                                      type="text"
                                      value={cdmoData.globalTitle}
                                      onChange={(e) => updateCdmo(prev => ({ ...prev, globalTitle: e.target.value }))}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-2.5 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                      placeholder="전략적 글로벌 확장"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 block">부제목 (설명 문구)</label>
                                    <input
                                      type="text"
                                      value={cdmoData.globalDesc}
                                      onChange={(e) => updateCdmo(prev => ({ ...prev, globalDesc: e.target.value }))}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-2.5 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                      placeholder="국가별 규제 및 시장 특성을 반영한 맞춤형 글로벌 진출 전략"
                                    />
                                  </div>
                                </div>
                              </div>

                              {/* Section 1: Main Title & Descriptions */}
                              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-4">
                                <span className="text-xs font-bold text-brand-green uppercase tracking-wider block">
                                  2. CDMO 솔루션 상단 헤더 영역
                                </span>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">메인 타이틀 (Main Title)</label>
                                  <input
                                    type="text"
                                    value={cdmoData.title}
                                    onChange={(e) => updateCdmo(prev => ({ ...prev, title: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="One-stop CDMO Solution"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">소개 문구 1 (Description 1)</label>
                                  <textarea
                                    value={cdmoData.desc1}
                                    onChange={(e) => updateCdmo(prev => ({ ...prev, desc1: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 min-h-[70px] resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="다산제약은 의약품 연구개발 역량과..."
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">소개 문구 2 (Description 2)</label>
                                  <textarea
                                    value={cdmoData.desc2}
                                    onChange={(e) => updateCdmo(prev => ({ ...prev, desc2: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 min-h-[70px] resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="MUPS 기술을 바탕으로 국내 제네릭 중 최초로 탐스로신 서방 제제를 개발하였고 Multi-Stra® 기반의 제형 기술을 활용하여 국내 제네릭 최초로 페노피브레이트를 개발하는 등,\n두 가지 기술을 적용하여 제품 특성에 맞는 개발 및 생산 솔루션을 제공합니다."
                                  />
                                </div>
                              </div>

                              {/* Section 2: CDMO Process Title */}
                              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-4">
                                <span className="text-xs font-bold text-brand-green uppercase tracking-wider block">
                                  3. 프로세스 섹션 타이틀
                                </span>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">프로세스 영역 제목</label>
                                  <input
                                    type="text"
                                    value={cdmoData.processTitle}
                                    onChange={(e) => updateCdmo(prev => ({ ...prev, processTitle: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="CDMO PROCESS"
                                  />
                                </div>
                              </div>

                              {/* Section 3: 5 Process Steps */}
                              <div className="space-y-4">
                                <span className="text-xs font-bold text-gray-300 block">5대 프로세스 단계 (STEP 01 ~ 05) 관리</span>
                                {cdmoData.steps.map((stepItem, sIdx) => (
                                  <div key={stepItem.step || sIdx} className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                    <div className="flex items-center justify-between">
                                      <span className="text-xs font-black text-brand-green uppercase bg-brand-green/10 px-2.5 py-0.5 rounded">
                                        {stepItem.step || `STEP 0${sIdx + 1}`}
                                      </span>
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[10px] text-gray-400 block">단계명 (Title)</label>
                                      <input
                                        type="text"
                                        value={stepItem.title}
                                        onChange={(e) => {
                                          const nextSteps = [...cdmoData.steps];
                                          nextSteps[sIdx] = { ...stepItem, title: e.target.value };
                                          updateCdmo(prev => ({ ...prev, steps: nextSteps }));
                                        }}
                                        className="w-full bg-white/5 border border-white/10 rounded p-2 text-xs text-white outline-none focus:border-brand-green"
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[10px] text-gray-400 block">상세 설명 (Description)</label>
                                      <textarea
                                        value={stepItem.desc}
                                        onChange={(e) => {
                                          const nextSteps = [...cdmoData.steps];
                                          nextSteps[sIdx] = { ...stepItem, desc: e.target.value };
                                          updateCdmo(prev => ({ ...prev, steps: nextSteps }));
                                        }}
                                        className="w-full bg-white/5 border border-white/10 rounded p-2 text-xs text-white outline-none focus:border-brand-green min-h-[60px] resize-y"
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {/* Section 4: What We Develop & CORE Technology: Multi-Stra® 영역 */}
                              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-4">
                                <span className="text-xs font-bold text-brand-green uppercase tracking-wider block">
                                  4. What We Develop & CORE Technology: Multi-Stra® 설정
                                </span>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 block">What We Develop 타이틀</label>
                                    <input
                                      type="text"
                                      value={cdmoData.whatWeDevelopTitle}
                                      onChange={(e) => updateCdmo(prev => ({ ...prev, whatWeDevelopTitle: e.target.value }))}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-2.5 text-xs text-white focus:border-brand-green"
                                      placeholder="What We Develop"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 block">What We Develop 설명 문구</label>
                                    <input
                                      type="text"
                                      value={cdmoData.whatWeDevelopDesc}
                                      onChange={(e) => updateCdmo(prev => ({ ...prev, whatWeDevelopDesc: e.target.value }))}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-2.5 text-xs text-white focus:border-brand-green"
                                      placeholder="다양한 유동층 과립 설비와 풍부한 생산 경험을 바탕으로 고객의 제품 특성에 맞는 최적의 CDMO 솔루션을 제공합니다."
                                    />
                                  </div>
                                </div>

                                <div className="space-y-1 pt-2 border-t border-white/10">
                                  <label className="text-[11px] font-bold text-gray-400 block">CORE Technology 헤드라인</label>
                                  <input
                                    type="text"
                                    value={cdmoData.coreTechHeadline}
                                    onChange={(e) => updateCdmo(prev => ({ ...prev, coreTechHeadline: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-2.5 text-xs text-white focus:border-brand-green"
                                    placeholder="CORE Technology: Multi-Stra® (Multi-Structure of Layer Technology)"
                                  />
                                </div>

                                <div className="space-y-3 pt-2 border-t border-white/10">
                                  <span className="text-xs font-bold text-gray-300 block">상단 4개 Multi-Stra® 기술 카드 (1 ~ 4번)</span>
                                  {(cdmoData.multiStraBlocks || []).map((block, bIdx) => (
                                    <div key={block.id || bIdx} className="p-3.5 rounded-xl bg-black/20 border border-white/10 space-y-2.5">
                                      <div className="flex items-center justify-between pb-1.5 border-b border-white/5">
                                        <span className="text-xs font-bold text-brand-green">
                                          카드 {block.num || bIdx + 1}: {block.title}
                                        </span>
                                        <span className="text-[10px] text-gray-400">
                                          연동 그룹: {block.cardKey}
                                        </span>
                                      </div>
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                        <div className="space-y-1">
                                          <label className="text-[10px] font-bold text-gray-400 block">카드 제목</label>
                                          <input
                                            type="text"
                                            value={block.title}
                                            onChange={(e) => updateCdmo(prev => {
                                              const nextBlocks = [...prev.multiStraBlocks];
                                              nextBlocks[bIdx] = { ...nextBlocks[bIdx], title: e.target.value };
                                              return { ...prev, multiStraBlocks: nextBlocks };
                                            })}
                                            className="w-full bg-white/5 border border-white/10 rounded p-2 text-xs text-white outline-none focus:border-brand-green"
                                          />
                                        </div>
                                        <div className="space-y-1">
                                          <label className="text-[10px] font-bold text-gray-400 block">부제목</label>
                                          <input
                                            type="text"
                                            value={block.subtitle}
                                            onChange={(e) => updateCdmo(prev => {
                                              const nextBlocks = [...prev.multiStraBlocks];
                                              nextBlocks[bIdx] = { ...nextBlocks[bIdx], subtitle: e.target.value };
                                              return { ...prev, multiStraBlocks: nextBlocks };
                                            })}
                                            className="w-full bg-white/5 border border-white/10 rounded p-2 text-xs text-white outline-none focus:border-brand-green"
                                          />
                                        </div>
                                      </div>
                                      <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-gray-400 block">설명 불릿 (줄바꿈으로 구분)</label>
                                        <textarea
                                          value={(block.bullets || []).join('\n')}
                                          onChange={(e) => updateCdmo(prev => {
                                            const nextBlocks = [...prev.multiStraBlocks];
                                            nextBlocks[bIdx] = { ...nextBlocks[bIdx], bullets: e.target.value.split('\n') };
                                            return { ...prev, multiStraBlocks: nextBlocks };
                                          })}
                                          className="w-full bg-black/30 border border-white/10 rounded p-2 text-[11px] text-gray-200 outline-none focus:border-brand-green min-h-[72px] resize-y"
                                        />
                                      </div>
                                    </div>
                                  ))}
                                </div>

                                <div className="space-y-3 pt-3 border-t border-white/10">
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 block">하단 적용 제형 제목</label>
                                    <input
                                      type="text"
                                      value={cdmoData.applicationHeadline}
                                      onChange={(e) => updateCdmo(prev => ({ ...prev, applicationHeadline: e.target.value }))}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-2.5 text-xs text-white focus:border-brand-green"
                                      placeholder="Application in pharmaceutical formulation"
                                    />
                                  </div>
                                  <span className="text-xs font-bold text-gray-300 block">하단 3개 적용 제형 카드 (CoMor / MTab / Ensolity)</span>
                                  {(cdmoData.applicationCards || []).map((appCard, aIdx) => (
                                    <div key={aIdx} className="p-3.5 rounded-xl bg-black/20 border border-white/10 space-y-2.5">
                                      <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-gray-400 block">카드 제목</label>
                                        <input
                                          type="text"
                                          value={appCard.title}
                                          onChange={(e) => updateCdmo(prev => {
                                            const nextCards = [...prev.applicationCards];
                                            nextCards[aIdx] = { ...nextCards[aIdx], title: e.target.value };
                                            return { ...prev, applicationCards: nextCards };
                                          })}
                                          className="w-full bg-white/5 border border-white/10 rounded p-2 text-xs font-bold text-white outline-none focus:border-brand-green"
                                        />
                                      </div>
                                      <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-gray-400 block">
                                          품목 리스트 (줄바꿈 구분 · 우측 제형 표시는 &quot;|&quot; 로 구분, 예: · Clopidogrel | Tab.)
                                        </label>
                                        <textarea
                                          value={(appCard.items || [])
                                            .map(it => (it.form ? `${it.name} | ${it.form}` : it.name))
                                            .join('\n')}
                                          onChange={(e) => updateCdmo(prev => {
                                            const nextCards = [...prev.applicationCards];
                                            const parsedItems = e.target.value.split('\n').map(rawLine => {
                                              const pipeIdx = rawLine.lastIndexOf('|');
                                              if (pipeIdx !== -1) {
                                                return {
                                                  name: rawLine.slice(0, pipeIdx).trimEnd(),
                                                  form: rawLine.slice(pipeIdx + 1).trim(),
                                                };
                                              }
                                              return { name: rawLine };
                                            });
                                            nextCards[aIdx] = { ...nextCards[aIdx], items: parsedItems };
                                            return { ...prev, applicationCards: nextCards };
                                          })}
                                          className="w-full bg-black/30 border border-white/10 rounded p-2 text-[11px] text-gray-200 outline-none focus:border-brand-green min-h-[115px] resize-y"
                                        />
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Section 5: WHY DASAN 영역 (4대 핵심 역량 카드 & 영업 문의) */}
                              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-4">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-brand-green uppercase tracking-wider block">
                                    5. WHY DASAN 섹션 설정 (핵심 역량 4대 카드 & 영업 문의)
                                  </span>
                                  <span className="text-[10px] text-gray-400">
                                    미리보기 하단 4개 카드 및 문의 버튼에 실시간 반영
                                  </span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 block">WHY DASAN 타이틀</label>
                                    <input
                                      type="text"
                                      value={cdmoData.whyDasanTitle}
                                      onChange={(e) => updateCdmo(prev => ({ ...prev, whyDasanTitle: e.target.value }))}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-2.5 text-xs text-white focus:border-brand-green"
                                      placeholder="WHY DASAN"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 block">WHY DASAN 설명 문구</label>
                                    <input
                                      type="text"
                                      value={cdmoData.whyDasanDesc}
                                      onChange={(e) => updateCdmo(prev => ({ ...prev, whyDasanDesc: e.target.value }))}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-2.5 text-xs text-white focus:border-brand-green"
                                      placeholder="개발부터 생산까지, 의약품의 가치를 완성하는 파트너"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 block">영업 문의 버튼 문구</label>
                                    <input
                                      type="text"
                                      value={cdmoData.whyDasanBtnText || '비즈니스 영업 문의하기'}
                                      onChange={(e) => updateCdmo(prev => ({ ...prev, whyDasanBtnText: e.target.value }))}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-2.5 text-xs text-white focus:border-brand-green"
                                      placeholder="비즈니스 영업 문의하기"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 block">영업 문의 버튼 이동 링크</label>
                                    <input
                                      type="text"
                                      value={cdmoData.whyDasanBtnLink || '/contact/inquiry/sales'}
                                      onChange={(e) => updateCdmo(prev => ({ ...prev, whyDasanBtnLink: e.target.value }))}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-2.5 text-xs text-white focus:border-brand-green"
                                      placeholder="/contact/inquiry/sales"
                                    />
                                  </div>
                                </div>

                                <div className="space-y-3 pt-3 border-t border-white/10">
                                  <span className="text-xs font-bold text-gray-300 block">WHY DASAN 4대 핵심 역량 카드 관리</span>
                                  {(cdmoData.tabs || []).map((tab, tIdx) => (
                                    <div key={tab.id || tIdx} className="p-3.5 rounded-xl bg-black/20 border border-white/10 space-y-3">
                                      <div className="flex items-center justify-between pb-2 border-b border-white/5">
                                        <div className="flex items-center gap-2">
                                          <span className="w-5 h-5 rounded-full bg-brand-green/20 text-brand-green font-bold text-[10px] flex items-center justify-center">
                                            {tIdx + 1}
                                          </span>
                                          <span className="text-xs font-bold text-white">
                                            카드 0{tIdx + 1}: {tab.cardTitle || tab.badge}
                                          </span>
                                        </div>
                                        <span className="text-[10px] font-semibold text-brand-green bg-brand-green/10 px-2 py-0.5 rounded uppercase">
                                          {tab.badge}
                                        </span>
                                      </div>

                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                          <label className="text-[10px] font-bold text-gray-400 block">배지 텍스트 (Badge)</label>
                                          <input
                                            type="text"
                                            value={tab.badge}
                                            onChange={(e) => updateCdmo(prev => {
                                              const nextTabs = [...prev.tabs];
                                              nextTabs[tIdx] = { ...nextTabs[tIdx], badge: e.target.value };
                                              return { ...prev, tabs: nextTabs };
                                            })}
                                            className="w-full bg-white/5 border border-white/10 rounded p-2 text-xs text-white outline-none focus:border-brand-green"
                                            placeholder="예: TECHNOLOGY, MANUFACTURING 등"
                                          />
                                        </div>

                                        <div className="space-y-1">
                                          <label className="text-[10px] font-bold text-gray-400 block">역량명 / 카드 제목 (Card Title)</label>
                                          <input
                                            type="text"
                                            value={tab.cardTitle}
                                            onChange={(e) => updateCdmo(prev => {
                                              const nextTabs = [...prev.tabs];
                                              nextTabs[tIdx] = { ...nextTabs[tIdx], cardTitle: e.target.value };
                                              return { ...prev, tabs: nextTabs };
                                            })}
                                            className="w-full bg-white/5 border border-white/10 rounded p-2 text-xs text-white outline-none focus:border-brand-green"
                                            placeholder="예: Multi-Stra® 기반 제형 및 MUPS 기술"
                                          />
                                        </div>
                                      </div>

                                      <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-gray-400 block">상세 설명 (Card Description)</label>
                                        <textarea
                                          value={tab.cardDesc}
                                          onChange={(e) => updateCdmo(prev => {
                                            const nextTabs = [...prev.tabs];
                                            nextTabs[tIdx] = { ...nextTabs[tIdx], cardDesc: e.target.value };
                                            return { ...prev, tabs: nextTabs };
                                          })}
                                          className="w-full bg-white/5 border border-white/10 rounded p-2.5 text-xs text-white outline-none focus:border-brand-green min-h-[60px] resize-y"
                                          placeholder="카드에 표시될 상세 설명 문구를 입력하세요."
                                        />
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Section 6: Manufacturing Facility 영역 (7개 슬라이드) */}
                              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-4">
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <span className="text-xs font-bold text-brand-green uppercase tracking-wider block">
                                    6. Manufacturing Facility 영역 (설비 안내 7개 페이지)
                                  </span>
                                  <span className="text-[10px] text-gray-400">
                                    페이지 탭(1~7)을 선택해 각 설비 스펙을 편집합니다.
                                  </span>
                                </div>

                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">섹션 제목</label>
                                  <input
                                    type="text"
                                    value={cdmoData.facility.sectionTitle}
                                    onChange={(e) => updateCdmo(prev => ({ ...prev, facility: { ...prev.facility, sectionTitle: e.target.value } }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-2.5 text-xs text-white focus:border-brand-green"
                                    placeholder="Manufacturing Facility"
                                  />
                                </div>

                                {/* Slide Selector Pills (1 ~ 7) */}
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                  {(cdmoData.facility.slides || []).map((sl, sIdx) => {
                                    const isSelected = activeFacilitySlideIdx === sIdx;
                                    return (
                                      <button
                                        key={sl.id || sIdx}
                                        type="button"
                                        onClick={() => setActiveFacilitySlideIdx(sIdx)}
                                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer border ${
                                          isSelected
                                            ? 'bg-brand-green text-gray-950 border-brand-green shadow-sm'
                                            : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10 hover:text-white'
                                        }`}
                                      >
                                        {sIdx + 1}P · {sl.tableHeader.slice(0, 16)}{sl.tableHeader.length > 16 ? '…' : ''}
                                      </button>
                                    );
                                  })}
                                </div>

                                {(() => {
                                  const slides = cdmoData.facility.slides || [];
                                  const safeSlideIdx = activeFacilitySlideIdx < slides.length ? activeFacilitySlideIdx : 0;
                                  const activeSlide = slides[safeSlideIdx];
                                  if (!activeSlide) return null;

                                  const updateSlide = (updater: (slide: typeof activeSlide) => typeof activeSlide) => {
                                    updateCdmo(prev => {
                                      const nextSlides = [...prev.facility.slides];
                                      nextSlides[safeSlideIdx] = updater(nextSlides[safeSlideIdx]);
                                      return { ...prev, facility: { ...prev.facility, slides: nextSlides } };
                                    });
                                  };

                                  return (
                                    <div className="p-3.5 rounded-xl bg-black/25 border border-white/10 space-y-3.5">
                                      <div className="flex items-center justify-between pb-2 border-b border-white/10">
                                        <span className="text-xs font-bold text-brand-green">
                                          페이지 {safeSlideIdx + 1} / {slides.length}
                                        </span>
                                        <span className="text-[10px] text-gray-400">
                                          {activeSlide.columns.length}열 스펙 테이블
                                        </span>
                                      </div>

                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        <div className="space-y-1 md:col-span-2">
                                          <label className="text-[10px] font-bold text-gray-400 block">설비 제목 (Title)</label>
                                          <input
                                            type="text"
                                            value={activeSlide.title}
                                            onChange={(e) => updateSlide(s => ({ ...s, title: e.target.value }))}
                                            className="w-full bg-white/5 border border-white/10 rounded-lg outline-none p-2 text-xs text-white focus:border-brand-green"
                                          />
                                        </div>
                                        <div className="space-y-1">
                                          <label className="text-[10px] font-bold text-gray-400 block">설비 부제 (Subtitle)</label>
                                          <input
                                            type="text"
                                            value={activeSlide.subtitle}
                                            onChange={(e) => updateSlide(s => ({ ...s, subtitle: e.target.value }))}
                                            className="w-full bg-white/5 border border-white/10 rounded-lg outline-none p-2 text-xs text-white focus:border-brand-green"
                                          />
                                        </div>
                                        <div className="space-y-1">
                                          <label className="text-[10px] font-bold text-gray-400 block">테이블 상단 헤더 (Table Header)</label>
                                          <input
                                            type="text"
                                            value={activeSlide.tableHeader}
                                            onChange={(e) => updateSlide(s => ({ ...s, tableHeader: e.target.value }))}
                                            className="w-full bg-white/5 border border-white/10 rounded-lg outline-none p-2 text-xs text-white focus:border-brand-green"
                                          />
                                        </div>
                                      </div>

                                      {/* 4 Row Labels */}
                                      <div className="space-y-1.5 pt-2 border-t border-white/10">
                                        <span className="text-[10px] font-bold text-gray-400 block">좌측 행 라벨 (4행 · 줄바꿈 가능)</span>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                          {activeSlide.rowLabels.map((rl, rIdx) => (
                                            <textarea
                                              key={rIdx}
                                              rows={2}
                                              value={rl}
                                              onChange={(e) => updateSlide(s => {
                                                const nextLabels: [string, string, string, string] = [...s.rowLabels] as [string, string, string, string];
                                                nextLabels[rIdx] = e.target.value;
                                                return { ...s, rowLabels: nextLabels };
                                              })}
                                              className="w-full bg-white/5 border border-white/10 rounded p-1.5 text-[11px] font-bold text-white outline-none focus:border-brand-green resize-none"
                                            />
                                          ))}
                                        </div>
                                      </div>

                                      {/* Columns */}
                                      <div className="space-y-2 pt-2 border-t border-white/10">
                                        <span className="text-[10px] font-bold text-gray-400 block">설비 컬럼 데이터 ({activeSlide.columns.length}열)</span>
                                        {activeSlide.columns.map((col, cIdx) => (
                                          <div key={col.id || cIdx} className="p-2.5 rounded-lg bg-white/[0.03] border border-white/10 space-y-1.5">
                                            <span className="text-[10px] font-bold text-brand-green block">컬럼 {cIdx + 1}</span>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                              {activeSlide.rowLabels.map((rl, rIdx) => (
                                                <div key={rIdx} className="space-y-0.5">
                                                  <label className="text-[9px] text-gray-400 block truncate">{rl.replace(/\n/g, ' ')}</label>
                                                  <textarea
                                                    rows={2}
                                                    value={col.values[rIdx] || ''}
                                                    onChange={(e) => updateSlide(s => {
                                                      const nextCols = [...s.columns];
                                                      const nextVals: [string, string, string, string] = [...nextCols[cIdx].values] as [string, string, string, string];
                                                      nextVals[rIdx] = e.target.value;
                                                      nextCols[cIdx] = { ...nextCols[cIdx], values: nextVals };
                                                      return { ...s, columns: nextCols };
                                                    })}
                                                    className={`w-full bg-white/5 border border-white/10 rounded p-1.5 text-[11px] outline-none focus:border-brand-green resize-none ${
                                                      rIdx === 1 ? 'font-bold text-brand-green' : 'text-white'
                                                    }`}
                                                  />
                                                </div>
                                              ))}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  );
                                })()}
                              </div>
                            </div>
                          );
                        })()}

                        {/* 사업영역 정적 페이지 */}
                        {currentSubPath === 'about/business-area' && (
                          <div className="space-y-4">
                            {/* 사업영역 대표 히어로 배너 사진 업로드 */}
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-brand-green uppercase flex items-center gap-1.5">
                                  <ImageIcon size={14} />
                                  <span>사업영역 대표 비주얼 사진 (상단 21:9 와이드)</span>
                                </span>
                                <span className="text-[9px] text-gray-400">사용자 페이지 상단 와이드 화면에 노출됩니다</span>
                              </div>
                              <div className="flex flex-col sm:flex-row items-center gap-4">
                                <div className="w-full sm:w-44 aspect-[21/9] rounded-lg overflow-hidden bg-slate-900 border border-white/15 relative shrink-0">
                                  <img
                                    src={(staticContent || '').split('\n')[0]?.split('|')[1] || '/images/business_hero.jpg'}
                                    alt="Business Hero Banner Preview"
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="flex-1 space-y-2 w-full text-center sm:text-left">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <input
                                      type="file"
                                      accept="image/*"
                                      id="biz-hero-upload"
                                      className="hidden"
                                      disabled={uploadingHeroBanner}
                                      onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;
                                        setUploadingHeroBanner(true);
                                        try {
                                          const formData = new FormData();
                                          formData.append('file', file);
                                          const res = await fetch('/api/upload', { method: 'POST', body: formData });
                                          if (res.ok) {
                                            const data = await res.json();
                                            const lines = (staticContent || '').split('\n');
                                            const parts = (lines[0] || '').split('|');
                                            lines[0] = (parts[0] || '') + '|' + data.url;
                                            setStaticContent(lines.join('\n'));
                                          } else {
                                            alert('사진 업로드 실패');
                                          }
                                        } catch (err) {
                                          console.error(err);
                                          alert('업로드 중 오류 발생');
                                        } finally {
                                          setUploadingHeroBanner(false);
                                        }
                                      }}
                                    />
                                    <label
                                      htmlFor="biz-hero-upload"
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green hover:bg-brand-green-dark text-white rounded-lg text-xs font-bold cursor-pointer transition-colors"
                                    >
                                      <UploadCloud size={13} />
                                      <span>{uploadingHeroBanner ? '업로드 중...' : '대표 사진 업로드 / 변경'}</span>
                                    </label>
                                    {((staticContent || '').split('\n')[0]?.split('|')[1]) && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const lines = (staticContent || '').split('\n');
                                          const parts = (lines[0] || '').split('|');
                                          lines[0] = parts[0] || '';
                                          setStaticContent(lines.join('\n'));
                                        }}
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white/10 hover:bg-white/15 text-gray-300 rounded-lg text-[11px] font-medium transition-colors"
                                      >
                                        <RotateCcw size={12} />
                                        <span>기본 사진으로 복원</span>
                                      </button>
                                    )}
                                  </div>
                                  <p className="text-[9px] text-gray-400">
                                    권장 규격: 21:9 와이드 비율 (1920x820px 이상 고해상도)
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-gray-400 block">소개글 설명 (Intro)</label>
                              <textarea
                                value={((staticContent || '').split('\n')[0]?.split('|')[0] || '다산제약은 연구개발(R&D)부터 판매까지\n의약품 전 주기의 Key Value Chain 인프라를 구축하여\n고부가가치 사업 성장성을 확보하고 있습니다.').replace(/<br\s*\/?>/gi, '\n')}
                                onChange={(e) => {
                                  const lines = (staticContent || '').split('\n');
                                  const firstParts = (lines[0] || '').split('|');
                                  firstParts[0] = e.target.value.replace(/\n/g, '<br />');
                                  lines[0] = firstParts.join('|');
                                  setStaticContent(lines.join('\n'));
                                }}
                                className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3.5 text-xs md:text-sm text-white placeholder-gray-500 min-h-[85px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                placeholder="사업영역 메인 소개글을 입력하세요."
                              />
                            </div>
                            {[1, 2, 3, 4].map((idx) => {
                              const defaultItems = [
                                { title: '자사 완제의약품 사업', desc: '순환기, 호흡기, 비뇨기 중심의<br />우수한 제품 라인업 구축 및 생산·판매', image: '/images/business_hero1.jpg', link: '/business/finished/search' },
                                { title: '수탁 완제의약품(CMO) 사업', desc: '독자적인 제제기술 및 공정 최적화를 통한<br />전문의약품 수탁 생산', image: '/images/business_hero2.jpg', link: '/business/cdmo' },
                                { title: '의약품 핵심 원료 및 중간체 사업', desc: '의약품 핵심 원료 및 중간체 개발 및 특허 확보,<br />신규 합성 및 신규 수입 원료 DMF 등록 관리', image: '/images/business_hero3.jpg', link: '/business/api/raw' },
                                { title: '신약 및 신제형 개발, 임상연구', desc: '저분자 신약 및 혁신 치료제 발굴부터,<br />신제형 개발, 개량신약 및 임상시험 연구', image: '/images/business_hero4.jpg', link: '/rd/activities' }
                              ];
                              const defItem = defaultItems[idx - 1];
                              const line = (staticContent || '').split('\n')[idx] || '';
                              const lineParts = line.split('|');
                              const title = (lineParts[0] || defItem.title).replace(/^(\d+[\.\)]\s*)/, '').trim();
                              const rawDesc = lineParts[1] || defItem.desc;
                              const desc = rawDesc.replace(/<br\s*\/?>/gi, '\n');
                              return (
                                <div key={idx} className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                  <span className="text-[10px] font-bold text-brand-green uppercase">주요 사업 영역 #{idx}</span>
                                  <div className="space-y-1">
                                    <label className="text-[11px] text-gray-400 block">사업 제목</label>
                                    <input
                                      type="text"
                                      value={title}
                                      onChange={(e) => {
                                        const lines = (staticContent || '').split('\n');
                                        while (lines.length <= idx) {
                                          const d = defaultItems[lines.length - 1];
                                          lines.push(d ? `${d.title}|${d.desc}|${d.image}|${d.link}` : '');
                                        }
                                        const currentLineParts = (lines[idx] || '').split('|');
                                        currentLineParts[0] = e.target.value;
                                        if (!currentLineParts[1]) currentLineParts[1] = defItem.desc;
                                        if (!currentLineParts[2]) currentLineParts[2] = defItem.image;
                                        if (!currentLineParts[3]) currentLineParts[3] = defItem.link;
                                        lines[idx] = currentLineParts.join('|');
                                        setStaticContent(lines.join('\n'));
                                      }}
                                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                      placeholder="사업명을 입력하세요."
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[11px] text-gray-400 block">사업 설명</label>
                                    <textarea
                                      value={desc}
                                      onChange={(e) => {
                                        const lines = (staticContent || '').split('\n');
                                        while (lines.length <= idx) {
                                          const d = defaultItems[lines.length - 1];
                                          lines.push(d ? `${d.title}|${d.desc}|${d.image}|${d.link}` : '');
                                        }
                                        const currentLineParts = (lines[idx] || '').split('|');
                                        if (!currentLineParts[0]) currentLineParts[0] = defItem.title;
                                        currentLineParts[1] = e.target.value.replace(/\n/g, '<br />');
                                        if (!currentLineParts[2]) currentLineParts[2] = defItem.image;
                                        if (!currentLineParts[3]) currentLineParts[3] = defItem.link;
                                        lines[idx] = currentLineParts.join('|');
                                        setStaticContent(lines.join('\n'));
                                      }}
                                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none min-h-[60px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                      placeholder="상세 설명 내용을 입력하세요."
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* 연혁 정적 페이지 */}
                        {currentSubPath === 'about/history' && (
                          <div className="space-y-4">
                            {/* 연혁 대표 히어로 배너 사진 업로드 */}
                            <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-brand-green uppercase flex items-center gap-1.5">
                                  <ImageIcon size={14} />
                                  <span>연혁 대표 비주얼 사진 (상단 21:9 와이드)</span>
                                </span>
                                <span className="text-[9px] text-gray-400">사용자 페이지 상단 와이드 화면에 노출됩니다</span>
                              </div>
                              <div className="flex flex-col sm:flex-row items-center gap-4">
                                <div className="w-full sm:w-44 aspect-[21/9] rounded-lg overflow-hidden bg-slate-900 border border-white/15 relative shrink-0">
                                  <img
                                    src={(staticContent || '').split('\n')[0]?.split('|')[2] || '/history_hero_spiral.png'}
                                    alt="History Hero Banner Preview"
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="flex-1 space-y-2 w-full text-center sm:text-left">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <input
                                      type="file"
                                      accept="image/*"
                                      id="history-hero-upload"
                                      className="hidden"
                                      disabled={uploadingHeroBanner}
                                      onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;
                                        setUploadingHeroBanner(true);
                                        try {
                                          const formData = new FormData();
                                          formData.append('file', file);
                                          const res = await fetch('/api/upload', { method: 'POST', body: formData });
                                          if (res.ok) {
                                            const data = await res.json();
                                            const lines = (staticContent || '').split('\n');
                                            const parts = (lines[0] || '').split('|');
                                            while (parts.length < 2) parts.push('');
                                            parts[2] = data.url;
                                            lines[0] = parts.join('|');
                                            setStaticContent(lines.join('\n'));
                                          } else {
                                            alert('사진 업로드 실패');
                                          }
                                        } catch (err) {
                                          console.error(err);
                                          alert('업로드 중 오류 발생');
                                        } finally {
                                          setUploadingHeroBanner(false);
                                        }
                                      }}
                                    />
                                    <label
                                      htmlFor="history-hero-upload"
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-green hover:bg-brand-green-dark text-white rounded-lg text-xs font-bold cursor-pointer transition-colors"
                                    >
                                      <UploadCloud size={13} />
                                      <span>{uploadingHeroBanner ? '업로드 중...' : '대표 사진 업로드 / 변경'}</span>
                                    </label>
                                    {((staticContent || '').split('\n')[0]?.split('|')[2]) && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const lines = (staticContent || '').split('\n');
                                          const parts = (lines[0] || '').split('|');
                                          if (parts.length >= 3) {
                                            parts[2] = '';
                                            lines[0] = parts.join('|');
                                            setStaticContent(lines.join('\n'));
                                          }
                                        }}
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white/10 hover:bg-white/15 text-gray-300 rounded-lg text-[11px] font-medium transition-colors"
                                      >
                                        <RotateCcw size={12} />
                                        <span>기본 사진으로 복원</span>
                                      </button>
                                    )}
                                  </div>
                                  <p className="text-[9px] text-gray-400">
                                    권장 규격: 21:9 와이드 비율 (1920x820px 이상 고해상도)
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-gray-400 block">메인 타이틀 (Title)</label>
                              <input
                                type="text"
                                value={(staticContent || '').split('\n')[0]?.split('|')[0] || ''}
                                onChange={(e) => {
                                  const lines = (staticContent || '').split('\n');
                                  const parts = (lines[0] || '').split('|');
                                  parts[0] = e.target.value;
                                  if (parts.length < 2) parts.push('');
                                  lines[0] = parts.join('|');
                                  setStaticContent(lines.join('\n'));
                                }}
                                className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3.5 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                placeholder="예: 성장 연혁 (History)"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-gray-400 block">소개글 설명 (Intro)</label>
                              <div className="bg-white rounded-xl overflow-hidden text-gray-900">
                                <RichTextEditor
                                  value={(staticContent || '').split('\n')[0]?.split('|')[1] || ''}
                                  onChange={(val) => {
                                    const lines = (staticContent || '').split('\n');
                                    const parts = (lines[0] || '').split('|');
                                    const title = parts[0] || '';
                                    const heroUrl = parts[2] || '';
                                    lines[0] = heroUrl ? `${title}|${val}|${heroUrl}` : `${title}|${val}`;
                                    setStaticContent(lines.join('\n'));
                                  }}
                                />
                              </div>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-gray-400 block">연혁 상세 데이터 (ERA 및 YEAR)</label>
                              <textarea
                                value={(staticContent || '').split('\n').slice(1).join('\n')}
                                onChange={(e) => {
                                  const intro = (staticContent || '').split('\n')[0] || '';
                                  setStaticContent(intro + '\n' + e.target.value);
                                }}
                                className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3.5 text-xs text-gray-300 placeholder-gray-500 min-h-[350px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all font-mono"
                                placeholder="ERA:시대명|서브타이틀&#10;YEAR:연도|내용1<br />내용2"
                              />
                              <div className="flex items-center justify-between mt-1">
                                <p className="text-[10px] text-gray-400">
                                  <strong className="text-brand-green">ERA:2020 ~ Present|글로벌 도약과 기술 혁신</strong> 형식으로 시대를 구분하고,<br/>
                                  <strong className="text-brand-green">YEAR:2025년|프리IPO 유치 성공&lt;br /&gt;코스닥 상장 채비 완료</strong> 형식으로 연도별 내용을 입력하세요.
                                </p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const lines = (staticContent || '').split('\n');
                                    if (lines.length <= 1) return;
                                    const intro = lines[0] || '';
                                    const dataLines = lines.slice(1);
                                    
                                    const eras: { titleLine: string; yearStart: number; years: { line: string; yearNum: number }[] }[] = [];
                                    let currentEra: { titleLine: string; yearStart: number; years: { line: string; yearNum: number }[] } | null = null;
                                    
                                    for (let line of dataLines) {
                                      const trimmed = line.trim();
                                      if (!trimmed) continue;
                                      
                                      if (trimmed.startsWith('ERA:')) {
                                        const match = trimmed.match(/\d{4}/);
                                        const yearStart = match ? parseInt(match[0], 10) : 9999;
                                        currentEra = { titleLine: trimmed, yearStart, years: [] };
                                        eras.push(currentEra);
                                      } else if (trimmed.startsWith('YEAR:') && currentEra) {
                                        const match = trimmed.match(/\d{4}/);
                                        const yearNum = match ? parseInt(match[0], 10) : 9999;
                                        currentEra.years.push({ line: trimmed, yearNum });
                                      }
                                    }
                                    
                                    eras.sort((a, b) => a.yearStart - b.yearStart);
                                    eras.forEach(era => era.years.sort((a, b) => a.yearNum - b.yearNum));
                                    
                                    let newContent = intro;
                                    eras.forEach(era => {
                                      newContent += '\n' + era.titleLine;
                                      era.years.forEach(y => newContent += '\n' + y.line);
                                    });
                                    
                                    setStaticContent(newContent);
                                    alert('과거순(1996년~)으로 정렬되었습니다. 우측 상단의 저장 버튼을 눌러주세요.');
                                  }}
                                  className="text-[11px] bg-brand-green/20 text-brand-green hover:bg-brand-green hover:text-white px-3 py-1.5 rounded transition-colors"
                                >
                                  과거순(1996년~) 자동 정렬
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 인재상 정적 페이지 */}
                        {currentSubPath === 'contact/careers/talent' && (() => {
                          const talentData = parseTalentData(staticContent);
                          const updateTalent = (updater: (prev: TalentData) => TalentData) => {
                            const updated = updater(talentData);
                            setStaticContent(serializeTalentData(updated));
                          };

                          return (
                            <div className="space-y-6">
                              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                                <div>
                                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                    <Sparkles size={16} className="text-brand-green" />
                                    인재상 콘텐츠 설정
                                  </h3>
                                  <p className="text-[11px] text-gray-400 mt-0.5">
                                    철학 메시지와 D-A-S-A-N 5대 핵심 인재상을 실시간 편집합니다.
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setStaticContent(serializeTalentData(DEFAULT_TALENT_DATA))}
                                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
                                >
                                  <RotateCcw size={12} />
                                  기본값 복원
                                </button>
                              </div>

                              {/* 1. 경영 철학 및 인재 철학 소개 */}
                              <div className="space-y-4 bg-white/5 p-4 rounded-xl border border-white/10">
                                <h4 className="text-xs font-bold text-brand-green">1. 경영철학 & 인재상 철학 섹션</h4>
                                
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">메인 철학 타이틀 (Philosophy Title)</label>
                                  <input
                                    type="text"
                                    value={talentData.philosophyTitle}
                                    onChange={(e) => updateTalent(prev => ({ ...prev, philosophyTitle: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] transition-all font-medium"
                                    placeholder="좋은 의약품은 좋은 사람에게서 나옵니다"
                                  />
                                </div>

                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">철학 본문 소개문 - 문단 1 (창업이념 & 사람 중심 가치)</label>
                                  <textarea
                                    value={talentData.philosophyP1}
                                    onChange={(e) => updateTalent(prev => ({ ...prev, philosophyP1: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 min-h-[85px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all font-normal"
                                    placeholder="다산제약 창업이념 및 인재 철학 문단을 입력하세요."
                                  />
                                </div>

                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">철학 본문 소개문 - 문단 2 (비전 & 인재 영입 슬로건)</label>
                                  <textarea
                                    value={talentData.philosophyP2}
                                    onChange={(e) => updateTalent(prev => ({ ...prev, philosophyP2: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 min-h-[75px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all font-normal"
                                    placeholder="'Innovating Today for a Healthier Tomorrow' 등 인재 영입 메시지"
                                  />
                                </div>
                              </div>

                              {/* 2. D-A-S-A-N 5 Letters Items */}
                              <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-xs font-bold text-brand-green">2. 5대 핵심 인재상 (D · A · S · A · N)</h4>
                                  <span className="text-[10px] text-gray-400">우측 인터랙티브 다이어그램 실시간 연동</span>
                                </div>

                                {talentData.items.map((item, idx) => {
                                  const letterColors = [
                                    'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
                                    'text-teal-400 border-teal-500/30 bg-teal-500/10',
                                    'text-sky-400 border-sky-500/30 bg-sky-500/10',
                                    'text-indigo-400 border-indigo-500/30 bg-indigo-500/10',
                                    'text-purple-400 border-purple-500/30 bg-purple-500/10',
                                  ];
                                  const colorClass = letterColors[idx] || letterColors[0];

                                  return (
                                    <div key={idx} className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                      <div className="flex items-center gap-2">
                                        <span className={`w-6 h-6 rounded-md border flex items-center justify-center font-black text-xs ${colorClass}`}>
                                          {item.letter}
                                        </span>
                                        <span className="text-xs font-bold text-white">
                                          {item.letter} - {item.word}
                                        </span>
                                      </div>

                                      <div className="space-y-1">
                                        <label className="text-[11px] text-gray-400 block">키워드 영문명 (Keyword)</label>
                                        <input
                                          type="text"
                                          value={item.word}
                                          onChange={(e) => {
                                            const newWord = e.target.value;
                                            updateTalent(prev => {
                                              const newItems = [...prev.items];
                                              newItems[idx] = { ...newItems[idx], word: newWord };
                                              return { ...prev, items: newItems };
                                            });
                                          }}
                                          className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all font-medium"
                                          placeholder="키워드 입력 (예: Detail)"
                                        />
                                      </div>

                                      <div className="space-y-1">
                                        <label className="text-[11px] text-gray-400 block">상세 설명 (Description)</label>
                                        <textarea
                                          value={item.desc}
                                          onChange={(e) => {
                                            const newDesc = e.target.value;
                                            updateTalent(prev => {
                                              const newItems = [...prev.items];
                                              newItems[idx] = { ...newItems[idx], desc: newDesc };
                                              return { ...prev, items: newItems };
                                            });
                                          }}
                                          className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none min-h-[55px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all font-normal"
                                          placeholder="상세 설명 입력"
                                        />
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })()}

                        {/* 채용절차 정적 페이지 */}
                        {currentSubPath === 'contact/careers/process' && (() => {
                          const processData = parseCareerProcessData(staticContent);
                          const updateProcess = (updater: (prev: CareerProcessData) => CareerProcessData) => {
                            const updated = updater(processData);
                            setStaticContent(serializeCareerProcessData(updated));
                          };

                          return (
                            <div className="space-y-6">
                              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                                <div>
                                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                    <Sparkles size={16} className="text-brand-green" />
                                    채용 프로세스 설정 (6개 단계)
                                  </h3>
                                  <p className="text-[11px] text-gray-400 mt-0.5">
                                    서류 전형부터 최종 합격까지 6개 전형의 명칭, 부제 및 안내 설명을 편집합니다.
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setStaticContent(serializeCareerProcessData(DEFAULT_CAREER_PROCESS_DATA))}
                                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
                                >
                                  <RotateCcw size={12} />
                                  기본값 복원
                                </button>
                              </div>

                              {/* 1. 상단 안내 섹션 */}
                              <div className="space-y-4 bg-white/5 p-4 rounded-xl border border-white/10">
                                <h4 className="text-xs font-bold text-brand-green">1. 프로세스 안내문 (Header & Intro)</h4>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">메인 타이틀 (Main Title)</label>
                                  <input
                                    type="text"
                                    value={processData.mainTitle}
                                    onChange={(e) => updateProcess(prev => ({ ...prev, mainTitle: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] transition-all font-medium"
                                    placeholder="채용 프로세스 안내"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">소개글 설명 (Intro)</label>
                                  <textarea
                                    value={processData.intro}
                                    onChange={(e) => updateProcess(prev => ({ ...prev, intro: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 min-h-[75px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all font-normal"
                                    placeholder="채용 프로세스 메인 소개글을 입력하세요."
                                  />
                                </div>
                              </div>

                              {/* 2. 6개 단계 설정 */}
                              <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-xs font-bold text-brand-green">2. 채용 6개 단계별 설정</h4>
                                  <span className="text-[10px] text-gray-400">우측 교차 스쿼클 카드 실시간 연동</span>
                                </div>

                                {processData.steps.map((step, idx) => {
                                  const stepColors = [
                                    'text-sky-400 border-sky-500/30 bg-sky-500/10',
                                    'text-teal-400 border-teal-500/30 bg-teal-500/10',
                                    'text-indigo-400 border-indigo-500/30 bg-indigo-500/10',
                                    'text-purple-400 border-purple-500/30 bg-purple-500/10',
                                    'text-rose-400 border-rose-500/30 bg-rose-500/10',
                                    'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
                                  ];
                                  const colorClass = stepColors[idx] || stepColors[0];

                                  return (
                                    <div key={idx} className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                      <div className="flex items-center gap-2">
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-black border ${colorClass}`}>
                                          STEP {step.stepNumber}
                                        </span>
                                        <span className="text-xs font-bold text-white">
                                          {step.title}
                                        </span>
                                      </div>

                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                          <label className="text-[11px] text-gray-400 block">단계 명칭 (Title)</label>
                                          <input
                                            type="text"
                                            value={step.title}
                                            onChange={(e) => {
                                              const newTitle = e.target.value;
                                              updateProcess(prev => {
                                                const newSteps = [...prev.steps];
                                                newSteps[idx] = { ...newSteps[idx], title: newTitle };
                                                return { ...prev, steps: newSteps };
                                              });
                                            }}
                                            className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all font-medium"
                                            placeholder="예: 서류 전형"
                                          />
                                        </div>

                                        <div className="space-y-1">
                                          <label className="text-[11px] text-gray-400 block">부제 / 요약 (Subtitle)</label>
                                          <input
                                            type="text"
                                            value={step.subTitle}
                                            onChange={(e) => {
                                              const newSub = e.target.value;
                                              updateProcess(prev => {
                                                const newSteps = [...prev.steps];
                                                newSteps[idx] = { ...newSteps[idx], subTitle: newSub };
                                                return { ...prev, steps: newSteps };
                                              });
                                            }}
                                            className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all font-medium"
                                            placeholder="예: 기본 요건 및 직무 적합성 검토"
                                          />
                                        </div>
                                      </div>

                                      <div className="space-y-1">
                                        <label className="text-[11px] text-gray-400 block">단계 상세 설명 (Description)</label>
                                        <textarea
                                          value={step.desc}
                                          onChange={(e) => {
                                            const newDesc = e.target.value;
                                            updateProcess(prev => {
                                              const newSteps = [...prev.steps];
                                              newSteps[idx] = { ...newSteps[idx], desc: newDesc };
                                              return { ...prev, steps: newSteps };
                                            });
                                          }}
                                          className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none min-h-[60px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all font-normal"
                                          placeholder="단계 상세 설명을 입력하세요."
                                        />
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })()}
                        {/* Case ESG: 지속가능경영 (about/esg/ethics) */}
                        {currentSubPath === 'about/esg/ethics' && (() => {
                          const ethicsOverview = parseEsgEthicsOverviewData(staticContent);
                          const updateOverview = (updater: (prev: EsgEthicsOverviewData) => EsgEthicsOverviewData) => {
                            const next = updater(ethicsOverview);
                            setStaticContent(JSON.stringify(next, null, 2));
                          };

                          return (
                            <div className="space-y-6">
                              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                                <div>
                                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                    <Sparkles size={16} className="text-brand-green" />
                                    지속가능경영 콘텐츠 설정
                                  </h3>
                                  <p className="text-[11px] text-gray-400 mt-0.5">
                                    상단 대표 비주얼 및 배너 문구, ESG 영역별 실천 과제(E·S·G), 공인 인증 체계를 실시간 편집합니다.
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setStaticContent(JSON.stringify(DEFAULT_ESG_ETHICS_OVERVIEW_DATA, null, 2))}
                                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
                                >
                                  <RotateCcw size={12} />
                                  기본값 복원
                                </button>
                              </div>

                              {/* 1. 상단 대표 비주얼 사진 & 배너 문구 */}
                              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-4">
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-bold text-brand-green uppercase flex items-center gap-1.5">
                                    <ImageIcon size={14} />
                                    <span>1. 상단 대표 비주얼 사진 & 배너 문구</span>
                                  </span>
                                  <span className="text-[10px] text-gray-400">사용자 페이지 상단 21:9 와이드 영역에 노출됩니다</span>
                                </div>
                                <div className="flex flex-col sm:flex-row items-center gap-4">
                                  <div className="w-full sm:w-48 aspect-[21/9] rounded-lg overflow-hidden bg-slate-900 border border-white/15 relative shrink-0">
                                    <img
                                      src={ethicsOverview.imageUrl || '/images/ESG.jpg'}
                                      alt="ESG Hero Banner Preview"
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="flex-1 space-y-2 w-full text-center sm:text-left">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <input
                                        type="file"
                                        accept="image/*"
                                        id="esg-overview-hero-file"
                                        className="hidden"
                                        disabled={uploadingHeroBanner}
                                        onChange={async (e) => {
                                          const file = e.target.files?.[0];
                                          if (!file) return;
                                          setUploadingHeroBanner(true);
                                          try {
                                            const formData = new FormData();
                                            formData.append('file', file);
                                            const res = await fetch('/api/upload', { method: 'POST', body: formData });
                                            if (res.ok) {
                                              const data = await res.json();
                                              updateOverview(prev => ({ ...prev, imageUrl: data.url }));
                                            } else {
                                              alert('사진 업로드에 실패했습니다.');
                                            }
                                          } catch (err) {
                                            console.error(err);
                                            alert('업로드 중 오류가 발생했습니다.');
                                          } finally {
                                            setUploadingHeroBanner(false);
                                          }
                                        }}
                                      />
                                      <label
                                        htmlFor="esg-overview-hero-file"
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-brand-green hover:bg-brand-green-dark text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-sm"
                                      >
                                        <UploadCloud size={14} />
                                        <span>{uploadingHeroBanner ? '업로드 중...' : '대표 사진 업로드 / 변경'}</span>
                                      </label>
                                      {ethicsOverview.imageUrl && ethicsOverview.imageUrl !== '/images/ESG.jpg' && (
                                        <button
                                          type="button"
                                          onClick={() => updateOverview(prev => ({ ...prev, imageUrl: '/images/ESG.jpg' }))}
                                          className="inline-flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/15 text-gray-300 rounded-xl text-xs font-medium transition-colors"
                                        >
                                          <RotateCcw size={13} />
                                          <span>기본 사진으로 복원</span>
                                        </button>
                                      )}
                                    </div>
                                    <p className="text-[10px] text-gray-400">
                                      권장 규격: 21:9 와이드 비율 (1920x820px 이상 고해상도)
                                    </p>
                                  </div>
                                </div>
                                <div className="space-y-3 pt-2 border-t border-white/10">
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 block">상단 배너 메인 타이틀 (Hero Title)</label>
                                    <input
                                      type="text"
                                      value={ethicsOverview.heroTitle}
                                      onChange={(e) => updateOverview(prev => ({ ...prev, heroTitle: e.target.value }))}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] transition-all font-medium"
                                      placeholder="바른 경영으로 내일을 치유하는 다산제약의 약속"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 block">상단 배너 설명 문구 (Hero Description)</label>
                                    <textarea
                                      value={ethicsOverview.heroDesc}
                                      onChange={(e) => updateOverview(prev => ({ ...prev, heroDesc: e.target.value }))}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 min-h-[70px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                      placeholder="다산제약은 창업이념인 '애민(愛民)' 정신을 바탕으로..."
                                    />
                                  </div>
                                </div>
                              </div>

                              {/* 2. ESG 영역별 실천 과제 (E, S, G) */}
                              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-4">
                                <span className="text-xs font-bold text-brand-green block">2. ESG 영역별 실천 과제 섹션</span>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 block">섹션 타이틀</label>
                                    <input
                                      type="text"
                                      value={ethicsOverview.pillarSectionTitle}
                                      onChange={(e) => updateOverview(prev => ({ ...prev, pillarSectionTitle: e.target.value }))}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-2.5 text-xs text-white focus:border-brand-green"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 block">섹션 설명 문구</label>
                                    <input
                                      type="text"
                                      value={ethicsOverview.pillarSectionDesc}
                                      onChange={(e) => updateOverview(prev => ({ ...prev, pillarSectionDesc: e.target.value }))}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-2.5 text-xs text-white focus:border-brand-green"
                                    />
                                  </div>
                                </div>

                                <div className="space-y-4 pt-2 border-t border-white/10">
                                  {ethicsOverview.pillars.map((pillar, pIdx) => (
                                    <div key={pillar.id || pIdx} className="p-3.5 rounded-xl bg-black/20 border border-white/10 space-y-3">
                                      <span className="text-xs font-bold text-brand-green">{pillar.id} 영역: {pillar.title}</span>
                                      <div className="space-y-1">
                                        <label className="text-[10px] text-gray-400 block">카드 제목</label>
                                        <input
                                          type="text"
                                          value={pillar.title}
                                          onChange={(e) => updateOverview(prev => {
                                            const nextPillars = [...prev.pillars];
                                            nextPillars[pIdx] = { ...nextPillars[pIdx], title: e.target.value };
                                            return { ...prev, pillars: nextPillars };
                                          })}
                                          className="w-full bg-white/5 border border-white/10 rounded p-2 text-xs text-white outline-none focus:border-brand-green"
                                        />
                                      </div>
                                      <div className="space-y-1">
                                        <label className="text-[10px] text-gray-400 block">핵심 선언 인용문 (Quote)</label>
                                        <textarea
                                          value={pillar.quote}
                                          onChange={(e) => updateOverview(prev => {
                                            const nextPillars = [...prev.pillars];
                                            nextPillars[pIdx] = { ...nextPillars[pIdx], quote: e.target.value };
                                            return { ...prev, pillars: nextPillars };
                                          })}
                                          className="w-full bg-white/5 border border-white/10 rounded p-2 text-xs text-white outline-none focus:border-brand-green min-h-[55px]"
                                        />
                                      </div>
                                      <div className="space-y-2">
                                        <label className="text-[10px] font-bold text-gray-300 block">세부 실천 항목</label>
                                        {(pillar.bullets || []).map((b, bIdx) => (
                                          <div key={bIdx} className="grid grid-cols-1 md:grid-cols-3 gap-2 bg-white/5 p-2.5 rounded-lg border border-white/10">
                                            <div>
                                              <label className="text-[10px] text-gray-400 block">강조 키워드</label>
                                              <input
                                                type="text"
                                                value={b.bold}
                                                onChange={(e) => updateOverview(prev => {
                                                  const nextPillars = [...prev.pillars];
                                                  const nextBullets = [...(nextPillars[pIdx].bullets || [])];
                                                  nextBullets[bIdx] = { ...nextBullets[bIdx], bold: e.target.value };
                                                  nextPillars[pIdx] = { ...nextPillars[pIdx], bullets: nextBullets };
                                                  return { ...prev, pillars: nextPillars };
                                                })}
                                                className="w-full bg-black/30 border border-white/10 rounded p-1.5 text-xs font-bold text-white outline-none focus:border-brand-green"
                                              />
                                            </div>
                                            <div className="md:col-span-2">
                                              <label className="text-[10px] text-gray-400 block">상세 설명</label>
                                              <input
                                                type="text"
                                                value={b.text}
                                                onChange={(e) => updateOverview(prev => {
                                                  const nextPillars = [...prev.pillars];
                                                  const nextBullets = [...(nextPillars[pIdx].bullets || [])];
                                                  nextBullets[bIdx] = { ...nextBullets[bIdx], text: e.target.value };
                                                  nextPillars[pIdx] = { ...nextPillars[pIdx], bullets: nextBullets };
                                                  return { ...prev, pillars: nextPillars };
                                                })}
                                                className="w-full bg-black/30 border border-white/10 rounded p-1.5 text-xs text-gray-200 outline-none focus:border-brand-green"
                                              />
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* 3. 공인된 지속가능경영 표준 인증 (4 Cards) */}
                              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-4">
                                <span className="text-xs font-bold text-brand-green block">3. 공인된 지속가능경영 표준 인증 섹션</span>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 block">인증 섹션 타이틀</label>
                                    <input
                                      type="text"
                                      value={ethicsOverview.certSectionTitle}
                                      onChange={(e) => updateOverview(prev => ({ ...prev, certSectionTitle: e.target.value }))}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-2.5 text-xs text-white focus:border-brand-green"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[11px] font-bold text-gray-400 block">인증 섹션 설명 문구</label>
                                    <input
                                      type="text"
                                      value={ethicsOverview.certSectionDesc}
                                      onChange={(e) => updateOverview(prev => ({ ...prev, certSectionDesc: e.target.value }))}
                                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-2.5 text-xs text-white focus:border-brand-green"
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-white/10">
                                  {ethicsOverview.certs.map((cert, cIdx) => (
                                    <div key={cIdx} className="p-3 rounded-xl bg-black/20 border border-white/10 space-y-2">
                                      <div className="grid grid-cols-2 gap-2">
                                        <div>
                                          <label className="text-[10px] text-gray-400 block">인증 코드명</label>
                                          <input
                                            type="text"
                                            value={cert.code}
                                            onChange={(e) => updateOverview(prev => {
                                              const nextCerts = [...prev.certs];
                                              nextCerts[cIdx] = { ...nextCerts[cIdx], code: e.target.value };
                                              return { ...prev, certs: nextCerts };
                                            })}
                                            className="w-full bg-white/5 border border-white/10 rounded p-1.5 text-xs font-bold text-white outline-none focus:border-brand-green"
                                          />
                                        </div>
                                        <div>
                                          <label className="text-[10px] text-gray-400 block">인증 명칭</label>
                                          <input
                                            type="text"
                                            value={cert.subTitle}
                                            onChange={(e) => updateOverview(prev => {
                                              const nextCerts = [...prev.certs];
                                              nextCerts[cIdx] = { ...nextCerts[cIdx], subTitle: e.target.value };
                                              return { ...prev, certs: nextCerts };
                                            })}
                                            className="w-full bg-white/5 border border-white/10 rounded p-1.5 text-xs text-white outline-none focus:border-brand-green"
                                          />
                                        </div>
                                      </div>
                                      <div>
                                        <label className="text-[10px] text-gray-400 block">인증 설명</label>
                                        <textarea
                                          value={cert.desc}
                                          onChange={(e) => updateOverview(prev => {
                                            const nextCerts = [...prev.certs];
                                            nextCerts[cIdx] = { ...nextCerts[cIdx], desc: e.target.value };
                                            return { ...prev, certs: nextCerts };
                                          })}
                                          className="w-full bg-white/5 border border-white/10 rounded p-1.5 text-xs text-gray-200 outline-none focus:border-brand-green min-h-[48px]"
                                        />
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          );
                        })()}

                        {/* Case ESG: Environment, Safety, Anti-corruption */}
                        {(currentSubPath === 'about/esg/environment' || currentSubPath === 'about/esg/safety' || currentSubPath === 'about/esg/anti-corruption') && (() => {
                          const esgData = parseEsgData(staticContent, currentSubPath);
                          const defaultEsg = DEFAULT_ESG_DATA[currentSubPath] || DEFAULT_ESG_DATA['about/esg/environment'];

                          const updateEsg = (field: keyof EsgData, val: any) => {
                            const updated = { ...esgData, [field]: val };
                            setStaticContent(JSON.stringify(updated));
                          };

                          return (
                            <div className="space-y-6">
                              {/* 1. 상단 대표 히어로 배너 사진 업로드 */}
                              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-bold text-brand-green uppercase flex items-center gap-1.5">
                                    <ImageIcon size={14} />
                                    <span>대표 히어로 배너 사진</span>
                                  </span>
                                  <span className="text-[10px] text-gray-400">사용자 페이지 상단 21:9 와이드 영역에 노출됩니다</span>
                                </div>

                                <div className="flex flex-col sm:flex-row items-center gap-4">
                                  <div className="w-full sm:w-48 aspect-[21/9] rounded-lg overflow-hidden bg-slate-900 border border-white/15 relative shrink-0">
                                    <img 
                                      src={esgData.imageUrl || defaultEsg.imageUrl} 
                                      alt="ESG Banner Preview"
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="flex-1 space-y-2 w-full text-center sm:text-left">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <input 
                                        type="file" 
                                        accept="image/*" 
                                        id="esg-hero-file-input"
                                        className="hidden"
                                        disabled={uploadingHeroBanner}
                                        onChange={async (e) => {
                                          const file = e.target.files?.[0];
                                          if (!file) return;
                                          setUploadingHeroBanner(true);
                                          try {
                                            const formData = new FormData();
                                            formData.append('file', file);
                                            const res = await fetch('/api/upload', {
                                              method: 'POST',
                                              body: formData
                                            });
                                            if (res.ok) {
                                              const data = await res.json();
                                              updateEsg('imageUrl', data.url);
                                            } else {
                                              alert('사진 업로드에 실패했습니다.');
                                            }
                                          } catch (err) {
                                            console.error('ESG photo upload error:', err);
                                            alert('업로드 중 오류가 발생했습니다.');
                                          } finally {
                                            setUploadingHeroBanner(false);
                                          }
                                        }}
                                      />
                                      <label 
                                        htmlFor="esg-hero-file-input"
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-brand-green hover:bg-brand-green-dark text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-sm"
                                      >
                                        <UploadCloud size={14} />
                                        <span>{uploadingHeroBanner ? '업로드 중...' : '배너 사진 업로드 / 변경'}</span>
                                      </label>

                                      {esgData.imageUrl && esgData.imageUrl !== defaultEsg.imageUrl && (
                                        <button
                                          type="button"
                                          onClick={() => updateEsg('imageUrl', defaultEsg.imageUrl)}
                                          className="inline-flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/15 text-gray-300 rounded-xl text-xs font-medium transition-colors"
                                        >
                                          <RotateCcw size={13} />
                                          <span>기본 사진으로 복원</span>
                                        </button>
                                      )}
                                    </div>
                                    <p className="text-[10px] text-gray-400">
                                      권장 크기: 21:9 비율 (1920x820px 이상 고해상도 JPG/PNG/WebP)
                                    </p>
                                  </div>
                                </div>
                              </div>

                              {/* 1-B. 상단 배너 오버레이 문구 */}
                              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                <span className="text-[11px] font-bold text-brand-green block">상단 와이드 배너 오버레이 문구</span>
                                <div className="space-y-1">
                                  <label className="text-[10px] text-gray-400 block">배너 메인 타이틀 (Hero Title)</label>
                                  <input
                                    type="text"
                                    value={esgData.heroTitle || ''}
                                    onChange={(e) => updateEsg('heroTitle', e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] text-gray-400 block">배너 서브 설명 (Hero Subtitle)</label>
                                  <textarea
                                    value={esgData.heroSubtitle || ''}
                                    onChange={(e) => updateEsg('heroSubtitle', e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green min-h-[56px]"
                                  />
                                </div>
                              </div>

                              {/* 2. 타이틀 입력 */}
                              <div className="space-y-1">
                                <label className="text-[11px] font-bold text-gray-400 block">본문 카드 타이틀 (Title)</label>
                                <input
                                  type="text"
                                  value={esgData.title}
                                  onChange={(e) => updateEsg('title', e.target.value)}
                                  className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3.5 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                  placeholder="방침 및 선언문 제목"
                                />
                              </div>

                              {/* 3. 핵심 선언문 / 방침 설명 */}
                              <div className="space-y-1">
                                <label className="text-[11px] font-bold text-gray-400 block">핵심 선언문 / 기본 방침 (Statement)</label>
                                <textarea
                                  value={esgData.statement}
                                  onChange={(e) => updateEsg('statement', e.target.value)}
                                  className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3.5 text-xs md:text-sm text-white placeholder-gray-500 min-h-[90px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                  placeholder="핵심 방침 문구를 입력하세요."
                                />
                              </div>

                              {/* 4. 브릿지 문구 */}
                              <div className="space-y-1">
                                <label className="text-[11px] font-bold text-gray-400 block">실천 연결 문구 (Bridge Text)</label>
                                <input
                                  type="text"
                                  value={esgData.bridgeText || ''}
                                  onChange={(e) => updateEsg('bridgeText', e.target.value)}
                                  className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                  placeholder="예: 이를 위해 다음과 같은 사항을 적극 실천한다."
                                />
                              </div>

                              {/* 5. 실천 항목 목록 */}
                              <div className="space-y-3 pt-2 border-t border-white/10">
                                <div className="flex items-center justify-between">
                                  <label className="text-[11px] font-bold text-brand-green block">실천 수칙 / 원칙 항목 ({esgData.items.length}개)</label>
                                  <button
                                    type="button"
                                    onClick={() => updateEsg('items', [...esgData.items, '새로운 실천 항목을 입력하세요.'])}
                                    className="text-[11px] text-brand-green hover:underline flex items-center gap-1 font-bold"
                                  >
                                    <Plus size={13} />
                                    <span>항목 추가</span>
                                  </button>
                                </div>

                                <div className="space-y-2.5">
                                  {esgData.items.map((item: string, idx: number) => (
                                    <div key={idx} className="flex items-start gap-2 bg-white/5 p-2.5 rounded-xl border border-white/10">
                                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-1">
                                        {idx + 1}
                                      </span>
                                      <textarea
                                        value={item}
                                        onChange={(e) => {
                                          const newItems = [...esgData.items];
                                          newItems[idx] = e.target.value;
                                          updateEsg('items', newItems);
                                        }}
                                        className="flex-1 bg-transparent border-0 outline-none text-xs text-white placeholder-gray-500 min-h-[44px] resize-y p-1"
                                        placeholder={`항목 ${idx + 1} 내용`}
                                      />
                                      {esgData.items.length > 1 && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const newItems = esgData.items.filter((_: string, i: number) => i !== idx);
                                            updateEsg('items', newItems);
                                          }}
                                          className="text-gray-400 hover:text-red-400 p-1 transition-colors shrink-0"
                                        >
                                          <Trash2 size={13} />
                                        </button>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* 6. 공표일자 및 서명인 정보 */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">제정/개정 일자</label>
                                  <input
                                    type="text"
                                    value={esgData.date}
                                    onChange={(e) => updateEsg('date', e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="2025년 10월 20일"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">대표이사 성명</label>
                                  <input
                                    type="text"
                                    value={esgData.signerName}
                                    onChange={(e) => updateEsg('signerName', e.target.value)}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green focus:bg-white/[0.07] transition-all"
                                    placeholder="류 형 선"
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })()}

                        {/* Case ESG: Code of Ethics (윤리강령) */}
                        {currentSubPath === 'about/esg/code-of-ethics' && (() => {
                          const ethicsData = parseCodeOfEthicsData(staticContent);
                          const updateEthics = (updater: (prev: CodeOfEthicsData) => CodeOfEthicsData) => {
                            const next = updater(ethicsData);
                            setStaticContent(JSON.stringify(next, null, 2));
                          };

                          return (
                            <div className="space-y-6">
                              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                                <div>
                                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                    <Sparkles size={16} className="text-brand-green" />
                                    윤리강령 콘텐츠 설정
                                  </h3>
                                  <p className="text-[11px] text-gray-400 mt-0.5">
                                    상단 대표 배너, 서문 문단, 5대 윤리강령 원칙 및 서명란을 실시간 편집합니다.
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setStaticContent(JSON.stringify(DEFAULT_CODE_OF_ETHICS_DATA, null, 2))}
                                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
                                >
                                  <RotateCcw size={12} />
                                  기본값 복원
                                </button>
                              </div>

                              {/* 1. 상단 대표 히어로 배너 사진 업로드 */}
                              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                <div className="flex items-center justify-between">
                                  <span className="text-[11px] font-bold text-brand-green uppercase flex items-center gap-1.5">
                                    <ImageIcon size={14} />
                                    <span>윤리강령 대표 비주얼 사진 (상단 21:9 와이드)</span>
                                  </span>
                                  <span className="text-[10px] text-gray-400">사용자 페이지 상단 21:9 와이드 영역에 노출됩니다</span>
                                </div>
                                <div className="flex flex-col sm:flex-row items-center gap-4">
                                  <div className="w-full sm:w-48 aspect-[21/9] rounded-lg overflow-hidden bg-slate-900 border border-white/15 relative shrink-0">
                                    <img
                                      src={ethicsData.imageUrl || '/images/ethics_banner.jpg'}
                                      alt="Code of Ethics Banner Preview"
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="flex-1 space-y-2 w-full text-center sm:text-left">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <input
                                        type="file"
                                        accept="image/*"
                                        id="ethics-code-hero-file"
                                        className="hidden"
                                        disabled={uploadingHeroBanner}
                                        onChange={async (e) => {
                                          const file = e.target.files?.[0];
                                          if (!file) return;
                                          setUploadingHeroBanner(true);
                                          try {
                                            const formData = new FormData();
                                            formData.append('file', file);
                                            const res = await fetch('/api/upload', { method: 'POST', body: formData });
                                            if (res.ok) {
                                              const data = await res.json();
                                              updateEthics(prev => ({ ...prev, imageUrl: data.url }));
                                            } else {
                                              alert('사진 업로드에 실패했습니다.');
                                            }
                                          } catch (err) {
                                            console.error(err);
                                            alert('업로드 중 오류가 발생했습니다.');
                                          } finally {
                                            setUploadingHeroBanner(false);
                                          }
                                        }}
                                      />
                                      <label
                                        htmlFor="ethics-code-hero-file"
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-brand-green hover:bg-brand-green-dark text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shadow-sm"
                                      >
                                        <UploadCloud size={14} />
                                        <span>{uploadingHeroBanner ? '업로드 중...' : '배너 사진 업로드 / 변경'}</span>
                                      </label>
                                      {ethicsData.imageUrl && ethicsData.imageUrl !== '/images/ethics_banner.jpg' && (
                                        <button
                                          type="button"
                                          onClick={() => updateEthics(prev => ({ ...prev, imageUrl: '/images/ethics_banner.jpg' }))}
                                          className="inline-flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/15 text-gray-300 rounded-xl text-xs font-medium transition-colors"
                                        >
                                          <RotateCcw size={13} />
                                          <span>기본 사진으로 복원</span>
                                        </button>
                                      )}
                                    </div>
                                    <p className="text-[10px] text-gray-400">
                                      권장 크기: 21:9 비율 (1920x820px 이상 고해상도 JPG/PNG/WebP)
                                    </p>
                                  </div>
                                </div>
                              </div>

                              {/* 1-B. 상단 배너 오버레이 문구 */}
                              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                <span className="text-xs font-bold text-brand-green block">상단 와이드 배너 오버레이 문구</span>
                                <div className="space-y-1">
                                  <label className="text-[10px] text-gray-400 block">배너 메인 타이틀 (Hero Title)</label>
                                  <input
                                    type="text"
                                    value={ethicsData.heroTitle || ''}
                                    onChange={(e) => updateEthics(prev => ({ ...prev, heroTitle: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] text-gray-400 block">배너 서브 설명 (Hero Subtitle)</label>
                                  <textarea
                                    value={ethicsData.heroSubtitle || ''}
                                    onChange={(e) => updateEthics(prev => ({ ...prev, heroSubtitle: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green min-h-[56px]"
                                  />
                                </div>
                              </div>

                              {/* 2. 서문 문단 (Intro Paragraphs) */}
                              <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                <span className="text-xs font-bold text-brand-green block">윤리강령 서문 ({ethicsData.introParas.length}개 문단)</span>
                                {ethicsData.introParas.map((para, pIdx) => (
                                  <div key={pIdx} className="space-y-1">
                                    <label className="text-[10px] text-gray-400 block">서문 문단 {pIdx + 1}</label>
                                    <textarea
                                      value={para}
                                      onChange={(e) => {
                                        const nextParas = [...ethicsData.introParas];
                                        nextParas[pIdx] = e.target.value;
                                        updateEthics(prev => ({ ...prev, introParas: nextParas }));
                                      }}
                                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green min-h-[60px] leading-relaxed resize-y"
                                    />
                                  </div>
                                ))}
                              </div>

                              {/* 3. 5대 윤리강령 원칙 */}
                              <div className="space-y-4">
                                <span className="text-xs font-bold text-brand-green block">5대 핵심 원칙 및 세부 지침</span>
                                {ethicsData.sections.map((sec, sIdx) => (
                                  <div key={sIdx} className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
                                    <div className="flex items-center gap-2">
                                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                                        {sIdx + 1}
                                      </span>
                                      <input
                                        type="text"
                                        value={sec.title}
                                        onChange={(e) => {
                                          const nextSecs = [...ethicsData.sections];
                                          nextSecs[sIdx] = { ...sec, title: e.target.value };
                                          updateEthics(prev => ({ ...prev, sections: nextSecs }));
                                        }}
                                        className="flex-1 bg-white/5 border border-white/10 rounded-lg p-2 text-xs text-white font-bold outline-none focus:border-brand-green"
                                        placeholder={`원칙 ${sIdx + 1} 제목`}
                                      />
                                    </div>
                                    <div className="space-y-2 pl-7">
                                      {sec.bullets.map((b, bIdx) => (
                                        <div key={bIdx} className="flex items-start gap-2">
                                          <span className="text-gray-400 font-bold text-xs mt-1.5">•</span>
                                          <textarea
                                            value={b}
                                            onChange={(e) => {
                                              const nextSecs = [...ethicsData.sections];
                                              const nextBullets = [...sec.bullets];
                                              nextBullets[bIdx] = e.target.value;
                                              nextSecs[sIdx] = { ...sec, bullets: nextBullets };
                                              updateEthics(prev => ({ ...prev, sections: nextSecs }));
                                            }}
                                            className="flex-1 bg-black/20 border border-white/10 rounded-lg p-2 text-xs text-gray-200 outline-none focus:border-brand-green min-h-[48px] resize-y"
                                          />
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {/* 4. 공표일자 및 서명인 정보 */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">제정/개정 일자</label>
                                  <input
                                    type="text"
                                    value={ethicsData.date}
                                    onChange={(e) => updateEthics(prev => ({ ...prev, date: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[11px] font-bold text-gray-400 block">대표이사 성명</label>
                                  <input
                                    type="text"
                                    value={ethicsData.signerName}
                                    onChange={(e) => updateEthics(prev => ({ ...prev, signerName: e.target.value }))}
                                    className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white outline-none focus:border-brand-green"
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Right: Live Preview Panel */}
                    {previewWidthMode !== 'hidden' && (
                    <div className={`${
                      previewWidthMode === 'expanded' 
                        ? 'lg:col-span-8 2xl:col-span-9' 
                        : previewWidthMode === 'normal' 
                        ? 'lg:col-span-6 2xl:col-span-6' 
                        : 'lg:col-span-7 2xl:col-span-8'
                    } bg-[#0a1120]/65 border border-white/10 rounded-2xl p-5 md:p-6 shadow-2xl backdrop-blur-md space-y-4 text-white transition-all duration-300 min-w-0`}>
                      <div className="flex flex-wrap items-center justify-between pb-2 border-b border-white/10 gap-2">
                        <div className="flex items-center space-x-2">
                          <h3 className="text-sm font-extrabold text-white">실시간 미리보기</h3>
                          <span className="text-[10px] font-semibold text-brand-green bg-brand-green/10 px-2 py-0.5 rounded-full border border-brand-green/20">
                            {previewWidthMode === 'wide' ? '가로 확장 (4:8)' : previewWidthMode === 'expanded' ? '최대 확장 (3:9)' : '기본 (5:5)'}
                          </span>
                        </div>

                        {/* Width Ratio Selector Controls */}
                        <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10 text-xs">
                          <span className="text-gray-400 text-[10px] px-1 font-bold">가로폭:</span>
                          <button
                            type="button"
                            onClick={() => handleSetPreviewWidthMode('normal')}
                            className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                              previewWidthMode === 'normal'
                                ? 'bg-brand-green text-gray-950 shadow-md font-extrabold'
                                : 'text-gray-400 hover:text-white hover:bg-white/10'
                            }`}
                            title="기본 5:5 분할"
                          >
                            기본 (5:5)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSetPreviewWidthMode('wide')}
                            className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                              previewWidthMode === 'wide'
                                ? 'bg-brand-green text-gray-950 shadow-md font-extrabold'
                                : 'text-gray-400 hover:text-white hover:bg-white/10'
                            }`}
                            title="미리보기 넓게 (4:8 분할)"
                          >
                            넓게 (추천)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSetPreviewWidthMode('expanded')}
                            className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                              previewWidthMode === 'expanded'
                                ? 'bg-brand-green text-gray-950 shadow-md font-extrabold'
                                : 'text-gray-400 hover:text-white hover:bg-white/10'
                            }`}
                            title="미리보기 최대 (3:9 분할)"
                          >
                            최대 (3:9)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSetPreviewWidthMode('hidden')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer text-gray-400 hover:text-white hover:bg-white/10"
                            title="미리보기 숨기고 에디터 전체 화면으로 보기"
                          >
                            <EyeOff size={11} />
                            <span>숨김</span>
                          </button>
                        </div>
                      </div>
                      <div className="border border-dashed border-white/15 rounded-lg p-5 bg-white/[0.02] min-h-[300px]">
                        <h4 className="text-sm font-bold text-brand-green tracking-tight mb-4 flex items-center space-x-1.5">
                          <CheckCircle2 size={16} />
                          <span>미리보기 화면 (사용자 페이지 노출 예시)</span>
                        </h4>
                        
                        {/* 1. CEO Greeting */}
                        {currentSubPath === 'about/greeting' ? (
                          <div className="bg-white p-5 sm:p-7 rounded-2xl text-gray-800 shadow-sm border border-gray-150">
                            {(() => {
                              const data = parseGreetingData(staticContent);
                              return (
                                <div className="space-y-6">
                                  {/* Header Title */}
                                  <div className="pb-3 border-b border-gray-100 flex items-center justify-between">
                                    <h3 className="text-base sm:text-lg font-black text-gray-900 tracking-tight">
                                      {data.title || 'CEO 메시지'}
                                    </h3>
                                    <span className="text-[10px] font-semibold text-brand-green bg-brand-green/10 px-2.5 py-0.5 rounded-full">
                                      실시간 미리보기
                                    </span>
                                  </div>

                                  {/* 2-Column Responsive Layout matching user page */}
                                  <div className="flex flex-col xl:flex-row gap-6 items-start">
                                    {/* Left Column: Prominent Factory Photo with Soft White Feathered Vignette */}
                                    <div className="w-full max-w-[210px] xl:w-[205px] shrink-0">
                                      <div className="relative aspect-[5/6] w-full bg-white overflow-hidden">
                                        <img 
                                          src={data.imageUrl || '/images/greeting_factory.jpg'} 
                                          alt="다산제약 사옥 및 생산시설 전경" 
                                          className="w-full h-full object-cover object-center"
                                        />
                                        <div
                                          aria-hidden="true"
                                          className="pointer-events-none absolute -inset-1"
                                          style={{
                                            boxShadow:
                                              'inset 0 0 12px 7px #ffffff, inset 0 0 24px 12px rgba(255,255,255,0.92), inset 0 0 40px 14px rgba(255,255,255,0.48)',
                                            background:
                                              'radial-gradient(ellipse 74% 76% at 50% 50%, rgba(255,255,255,0) 54%, rgba(255,255,255,0.18) 72%, rgba(255,255,255,0.72) 88%, #ffffff 98%)',
                                          }}
                                        />
                                      </div>
                                    </div>

                                    {/* Right Column: Greeting Text */}
                                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                                      <div>
                                        {/* Slogan Banner with Green Left Border */}
                                        {data.slogan && (
                                          <div className="border-l-4 border-brand-green pl-3.5 py-0.5 mb-5">
                                            <h4 className="text-sm sm:text-base font-black text-gray-900 tracking-tight leading-snug break-keep">
                                              {data.slogan}
                                            </h4>
                                          </div>
                                        )}

                                        {/* Paragraphs with identical font-weight & line-height to user page */}
                                        <div className="space-y-4 text-gray-700 text-xs sm:text-[13px] leading-[1.95] tracking-normal font-normal break-keep">
                                          {data.greeting && (
                                            <p className="font-semibold text-gray-900 text-xs sm:text-sm leading-relaxed mb-4">
                                              {data.greeting}
                                            </p>
                                          )}
                                          {data.body && (data.body.includes('<p') || data.body.includes('<h') || data.body.includes('<br')) ? (
                                            <div 
                                              className="space-y-4 [&_p]:leading-[1.95] [&_p]:text-gray-700 [&_strong]:font-bold [&_strong]:text-gray-900 [&_h4]:font-bold [&_h4]:text-sm [&_h4]:text-gray-900" 
                                              dangerouslySetInnerHTML={{ __html: sanitizeHtml(data.body) }} 
                                            />
                                          ) : (
                                            <div className="space-y-4">
                                              {(data.body || '').split('\n\n').map((para: string, i: number) => (
                                                <p key={i} className="whitespace-pre-line leading-[1.95]">{para}</p>
                                              ))}
                                            </div>
                                          )}
                                        </div>
                                      </div>

                                      {/* CEO Signature Block */}
                                      <div className="mt-8 pt-4 border-t border-gray-100 flex justify-end items-end">
                                        <div className="flex items-end gap-2.5">
                                          <span className="text-gray-500 font-medium text-xs pb-1">
                                            {data.signerTitle || '대표이사'}
                                          </span>
                                          <span className="text-gray-900 font-bold text-xl sm:text-2xl tracking-[0.18em] font-serif">
                                            {data.signerName || '류 형 선'}
                                          </span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        ) : currentSubPath === 'about/business-area' ? (
                          /* 2. Business Area */
                          <div className="bg-white p-5 sm:p-7 rounded-2xl text-gray-800 shadow-sm border border-gray-150 font-pretendard">
                            {(() => {
                              const lines = (staticContent || '').split('\n');
                              const introParts = (lines[0] || '').split('|');
                              const defaultIntro = '다산제약은 연구개발(R&D)부터 판매까지<br />의약품 전 주기의 Key Value Chain 인프라를 구축하여<br />고부가가치 사업 성장성을 확보하고 있습니다.';
                              let intro = (introParts[0] || '').trim() || defaultIntro;
                              if (intro === '연구개발(R&D)부터 판매까지 의약품 전 주기의 Key Value Chain 인프라를 구축하여 고부가가치 사업 성장성을 확보하고 있습니다') {
                                intro = defaultIntro;
                              }
                              const introLines = intro.split(/<br\s*\/?>|\n/).filter(Boolean);
                              const heroImg = introParts[1] || '/images/business_hero.jpg';

                              const defaultCards = [
                                { title: '자사 완제의약품 사업', desc: '순환기, 호흡기, 비뇨기 중심의<br />우수한 제품 라인업 구축 및 생산·판매', image: '/images/business_hero1.jpg' },
                                { title: '수탁 완제의약품(CMO) 사업', desc: '독자적인 제제기술 및 공정 최적화를 통한<br />전문의약품 수탁 생산', image: '/images/business_hero2.jpg' },
                                { title: '의약품 핵심 원료 및 중간체 사업', desc: '의약품 핵심 원료 및 중간체 개발 및 특허 확보,<br />신규 합성 및 신규 수입 원료 DMF 등록 관리', image: '/images/business_hero3.jpg' },
                                { title: '신약 및 신제형 개발, 임상연구', desc: '저분자 신약 및 혁신 치료제 발굴부터,<br />신제형 개발, 개량신약 및 임상시험 연구', image: '/images/business_hero4.jpg' }
                              ];

                              const cards = [1, 2, 3, 4].map((cardIdx) => {
                                const line = lines[cardIdx] || '';
                                const parts = line.split('|');
                                const defaultItem = defaultCards[cardIdx - 1];
                                return {
                                  title: parts[0] ? parts[0].replace(/^(\d+[\.\)]\s*)/, '').trim() : defaultItem.title,
                                  desc: parts[1] || defaultItem.desc,
                                  image: parts[2] || defaultItem.image
                                };
                              });

                              return (
                                <div className="space-y-6">
                                  {/* Top Hero Banner Mockup (좌측 다크 → 중앙 점진적 밝아짐 → 우측 원본 사진 자연 블렌딩) */}
                                  <div
                                    className="relative aspect-[21/9] rounded-2xl overflow-hidden shadow-md"
                                    style={{
                                      background:
                                        'linear-gradient(90deg, #111b28 0%, #162130 22%, #243040 34%, #45505e 44%, #747d88 52%, #a2a9b0 59%, #c0c4c8 66%)',
                                    }}
                                  >
                                    <div
                                      className="absolute inset-y-0 right-0 w-[56%]"
                                      style={{
                                        WebkitMaskImage:
                                          'linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.08) 6%, rgba(0, 0, 0, 0.32) 14%, rgba(0, 0, 0, 0.68) 23%, rgba(0, 0, 0, 0.92) 31%, #000000 38%, #000000 100%)',
                                        maskImage:
                                          'linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.08) 6%, rgba(0, 0, 0, 0.32) 14%, rgba(0, 0, 0, 0.68) 23%, rgba(0, 0, 0, 0.92) 31%, #000000 38%, #000000 100%)',
                                      }}
                                    >
                                      <img src={heroImg} alt="Business Hero" className="w-full h-full object-cover object-[35%_32%]" />
                                    </div>
                                    <div className="absolute inset-0 z-10 flex items-center justify-start px-5 sm:px-7 py-4">
                                      <div className="max-w-full text-left">
                                        <h2 className="text-xs sm:text-sm md:text-[15px] lg:text-base font-pretendard font-normal text-white leading-snug tracking-tight break-keep drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)] space-y-1 sm:space-y-1.5">
                                          {introLines.map((line, lIdx) => {
                                            if (line.includes('Key Value Chain')) {
                                              const [before, after] = line.split('Key Value Chain');
                                              return (
                                                <span key={lIdx} className="block sm:whitespace-nowrap">
                                                  {before}<span className="text-[#47cc73] font-normal">Key Value Chain</span>{after}
                                                </span>
                                              );
                                            }
                                            return (
                                              <span key={lIdx} className="block sm:whitespace-nowrap">{line}</span>
                                            );
                                          })}
                                        </h2>
                                      </div>
                                    </div>
                                  </div>

                                  {/* 주요 사업 영역 섹션 (사용자 페이지와 동일하게 히어로 배너 하단에 제목 및 4열 카드 배치) */}
                                  <div className="pt-2">
                                    <div className="pb-3 mb-5 border-b border-gray-100 flex items-center justify-between">
                                      <h3 className="text-base sm:text-lg md:text-xl font-black text-gray-900 tracking-tight">주요 사업 영역 (Core Business)</h3>
                                      <span className="text-[10px] font-semibold text-brand-green bg-brand-green/10 px-2.5 py-0.5 rounded-full">
                                        실시간 미리보기
                                      </span>
                                    </div>

                                    {/* 4 Business Cards (4-Column Grid & Frosted Glass Hover Caption matching User Page) */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                      {cards.map((card, idx) => (
                                        <div key={idx} className="group relative aspect-[4/3] rounded-[18px] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 bg-slate-100 border border-gray-100 cursor-pointer w-full h-full">
                                          <img
                                            src={card.image}
                                            alt={card.title}
                                            className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105 brightness-[1.18] contrast-[1.03]"
                                          />
                                          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />

                                          {/* Frosted Glass Floating Caption Overlay */}
                                          <div className="absolute inset-x-2 bottom-2 px-2.5 py-1.5 rounded-xl bg-black/45 backdrop-blur-md border border-white/25 text-white transition-all duration-400 group-hover:-translate-y-1 group-hover:bg-black/60 shadow-lg">
                                            <h5 className="text-[11px] sm:text-xs font-extrabold leading-snug tracking-tight text-white drop-shadow-md break-keep">
                                              {card.title}
                                            </h5>
                                            <p className="text-[10px] text-white/95 font-medium drop-shadow-xs max-h-0 opacity-0 group-hover:max-h-40 group-hover:opacity-100 group-hover:mt-1.5 transition-all duration-500 ease-out overflow-hidden leading-relaxed break-keep">
                                              {card.desc.split(/<br\s*\/?>|\n|\\n/).map((line, lIdx) => (
                                                <span key={lIdx} className="block whitespace-normal">
                                                  {line.trim()}
                                                </span>
                                              ))}
                                            </p>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        ) : currentSubPath === 'about/intro' ? (
                          /* 3. Company Intro: Matches User Page 100% (Top Slogan + Video Banner + Intro Summary + 4대 경영 철학 Graphic) */
                          <div className="bg-white p-5 sm:p-7 rounded-2xl text-gray-800 shadow-sm border border-gray-150 font-pretendard">
                            {(() => {
                              const parts = (staticContent || '').split('|');
                              const title = (parts[0] || '인류의 건강을 위한 혁신, 다산제약').replace(/^[1-9]\.\s?/, '').trim();
                              let body = parts.slice(1).join('|') || '(입력된 문구가 여기에 표시됩니다)';

                              // Strip redundant '4대 경영 철학' line so it matches the User Page where PhilosophyGraphic renders it
                              body = body.replace(
                                /(?:<p[^>]*>)?\s*(?:<strong[^>]*>|<b>|<span[^>]*>)?\s*(4대 경영 철학)\s*(?:<\/strong>|<\/b>|<\/span>)?\s*(?:<\/p>)?/g,
                                ''
                              );
                              body = body.replace(
                                /(?:<strong[^>]*>|<b>|<span[^>]*>)?\s*(다산\(茶山\)의 정신으로.*?다산제약)\s*(?:<\/strong>|<\/b>|<\/span>)?/g,
                                '<span class="block text-sm sm:text-base font-bold text-gray-900 mt-5 mb-2 w-full">다산(茶山)의 정신으로 인류의 건강한 내일을 여는 다산제약</span>'
                              );

                              return (
                                <div className="space-y-6">
                                  {/* Top Slogan */}
                                  <div className="text-center py-2 border-b border-gray-100">
                                    <p className="text-sm sm:text-base font-medium text-gray-700 leading-snug">
                                      우리는 <strong className="font-extrabold text-gray-950">생명연장</strong>이라는 고귀한 사명을 바탕으로 인류가 <strong className="font-extrabold text-gray-950">행복한 세상</strong>을 만든다.
                                    </p>
                                  </div>

                                  {/* Video Banner matching ScrollVideo on User Page */}
                                  <div className="relative aspect-[21/9] rounded-xl overflow-hidden shadow-sm bg-slate-900">
                                    <video
                                      src="/videos/dasan_intro.mp4"
                                      autoPlay
                                      muted
                                      loop
                                      playsInline
                                      className="w-full h-full object-cover"
                                    />
                                  </div>

                                  {/* Title */}
                                  <div className="pb-3 border-b border-gray-200 flex items-center justify-between">
                                    <h4 className="text-base sm:text-lg md:text-xl font-black text-gray-900 tracking-tight leading-snug">
                                      {title}
                                    </h4>
                                    <span className="text-[10px] font-semibold text-brand-green bg-brand-green/10 px-2.5 py-0.5 rounded-full shrink-0">
                                      실시간 미리보기
                                    </span>
                                  </div>

                                  {/* Body with exact user page typography */}
                                  <div className="text-gray-600 text-xs sm:text-[13.5px] leading-[1.85] font-normal break-keep">
                                    {(body.includes('<p') || body.includes('<h') || body.includes('<br')) ? (
                                      <div 
                                        className="space-y-3 [&_p]:leading-[1.85] [&_p]:text-gray-600 [&_strong]:font-bold [&_strong]:text-gray-900 [&_h3]:font-black [&_h3]:text-gray-900 [&_h3]:text-sm [&_h4]:font-bold [&_h4]:text-gray-900"
                                        dangerouslySetInnerHTML={{ __html: sanitizeHtml(body) }}
                                      />
                                    ) : (
                                      <div className="space-y-3">
                                        {body.split('\n\n').map((para, pIdx) => (
                                          <p key={pIdx} className="whitespace-pre-line leading-[1.85]">{para}</p>
                                        ))}
                                      </div>
                                    )}
                                  </div>

                                  {/* 4대 경영 철학 Graphic matching User Page */}
                                  <div className="w-full pt-2">
                                    <PhilosophyGraphic />
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        ) : currentSubPath === 'about/history' ? (
                          /* 9. History: Matches User Page 100% (21:9 Spiral Hero + Header + HistoryAccordion) */
                          <div className="bg-white p-5 sm:p-7 rounded-2xl text-gray-800 shadow-sm border border-gray-150">
                            {(() => {
                              const lines = (staticContent || '').split('\n');
                              const introLine = lines[0] || '';
                              const parts = introLine.split('|');
                              const historyTitle = parts[0] || '성장 연혁 (History)';
                              const historyIntro = parts[1] || '원천기술 확보에서 글로벌 고성장·고수익 창출 기업으로 도약해 온 다산제약의 발자취입니다.';
                              const historyHero = (parts[2] && (parts[2].trim().startsWith('/') || parts[2].trim().startsWith('http')))
                                ? parts[2].trim()
                                : '/history_hero_spiral.png';

                              const eras: { eraTitle: string; eraSubtitle: string; events: { year: string; details: string[] }[] }[] = [];
                              let currentEra: { eraTitle: string; eraSubtitle: string; events: { year: string; details: string[] }[] } | null = null;

                              for (let i = 1; i < lines.length; i++) {
                                const line = lines[i].trim();
                                if (!line) continue;
                                if (line.startsWith('ERA:')) {
                                  const eraStr = line.substring(4);
                                  const [eraTitle, eraSubtitle] = eraStr.split('|');
                                  currentEra = { eraTitle: eraTitle || '', eraSubtitle: eraSubtitle || '', events: [] };
                                  eras.push(currentEra);
                                } else if (line.startsWith('YEAR:') && currentEra) {
                                  const yearStr = line.substring(5);
                                  const [yearLabel, detailsStr] = yearStr.split('|');
                                  const details = detailsStr ? detailsStr.split(/<br\s*\/?>/).map(s => s.trim()).filter(Boolean) : [];
                                  currentEra.events.push({ year: yearLabel || '', details });
                                }
                              }

                              const displayEras = eras.length > 0 ? eras : [
                                {
                                  eraTitle: '2022 ~ Present',
                                  eraSubtitle: '도약기',
                                  events: [
                                    { year: '2026', details: ['• 창립 30주년 \'VISION 2030\' 선포 / 보건복지부 첨단의료산업선도기반실증 지원사업 선정 / 수원특례시 투자협약 체결 / 일본 PMDA GMP 실사 적합 판정 / 교육부 ANCHOR 인재육성사업 참여(단국대학교) / 중국 톈창시 합자법인 기술도입 협약 체결'] },
                                    { year: '2025', details: ['• 매출 1,000억 원 달성 / ESG경영시스템 인증 및 환경경영시스템(ISO 14001) 인증 획득 / 환경부 한국환경공단 스마트생태공장 구축 사업 선정 / \'참 좋은 중소기업\' 중소벤처기업부 장관상 수상 / 과학기술정보통신부 우수 기업부설연구소 지정'] },
                                    { year: '2024', details: ['• 중소벤처기업부 글로벌 강소기업 1000+ 프로젝트 선정 / 식약처 공급망 안정화 선도 사업자 선정 / 안전보건경영시스템(ISO 45001) 인증 획득 / 중국 \'안휘허이다산의약유한회사\' 합작법인 설립'] },
                                    { year: '2023', details: ['• 부패방지경영시스템(ISO 37001) 인증 획득 / 중국 의약품생산허가증(MAH) 취득'] },
                                    { year: '2022', details: ['• 무역의 날 산업부 장관 표창 및 700만 불 수출의 탑 수상 / 혁신성장 유공 중소기업 장관상 수상 / 의약품 수출 분야 보건복지부 장관상 수상 / 4년 연속 청년친화 강소기업 선정'] }
                                  ]
                                },
                                {
                                  eraTitle: '2013 ~ 2021',
                                  eraSubtitle: '성장기',
                                  events: [
                                    { year: '2021', details: ['• 충청남도 우수기업인상 수상 / 좋은 일자리 기업 선정 / 글로벌 강소기업 선정'] },
                                    { year: '2020', details: ['• 충청남도 유망 중소기업 선정'] },
                                    { year: '2019', details: ['• 매출 500억 원 달성 / 아산 제2공장 완공 / 선양연구소(중국 랴오닝성) 확장'] },
                                    { year: '2018', details: ['• 중앙연구소 통합 개소'] },
                                    { year: '2017', details: ['• 사명 변경 ("주식회사 다산제약")'] },
                                    { year: '2016', details: ['• 중앙연구소 확장 이전'] },
                                    { year: '2013', details: ['• 완제의약품 물류센터 완공 / 벤처기업 중소기업청장상 표창 / 합성연구소 확장 이전'] }
                                  ]
                                },
                                {
                                  eraTitle: '1996 ~ 2011',
                                  eraSubtitle: '설립기',
                                  events: [
                                    { year: '2011', details: ['• \'KIBO 성공기업\' 선정'] },
                                    { year: '2009', details: ['• 300만 불 수출의 탑 수상'] },
                                    { year: '2008', details: ['• 매출 100억 원 달성 / KGMP 인증'] },
                                    { year: '2007', details: ['• 기술혁신형중소기업(INNO-BIZ) 인증 / 3D Clean 사업장 인증'] },
                                    { year: '2002', details: ['• BGMP 인증'] },
                                    { year: '2001', details: ['• 원료의약품 공장 준공 및 제조업 허가 취득 / 기업부설연구소 인가'] },
                                    { year: '1996', details: ['• 주식회사 다산메디켐 설립'] }
                                  ]
                                }
                              ];

                              return (
                                <div className="space-y-6">
                                  {/* 21:9 Spiral Hero Banner matching User Page */}
                                  <div className="relative aspect-[21/9] rounded-xl overflow-hidden shadow-sm bg-slate-900">
                                    <img src={historyHero} alt="History Hero" className="w-full h-full object-cover object-center" />
                                    <div className="absolute inset-0 bg-gradient-to-r from-white/85 via-white/40 to-transparent flex items-start justify-start p-4 sm:p-6">
                                      <div className="max-w-xs text-left">
                                        <p className="text-sm sm:text-base md:text-lg font-medium text-gray-900 leading-tight tracking-tight drop-shadow-[0_1px_3px_rgba(255,255,255,0.9)]">
                                          신뢰와 혁신으로<br />
                                          미래를 향한 <span className="text-[#3a8b54] font-black">DASAN</span>
                                        </p>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="pb-3 border-b border-gray-100 flex items-center justify-between">
                                    <div>
                                      <h3 className="text-base sm:text-lg font-black text-gray-900 tracking-tight">{historyTitle}</h3>
                                      {(typeof historyIntro === 'string' && (historyIntro.includes('<p') || historyIntro.includes('<h'))) ? (
                                        <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(historyIntro) }} className="text-xs text-gray-600 mt-1 [&_p]:text-gray-600" />
                                      ) : (
                                        <p className="text-xs text-gray-600 mt-1">{historyIntro}</p>
                                      )}
                                    </div>
                                    <span className="text-[10px] font-semibold text-brand-green bg-brand-green/10 px-2.5 py-0.5 rounded-full shrink-0">
                                      실시간 미리보기
                                    </span>
                                  </div>

                                  {/* Interactive HistoryAccordion with category filter and top-to-bottom cascade matching User Page */}
                                  <HistoryAccordion timelineData={displayEras} isEn={false} />
                                </div>
                              );
                            })()}
                          </div>
                        ) : currentSubPath === 'about/ci' ? (
                          /* 10. CI: Matches User Page 100% */
                          <div className="bg-white p-5 sm:p-7 rounded-2xl text-gray-800 shadow-sm border border-gray-150">
                            {(() => {
                              const lines = (staticContent || '').split('\n');
                              const ciIntro = lines[0] || '육각형 심볼은 분자 구조와 함께 안정성과 신뢰를 상징하며, 대각선으로 절제된 워드마크는 혁신성과 기술적 진보를 표현합니다. 내부의 흐름형 그래픽(그라데이션-잎)은 생명과 기술의 연결을 의미하고, 그린 컬러는 생명·친환경·신뢰의 가치를 담고 있습니다.';
                              const ciSymbol = lines[1] || '';
                              const primaryLogoDesc = lines[11] || '다산제약 브랜드 아이덴티티를 대표하는 메인 로고입니다. 대내외 다양한 커뮤니케이션에 최우선으로 사용합니다.\n다산제약의 메인 로고는 각 형태에 따라 비례를 조정한 것이므로, 글자와 도형의 형태, 굵기, 비례 등을 임의로 변경할 수 없습니다.';
                              const customLogo = (lines[10] && (lines[10].trim().startsWith('/') || lines[10].trim().startsWith('http')))
                                ? lines[10].trim()
                                : '/clear_space_grid.png';

                              const colors = [
                                {
                                  name: lines[2] || 'DASAN GREEN',
                                  desc: lines[5] || '생명력, 인류의 건강, 지속 가능한 경영 가치 상징',
                                  cmyk: '90, 30, 90, 0',
                                  rgb: lines[3]?.includes('|') ? lines[3].split('|')[0]?.replace('RGB:', '').trim() : '0, 137, 83',
                                  pantone: '3425 C',
                                  hex: lines[4] || '#008953'
                                },
                                {
                                  name: lines[14] || 'DASAN LIGHT GREEN',
                                  desc: lines[17] || '생동감과 확장성을 담은 컬러로, 브랜드에 유연한 흐름과 밝은 에너지를 더해주는 보조 컬러',
                                  cmyk: '50, 0, 100, 0',
                                  rgb: lines[15]?.includes('|') ? lines[15].split('|')[0]?.replace('RGB:', '').trim() : '132, 189, 0',
                                  pantone: '376 C',
                                  hex: lines[16] || '#84BD00'
                                },
                                {
                                  name: lines[6] || 'DASAN CHARCOAL',
                                  desc: lines[9] || '기술적인 전문성, 정직한 기업 경영과 신뢰성 상징',
                                  cmyk: '0, 0, 0, 70',
                                  rgb: lines[7]?.includes('|') ? lines[7].split('|')[0]?.replace('RGB:', '').trim() : '99, 102, 106',
                                  pantone: 'Cool Gray 10 C',
                                  hex: lines[8] || '#63666A'
                                }
                              ];

                              return (
                                <div className="space-y-8">
                                  <div className="pb-3 border-b border-gray-100 flex items-center justify-between">
                                    <h3 className="text-base sm:text-lg font-black text-gray-900 tracking-tight">CI 소개</h3>
                                    <span className="text-[10px] font-semibold text-brand-green bg-brand-green/10 px-2.5 py-0.5 rounded-full">
                                      실시간 미리보기
                                    </span>
                                  </div>

                                  <div className="space-y-2 text-xs sm:text-[13.5px] leading-relaxed text-gray-600">
                                    <h4 className="font-bold text-[#2A5C43] text-sm sm:text-base">Corporate Identity</h4>
                                    {(typeof ciIntro === 'string' && (ciIntro.includes('<p') || ciIntro.includes('<h') || ciIntro.includes('<br'))) ? (
                                      <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(ciIntro) }} className="[&_p]:text-gray-600 [&_p]:leading-relaxed [&_p]:whitespace-pre-line" />
                                    ) : (
                                      <p className="whitespace-pre-line font-normal">{ciIntro}</p>
                                    )}
                                  </div>

                                  {ciSymbol && (
                                    <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-1">
                                      <h5 className="font-bold text-[#2A5C43] text-xs sm:text-sm">심볼마크의 의미</h5>
                                      {(typeof ciSymbol === 'string' && (ciSymbol.includes('<p') || ciSymbol.includes('<h') || ciSymbol.includes('<br'))) ? (
                                        <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(ciSymbol) }} className="text-xs text-gray-600 leading-relaxed whitespace-pre-line" />
                                      ) : (
                                        <p className="text-xs text-gray-600 leading-relaxed font-normal whitespace-pre-line">{ciSymbol}</p>
                                      )}
                                    </div>
                                  )}

                                  {/* Primary Logo Section */}
                                  <div className="space-y-3">
                                    <h4 className="font-bold text-[#2A5C43] text-sm sm:text-base">Primary Logo</h4>
                                    {(typeof primaryLogoDesc === 'string' && (primaryLogoDesc.includes('<p') || primaryLogoDesc.includes('<h') || primaryLogoDesc.includes('<br'))) ? (
                                      <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(primaryLogoDesc) }} className="text-xs text-gray-600 leading-relaxed whitespace-pre-line" />
                                    ) : (
                                      <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">{primaryLogoDesc}</p>
                                    )}
                                    <div className="p-5 rounded-2xl border border-gray-100 shadow-xs bg-white space-y-4">
                                      <div className="bg-white rounded-xl p-4 flex items-center justify-center min-h-[160px]">
                                        <img src={customLogo} alt="Primary Logo" className="max-h-[140px] object-contain" />
                                      </div>
                                      <div className="border-t border-gray-100 pt-4 flex flex-col gap-2">
                                        <div className="flex items-center space-x-2 text-xs">
                                          <span className="font-bold text-white bg-[#2A5C43] px-2.5 py-0.5 rounded-full text-[10px]">인쇄용</span>
                                          <span className="text-gray-700 font-medium">가로 기준 권장 30mm 이상, 최소 25mm</span>
                                        </div>
                                        <div className="flex items-center space-x-2 text-xs">
                                          <span className="font-bold text-white bg-[#50A5D6] px-2.5 py-0.5 rounded-full text-[10px]">디지털</span>
                                          <span className="text-gray-700 font-medium">가로 기준 권장 130px 이상, 최소 120px</span>
                                        </div>
                                      </div>
                                    </div>
                                    <p className="text-[11px] text-gray-500 leading-relaxed">
                                      로고 활용 시 규정된 최소 사이즈 미만의 사용을 금합니다. 모바일 애플리케이션 등 작게 적용될 수밖에 없는 매체에서는 주어진 공간에서 최대한 크게 보일 수 있게 적용합니다.
                                    </p>
                                  </div>

                                  {/* Clear Space Section */}
                                  <div className="pt-4 border-t border-gray-100 space-y-2.5">
                                    <h4 className="font-bold text-[#2A5C43] text-sm sm:text-base">Clear Space</h4>
                                    <p className="text-xs text-gray-600 leading-relaxed break-keep">
                                      로고 최상의 시각적 효과, 가독성 및 식별을 보장하기 위해 단독 적용 시 최소 사용 여백을 유지해야 합니다. 표시된 심볼 주변 공간은 최소 여백을 나타내며 이 공간에는 다른 요소가 나타나지 않도록 적용하여야 합니다.<br />
                                      <strong>(서브 로고형도 동일하게 적용합니다.)</strong>
                                    </p>
                                    <p className="text-xs text-gray-600 leading-relaxed break-keep">
                                      최소 공간 규정의 기준 단위(X)는 심볼(육각형)의 절반 높이를 기준으로 설정한 가상선과 워드마크(DASAN) 상단 간의 거리에서 도출하였습니다. 이는 심볼과 워드마크 간의 구조적 비례 관계를 반영한 값으로, 로고의 일체감과 시각적 균형을 유지하기 위한 기준입니다.
                                    </p>
                                    <div className="pt-1">
                                      <span className="bg-[#2A5C43] text-white inline-block px-3 py-1 rounded-full text-[11px] font-bold mb-2">외부 사용자 Tip</span>
                                      <ol className="list-decimal list-inside text-gray-700 space-y-1 text-xs font-medium">
                                        <li>심볼(육각형) 높이를 잽니다.</li>
                                        <li>그 절반 위치에 가상의 수평선을 긋습니다.</li>
                                        <li>그 선부터 DASAN 상단까지 거리 = X</li>
                                      </ol>
                                    </div>
                                  </div>

                                  {/* Primary Color Section */}
                                  <div className="pt-4 border-t border-gray-100 space-y-3">
                                    <h4 className="font-bold text-[#2A5C43] text-sm sm:text-base">Primary Color</h4>
                                    <p className="text-xs text-gray-600 leading-relaxed break-keep">
                                      색상은 브랜드 아이덴티티를 전달하는 핵심적인 요소로 일관성 있는 이미지 구축을 위하여 지정된 색상 값을 참고하여 사용하는 것을 권장합니다.
                                    </p>
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                                      {colors.map((c, i) => (
                                        <div key={i} className="rounded-2xl p-4 text-white flex flex-col justify-between shadow-sm" style={{ backgroundColor: c.hex }}>
                                          <div>
                                            <h5 className="text-sm font-bold mb-1.5">{c.name}</h5>
                                            <p className="text-[11px] opacity-90 leading-relaxed mb-4 break-keep font-medium">{c.desc}</p>
                                          </div>
                                          <div className="flex justify-between text-[10px] font-mono bg-black/10 p-2.5 rounded-xl gap-2">
                                            <div className="flex-1 min-w-0">
                                              <span className="inline-block border border-white/40 rounded-full px-1.5 py-0.5 text-[9px] mb-1.5 text-center w-full bg-white/5 whitespace-nowrap">인쇄 기준용</span>
                                              <p className="mb-0.5 whitespace-nowrap tracking-tighter">CMYK: {c.cmyk}</p>
                                              <p className="whitespace-nowrap tracking-tighter">Pantone: {c.pantone}</p>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                              <span className="inline-block border border-white/40 rounded-full px-1.5 py-0.5 text-[9px] mb-1.5 text-center w-full bg-white/5 whitespace-nowrap">디지털 화면용</span>
                                              <p className="mb-0.5 whitespace-nowrap tracking-tighter">RGB: {c.rgb}</p>
                                              <p className="whitespace-nowrap tracking-tighter">HEX: {c.hex}</p>
                                            </div>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                    <CIUsageGuideSection isPreview={true} />
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        ) : currentSubPath === 'about/facilities' ? (
                          /* 11. Facilities: Matches User Page 100% (21:9 Hero + Header + GlobalFacilitiesMap) */
                          <div className="bg-white p-5 sm:p-7 rounded-2xl text-gray-800 shadow-sm border border-gray-150">
                            {(() => {
                              const lines = (staticContent || '').split('\n');
                              const intro = lines[0] || '연구개발에서 생산, 글로벌 시장 진출까지 유기적으로 연결된 다산제약의 핵심 거점입니다.';
                              const heroImg = (lines[15] && (lines[15].trim().startsWith('/') || lines[15].trim().startsWith('http')))
                                ? lines[15].trim()
                                : '/global_infrastructure_highway.jpg';

                              return (
                                <div className="space-y-6">
                                  <div className="relative aspect-[21/9] rounded-xl overflow-hidden shadow-sm bg-slate-900">
                                    <img src={heroImg} alt="Facilities Hero" className="w-full h-full object-cover object-center" />
                                  </div>

                                  <div className="pb-3 border-b border-gray-100 flex items-center justify-between">
                                    <div>
                                      <h3 className="text-base sm:text-lg font-black text-gray-900 tracking-tight">글로벌 인프라 (Global Infrastructure)</h3>
                                      <p className="text-xs text-gray-500 mt-1">{intro}</p>
                                    </div>
                                    <span className="text-[10px] font-semibold text-brand-green bg-brand-green/10 px-2.5 py-0.5 rounded-full shrink-0">
                                      실시간 미리보기
                                    </span>
                                  </div>

                                  <GlobalFacilitiesMap />
                                </div>
                              );
                            })()}
                          </div>
                        ) : currentSubPath === 'about/location' ? (
                          /* 12. Location: Matches User Page 100% (21:9 Hero + LocationMapSection with 6 tabs) */
                          <div className="bg-white p-5 sm:p-7 rounded-2xl text-gray-800 shadow-sm border border-gray-150">
                            {(() => {
                              const lines = (staticContent || '').split('\n');
                              const l48 = lines[48]?.trim();
                              const l40 = lines[40]?.trim();
                              const l32 = lines[32]?.trim();
                              const heroImg = (l48 && (l48.startsWith('/') || l48.startsWith('http')))
                                ? l48
                                : (l40 && (l40.startsWith('/') || l40.startsWith('http')))
                                ? l40
                                : (l32 && (l32.startsWith('/uploads/') || l32.startsWith('http')))
                                ? l32
                                : '/location_hero.jpg';

                              return (
                                <div className="space-y-6">
                                  <div className="pb-3 border-b border-gray-100 flex items-center justify-between">
                                    <h3 className="text-base sm:text-lg font-black text-gray-900 tracking-tight">찾아오시는 길 (Location)</h3>
                                    <span className="text-[10px] font-semibold text-brand-green bg-brand-green/10 px-2.5 py-0.5 rounded-full">
                                      실시간 미리보기
                                    </span>
                                  </div>

                                  <div className="relative aspect-[21/9] rounded-xl overflow-hidden shadow-sm bg-slate-900">
                                    <img src={heroImg} alt="Location Hero" className="w-full h-full object-cover object-center" />
                                  </div>

                                  <LocationMapSection dbContent={staticContent} />
                                </div>
                              );
                            })()}
                          </div>
                        ) : currentSubPath === 'about/esg/ethics' ? (
                          /* 13-A. ESG: 지속가능경영 */
                          <div className="bg-white p-5 sm:p-7 rounded-2xl text-gray-800 shadow-sm border border-gray-150">
                            {(() => {
                              const ethicsOverview = parseEsgEthicsOverviewData(staticContent);
                              return (
                                <div className="space-y-6">
                                  <div className="pb-3 border-b border-gray-100 flex items-center justify-between">
                                    <h3 className="text-base sm:text-lg font-black text-gray-900 tracking-tight">지속가능경영</h3>
                                    <span className="text-[10px] font-semibold text-brand-green bg-brand-green/10 px-2.5 py-0.5 rounded-full">
                                      실시간 미리보기
                                    </span>
                                  </div>
                                  {/* Hero Banner Visual (matches ScrollPromiseImage on User Page) */}
                                  <div className="relative aspect-[21/9] rounded-2xl overflow-hidden shadow-md bg-slate-900">
                                    <img src={ethicsOverview.imageUrl || '/images/ESG.jpg'} alt="ESG Hero Banner" className="w-full h-full object-cover object-center" />
                                    <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent pointer-events-none" />
                                    <div className="absolute inset-0 flex flex-col justify-start items-start p-5 sm:p-8 z-10 pointer-events-none">
                                      <div className="max-w-xl space-y-2 text-left">
                                        <h2 className="text-base sm:text-xl font-bold text-white tracking-tight leading-[1.3] drop-shadow-md break-keep">
                                          {ethicsOverview.heroTitle}
                                        </h2>
                                        <p className="text-white/95 text-xs sm:text-sm font-medium leading-relaxed drop-shadow break-keep whitespace-pre-line">
                                          {ethicsOverview.heroDesc}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="pt-2">
                                    <ESGEthicsSection lang="ko" data={ethicsOverview} />
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        ) : currentSubPath === 'about/esg/code-of-ethics' ? (
                          /* 13-C. ESG: 윤리강령 (사용자 페이지와 100% 동일한 구조) */
                          <div className="bg-white p-5 sm:p-7 rounded-2xl text-gray-800 shadow-sm border border-gray-150">
                            {(() => {
                              const codeData = parseCodeOfEthicsData(staticContent);
                              return (
                                <div className="space-y-6">
                                  <div className="pb-3 border-b border-gray-100 flex items-center justify-between">
                                    <h3 className="text-base sm:text-lg font-black text-gray-900 tracking-tight">윤리 강령</h3>
                                    <span className="text-[10px] font-semibold text-brand-green bg-brand-green/10 px-2.5 py-0.5 rounded-full">
                                      실시간 미리보기
                                    </span>
                                  </div>
                                  {/* Hero Banner Visual (matches ScrollEthicsImage on User Page) */}
                                  <div className="relative aspect-[21/9] rounded-2xl overflow-hidden shadow-md bg-slate-900">
                                    <img src={codeData.imageUrl || '/images/ethics_banner.jpg'} alt="Code of Ethics Banner" className="w-full h-full object-cover object-center" />
                                    <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent pointer-events-none" />
                                    <div className="absolute inset-0 flex flex-col justify-start items-start p-5 sm:p-8 z-10 pointer-events-none">
                                      <div className="max-w-xl space-y-2 text-left">
                                        <h2 className="text-base sm:text-xl font-bold text-white tracking-tight leading-[1.3] drop-shadow-md break-keep">
                                          {codeData.heroTitle || '글로벌 최고 수준의 윤리의식과 투명경영'}
                                        </h2>
                                        <p className="text-white/95 text-xs sm:text-sm font-medium leading-relaxed drop-shadow break-keep whitespace-pre-line">
                                          {codeData.heroSubtitle || '다산제약은 모든 사업 활동에서 정직성, 공정성, 책임감을 최우선 가치로 삼고, 국내외 법규와 국제 표준을 철저히 준수하며 신뢰받는 미래를 만들어갑니다.'}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                  {/* Structured White Card Content (Matches User Page 100%) */}
                                  <div className="bg-white p-6 sm:p-10 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100 max-w-4xl mx-auto">
                                    <div className="space-y-4 text-gray-800 text-xs sm:text-sm leading-[1.85] font-normal mb-8 break-keep">
                                      {codeData.introParas.map((para, idx) => (
                                        <p key={idx} className="whitespace-pre-line">{para}</p>
                                      ))}
                                    </div>
                                    <div className="divide-y divide-gray-100 border-t border-b border-gray-100">
                                      {codeData.sections.map((sec, idx) => (
                                        <div key={idx} className="py-5 space-y-2.5">
                                          <div className="flex items-start gap-3">
                                            <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                                              {idx + 1}
                                            </span>
                                            <h4 className="text-sm sm:text-base font-bold text-gray-900">{sec.title}</h4>
                                          </div>
                                          <ul className="space-y-2 text-gray-600 text-xs sm:text-[13px] leading-[1.8] pl-8">
                                            {sec.bullets.map((bullet, bIdx) => (
                                              <li key={bIdx} className="flex items-start gap-2.5">
                                                <span className="text-gray-400 mt-1.5 text-[10px]">•</span>
                                                <span className="flex-1">{bullet}</span>
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      ))}
                                    </div>
                                    <div className="mt-10 pt-8 text-center space-y-2">
                                      <p className="text-gray-400 font-semibold text-xs sm:text-sm mb-3">{codeData.date}</p>
                                      <p className="text-sm sm:text-base font-black text-gray-900 tracking-tight">{codeData.signerCompany}</p>
                                      <p className="text-xs sm:text-sm font-bold text-gray-800">{codeData.signerTitle} <span className="font-black text-gray-900 ml-1">{codeData.signerName}</span></p>
                                    </div>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        ) : (currentSubPath === 'about/esg/environment' || currentSubPath === 'about/esg/safety' || currentSubPath === 'about/esg/anti-corruption') ? (
                          /* 13-B. ESG: Policy Pages (Environment, Safety, Anti-corruption) */
                          <div className="bg-white p-5 sm:p-7 rounded-2xl text-gray-800 shadow-sm border border-gray-150">
                            {(() => {
                              const esgData = parseEsgData(staticContent, currentSubPath);
                              const heroOverlay = currentSubPath === 'about/esg/environment'
                                ? {
                                    title: '자연과 인류의 지속 가능한 미래를 위한 환경경영',
                                    sub: '다산제약은 모든 경영활동에서 환경보전을 기업의 핵심 가치로 삼고, 친환경적 공정과 철저한 환경오염 예방을 통해 깨끗하고 안전한 환경을 만들어갑니다.'
                                  }
                                : currentSubPath === 'about/esg/safety'
                                ? {
                                    title: '생명 존중과 안전을 최우선으로 하는 일터',
                                    sub: '다산제약은 함께 일하는 모든 사람의 생명과 안전을 경영의 최우선 가치로 삼고, 철저한 안전보건 관리체계 구축과 예방 활동을 통해 안심하고 일할 수 있는 건강한 일터를 만들어갑니다.'
                                  }
                                : {
                                    title: '정직과 신뢰로 투명한 미래를 여는 부패방지경영',
                                    sub: '다산제약은 사업 추진 전 과정에서 공정하고 투명한 절차를 준수하며, 어떠한 부패 행위도 용납하지 않는 무관용 원칙을 바탕으로 신뢰받는 제약 바이오 기업으로 도약합니다.'
                                  };

                              return (
                                <div className="space-y-6">
                                  <div className="pb-3 border-b border-gray-100 flex items-center justify-between">
                                    <h3 className="text-base sm:text-lg font-black text-gray-900 tracking-tight">{esgData.title}</h3>
                                    <span className="text-[10px] font-semibold text-brand-green bg-brand-green/10 px-2.5 py-0.5 rounded-full">
                                      실시간 미리보기
                                    </span>
                                  </div>

                                  {esgData.imageUrl && (
                                    <div className="relative aspect-[21/9] rounded-2xl overflow-hidden shadow-md bg-slate-900">
                                      <img src={esgData.imageUrl} alt="ESG Banner" className="w-full h-full object-cover object-center" />
                                      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent pointer-events-none" />
                                      <div className="absolute inset-0 flex flex-col justify-start items-start p-5 sm:p-8 z-10 pointer-events-none">
                                        <div className="max-w-xl space-y-2 text-left">
                                          <h2 className="text-base sm:text-xl font-bold text-white tracking-tight leading-[1.3] drop-shadow-md break-keep">
                                            {esgData.heroTitle || heroOverlay.title}
                                          </h2>
                                          <p className="text-white/95 text-xs sm:text-sm font-medium leading-relaxed drop-shadow break-keep whitespace-pre-line">
                                            {esgData.heroSubtitle || heroOverlay.sub}
                                          </p>
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  <div className="bg-white p-6 sm:p-10 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100 max-w-4xl mx-auto">
                                    <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-6 tracking-tight">{esgData.title}</h3>
                                    <div className="space-y-4 text-gray-800 text-xs sm:text-sm leading-[1.85] font-normal mb-6 break-keep">
                                      {esgData.statement && (esgData.statement.includes('<p') || esgData.statement.includes('<div') || esgData.statement.includes('<h')) ? (
                                        <div className="prose prose-sm max-w-none text-gray-800 leading-[1.85]" dangerouslySetInnerHTML={{ __html: sanitizeHtml(esgData.statement) }} />
                                      ) : (
                                        <p className="whitespace-pre-line">{esgData.statement}</p>
                                      )}
                                      {esgData.bridgeText && (
                                        <p className="pt-1 font-normal text-gray-700">{esgData.bridgeText}</p>
                                      )}
                                    </div>

                                    <div className="divide-y divide-gray-100 border-t border-b border-gray-100 my-6">
                                      {esgData.items.map((item: string, idx: number) => (
                                        <div key={idx} className="flex items-start gap-3 py-3.5">
                                          <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                                            {idx + 1}
                                          </span>
                                          <p className="text-xs sm:text-[13px] text-gray-700 leading-[1.75] font-normal flex-1 whitespace-pre-line">
                                            {item}
                                          </p>
                                        </div>
                                      ))}
                                    </div>

                                    <div className="mt-8 pt-4 text-center space-y-2">
                                      <p className="text-xs font-semibold text-gray-400 mb-3">{esgData.date}</p>
                                      <p className="text-sm sm:text-base font-black text-gray-900 tracking-tight">{esgData.signerCompany}</p>
                                      <p className="text-xs sm:text-sm font-bold text-gray-800">대표이사 <span className="font-black text-gray-900 ml-1">{esgData.signerName}</span></p>
                                    </div>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        ) : currentSubPath === 'about/ir/announcement' ? (
                          /* 14. IR Announcement */
                          <div className="bg-white p-6 sm:p-8 rounded-2xl text-gray-800 shadow-sm border border-gray-150 space-y-6">
                            {(() => {
                              const parts = (staticContent || '').split('|');
                              const title = parts[0] || '주주 중심 경영과 공정한 기업 가치 평가';
                              const desc = parts[1] || '다산제약의 경영 실적 및 투자 공시 자료는 관련 법령에 의거하여 명확하고 성실하게 공개되고 있습니다. 주주 및 투자자 여러분의 이해를 돕기 위해 실시간 재무 핵심 지표를 제공합니다.';
                              const dartUrl = parts[2] || 'https://dart.fss.or.kr/html/search/SearchCompanyIR3_M.html?textCrpNM=%EB%8B%A4%EC%82%B0%EC%A0%9C%EC%95%BD';

                              return (
                                <div className="space-y-6">
                                  <div className="w-full max-w-[750px] mx-auto space-y-6">
                                    <div className="flex items-center justify-between flex-wrap gap-4 pb-2 border-b border-gray-100">
                                      <div className="flex items-center space-x-2 sm:space-x-3 text-brand-green">
                                        <LineChart size={22} className="flex-shrink-0" />
                                        <h4 className="text-xs sm:text-base md:text-lg font-bold whitespace-nowrap tracking-tight leading-tight">{title}</h4>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-semibold text-brand-green bg-brand-green/10 px-2.5 py-0.5 rounded-full">
                                          실시간 미리보기
                                        </span>
                                        {dartUrl && (
                                          <a
                                            href={dartUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg text-xs font-bold transition-colors border border-blue-200"
                                          >
                                            <Globe size={14} />
                                            <span>DART 공시 새 창 열기</span>
                                          </a>
                                        )}
                                      </div>
                                    </div>

                                    <div className="space-y-3">
                                      <p className="text-gray-600 text-[13px] sm:text-sm tracking-tight leading-[1.8] break-keep whitespace-pre-line mt-1">
                                        {desc.replace(/\.\s+/g, '.\n')}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="w-full py-2 bg-white">
                                    <div className="w-full overflow-x-auto [scrollbar-width:thin] pb-3">
                                      <div className="min-w-[750px] max-w-[750px] h-[800px] mx-auto border border-gray-200 rounded-2xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.04)] bg-white">
                                        <iframe
                                          src={dartUrl}
                                          name="IR"
                                          scrolling="no"
                                          frameBorder="0"
                                          className="w-full h-full border-0 overflow-hidden"
                                          allowFullScreen
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        ) : currentSubPath === 'about/ir/financial' ? (
                          /* 15. IR Financial */
                          <div className="bg-white p-6 sm:p-8 rounded-2xl text-gray-800 shadow-sm border border-gray-150 space-y-6">
                            {(() => {
                              const lines = (staticContent || '').split('\n');
                              const title = lines[0] || '주주 중심 경영과 공정한 기업 가치 평가';
                              const desc = lines[1] || '다산제약의 경영 실적 및 투자 공시 자료는 관련 법령에 의거하여 명확하고 성실하게 공개되고 있습니다. 주주 및 투자자 여러분의 이해를 돕기 위해 실시간 재무 핵심 지표를 제공합니다.';

                              let financialHeaders = ['2023년 (개별)', '2024년 (개별)', '2025년 (연결)'];
                              let salesRow = ['매출액', '79,275', '92,734', '110,191'];
                              let profitRow = ['영업이익', '2,389', '6,068', '338'];
                              let rdRow = ['R&D 투자액', '9,500', '12,000', '13,500'];

                              if (lines[2]) financialHeaders = lines[2].split('|').map(s => s.trim());
                              if (lines[3]) salesRow = lines[3].split('|').map(s => s.trim());
                              if (lines[4]) profitRow = lines[4].split('|').map(s => s.trim());
                              if (lines[5]) rdRow = lines[5].split('|').map(s => s.trim());

                              let consolidatedBS = [
                                ['유동자산', '42,060', '49,466', '67,118'],
                                ['비유동자산', '31,197', '38,595', '43,297'],
                                ['자산총계', '73,257', '88,061', '110,415'],
                                ['유동부채', '39,071', '42,281', '61,929'],
                                ['비유동부채', '11,223', '14,582', '12,099'],
                                ['부채총계', '50,294', '56,863', '74,028'],
                                ['자본금', '1,120', '1,120', '1,120'],
                                ['자본잉여금', '3,583', '3,583', '3,583'],
                                ['기타자본', '-7,766', '-7,766', '-7,966'],
                                ['기타포괄손익누계액', '4', '-5', '190'],
                                ['이익잉여금', '26,153', '34,249', '39,645'],
                                ['비지배지분', '-131', '17', '-185'],
                                ['자본총계', '22,963', '31,198', '36,387']
                              ];

                              let separateBS = [
                                ['유동자산', '41,899', '49,031', '65,211'],
                                ['비유동자산', '31,032', '38,621', '45,426'],
                                ['자산총계', '72,931', '87,652', '110,637'],
                                ['유동부채', '38,309', '41,738', '61,197'],
                                ['비유동부채', '11,223', '14,582', '11,887'],
                                ['부채총계', '49,532', '56,320', '73,084'],
                                ['자본금', '1,120', '1,120', '1,120'],
                                ['자본잉여금', '3,583', '3,583', '3,583'],
                                ['기타자본', '-7,766', '-7,766', '-7,766'],
                                ['이익잉여금', '26,462', '34,395', '40,616'],
                                ['자본총계', '23,399', '31,332', '37,553']
                              ];

                              let consolidatedIS = [
                                ['매출액', '80,027', '93,817', '110,191'],
                                ['매출원가', '48,409', '48,242', '58,375'],
                                ['매출총이익', '31,618', '45,575', '51,816'],
                                ['판매관리비', '29,751', '39,414', '51,478'],
                                ['연구개발비', '1,561', '1,682', '2,304'],
                                ['영업이익', '1,867', '6,161', '338'],
                                ['영업외손익', '-1,821', '2,086', '2,900'],
                                ['세전이익', '46', '8,247', '3,238']
                              ];

                              let separateIS = [
                                ['매출액', '79,275', '92,734', '106,877'],
                                ['매출원가', '47,876', '47,915', '56,109'],
                                ['매출총이익', '31,399', '44,819', '50,768'],
                                ['판매관리비', '29,010', '38,751', '49,369'],
                                ['연구개발비', '2,246', '3,160', '2,766'],
                                ['영업이익', '2,389', '6,068', '1,399'],
                                ['영업외손익', '-1,842', '2,082', '3,148'],
                                ['세전이익', '547', '8,150', '4,547']
                              ];

                              const consolidatedBSLineMap = [6, 7, 8, 9, 10, 11, 12, 13, 14, 45, 15, 16, 17];
                              consolidatedBSLineMap.forEach((lineIdx, rowIdx) => {
                                if (lines[lineIdx] && lines[lineIdx].trim()) {
                                  consolidatedBS[rowIdx] = lines[lineIdx].split('|').map(s => s.trim());
                                }
                              });
                              for (let i = 0; i < 11; i++) {
                                if (lines[18 + i]) {
                                  separateBS[i] = lines[18 + i].split('|').map(s => s.trim());
                                }
                              }
                              if (lines.length >= 45) {
                                for (let i = 0; i < 8; i++) {
                                  if (lines[29 + i]) {
                                    consolidatedIS[i] = lines[29 + i].split('|').map(s => s.trim());
                                  }
                                }
                                for (let i = 0; i < 8; i++) {
                                  if (lines[37 + i]) {
                                    separateIS[i] = lines[37 + i].split('|').map(s => s.trim());
                                  }
                                }
                              } else if (lines.length >= 41) {
                                for (let i = 0; i < 8; i++) {
                                  if (lines[29 + i]) {
                                    consolidatedIS[i] = lines[29 + i].split('|').map(s => s.trim());
                                  }
                                }
                              }

                              return (
                                <div className="space-y-6">
                                  <div className="flex items-center justify-between flex-wrap gap-4 pb-2 border-b border-gray-100">
                                    <div className="flex items-center space-x-2 sm:space-x-3 text-brand-green">
                                      <LineChart size={22} className="flex-shrink-0" />
                                      <h4 className="text-xs sm:text-base md:text-lg font-bold whitespace-nowrap tracking-tight leading-tight">{title}</h4>
                                    </div>
                                    <div className="flex items-center gap-3">
                                      <span className="text-[10px] font-semibold text-brand-green bg-brand-green/10 px-2.5 py-0.5 rounded-full">
                                        실시간 미리보기
                                      </span>
                                      <ExcelDownloadButton
                                        financialHeaders={financialHeaders}
                                        salesRow={salesRow}
                                        profitRow={profitRow}
                                        consolidatedBS={consolidatedBS}
                                        separateBS={separateBS}
                                        consolidatedIS={consolidatedIS}
                                        separateIS={separateIS}
                                      />
                                    </div>
                                  </div>

                                  <div className="space-y-3">
                                    <p className="text-gray-600 text-[13px] sm:text-sm tracking-tight leading-[1.8] break-keep whitespace-pre-line mt-1">
                                      {desc.replace(/\.\s+/g, '.\n')}
                                    </p>
                                  </div>

                                  <div className="space-y-6">
                                    {/* Core Financial Summary Table */}
                                    <div className="overflow-x-auto border border-gray-400 rounded-lg shadow-none">
                                      <table className="w-full text-xs text-left border-collapse">
                                        <thead className="bg-brand-green text-white uppercase">
                                          <tr>
                                            <th className="p-3 border-b border-r border-gray-400 font-bold">재무 항목 (단위: 백만 원)</th>
                                            {financialHeaders.map((header, idx) => {
                                              const isLastCol = idx === financialHeaders.length - 1;
                                              return (
                                                <th key={idx} className={`p-3 border-b ${isLastCol ? '' : 'border-r'} border-gray-400 font-bold text-center`}>{header}</th>
                                              );
                                            })}
                                          </tr>
                                        </thead>
                                        <tbody className="text-gray-700 bg-white">
                                          <tr className="hover:bg-brand-green-light/20">
                                            <td className="p-3 border-b border-r border-gray-400 font-bold text-brand-green-dark">{salesRow[0] || '매출액'}</td>
                                            {financialHeaders.map((_, colIdx) => {
                                              const isLastCol = colIdx === financialHeaders.length - 1;
                                              return (
                                                <td key={colIdx} className={`p-3 border-b ${isLastCol ? '' : 'border-r'} border-gray-400 text-center font-medium`}>{salesRow[colIdx + 1] || ''}</td>
                                              );
                                            })}
                                          </tr>
                                          <tr className="hover:bg-brand-green-light/20">
                                            <td className="p-3 border-r border-gray-400 font-bold text-brand-green-dark">{profitRow[0] || '영업이익'}</td>
                                            {financialHeaders.map((_, colIdx) => {
                                              const isLastCol = colIdx === financialHeaders.length - 1;
                                              return (
                                                <td key={colIdx} className={`p-3 ${isLastCol ? '' : 'border-r'} border-gray-400 text-center font-medium`}>{profitRow[colIdx + 1] || ''}</td>
                                              );
                                            })}
                                          </tr>
                                        </tbody>
                                      </table>
                                    </div>

                                    {/* Detailed Interactive Financial Tables Component */}
                                    <DetailedFinancialTables
                                      consolidatedBS={consolidatedBS}
                                      separateBS={separateBS}
                                      consolidatedIS={consolidatedIS}
                                      separateIS={separateIS}
                                      years={financialHeaders}
                                    />
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        ) : currentSubPath === 'rd/intro' ? (
                          /* 16. RD Intro */
                          <div className="bg-white p-6 rounded-xl text-gray-800 space-y-4 shadow-sm border border-gray-150">
                            <RdIntroContent dbContent={staticContent} />
                          </div>
                        ) : currentSubPath === 'rd/activities' ? (
                          /* 17. RD Activities */
                          <div className="bg-white p-6 rounded-xl text-gray-800 space-y-4 shadow-sm border border-gray-150">
                            <RdActivitiesContent dbContent={staticContent} />
                          </div>
                        ) : (currentSubPath === 'business/api' || currentSubPath === 'business/api/raw' || currentSubPath === 'business/api/intermediates') ? (
                          /* 19. Business API */
                          <div className="bg-white p-6 sm:p-10 rounded-2xl text-gray-800 space-y-6 shadow-sm border border-gray-150 text-left overflow-hidden">
                            <ApiRawContent dbContent={staticContent} isPreview={true} />
                          </div>
                        ) : (currentSubPath === 'business/cdmo' ||
                             currentSubPath === 'business/cdmo/quality' || 
                             currentSubPath === 'business/cdmo/advantages' || 
                             currentSubPath === 'business/cdmo/logistics') ? (
                          /* 20. Business CDMO */
                          <div className="cdmo-preview-root bg-white p-5 sm:p-8 rounded-2xl text-gray-800 space-y-6 shadow-sm border border-gray-150 text-left overflow-hidden">
                            <CdmoContent dbContent={staticContent} isPreview={true} activeFacilitySlide={activeFacilitySlideIdx} />
                          </div>
                        ) : currentSubPath === 'contact/careers/talent' ? (
                          /* 21. Careers: Talent */
                          <div className="bg-white p-6 sm:p-10 rounded-2xl text-gray-800 space-y-6 shadow-sm border border-gray-150 text-left">
                            <TalentValuesInteractive isEnglish={false} dbContent={staticContent} />
                          </div>
                        ) : currentSubPath === 'contact/careers/process' ? (
                          /* 22. Careers: Process */
                          <div className="bg-white p-6 sm:p-10 rounded-2xl text-gray-800 space-y-6 shadow-sm border border-gray-150 text-left">
                            <CareerProcessAlternating isEnglish={false} dbContent={staticContent} />
                          </div>
                        ) : (
                          /* 23. Generic Fallback in White Card */
                          <div className="bg-white p-5 sm:p-7 rounded-2xl text-gray-800 shadow-sm border border-gray-150">
                            {(() => {
                              const parts = (staticContent || '').split('|');
                              const title = parts[0] || '';
                              const body = parts[1] || parts[0] || '(입력된 문구가 여기에 표시됩니다)';
                              
                              if (parts.length >= 2) {
                                return (
                                  <div className="space-y-3">
                                    <h5 className="font-black text-gray-900 text-base pb-2 border-b border-gray-100 whitespace-pre-wrap">{title.replace(/\\n/g, '\n')}</h5>
                                    {body && (body.includes('<p') || body.includes('<div') || body.includes('<h') || body.includes('<ul')) ? (
                                        <div className="text-xs sm:text-[13px] text-gray-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: sanitizeHtml(body) }} />
                                      ) : (
                                        <p className="text-xs sm:text-[13px] text-gray-700 leading-relaxed whitespace-pre-wrap">{body}</p>
                                      )}
                                  </div>
                                );
                              }
                              return body && (body.includes('<p') || body.includes('<div') || body.includes('<h') || body.includes('<ul')) ? (
                                <div className="text-xs sm:text-[13px] text-gray-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: sanitizeHtml(body) }} />
                              ) : (
                                <p className="text-xs sm:text-[13px] text-gray-700 leading-relaxed whitespace-pre-wrap">
                                  {body}
                                </p>
                              );
                            })()}
                          </div>
                        )}
                      </div>
                    </div>
                    )}
                  </div>
                </div>
              )}

              {/* Case F: SEO Settings CMS Editor */}
              {currentSubPath === 'seo-settings' && (
                <div className="space-y-6">
                  {/* Sub-tabs for SEO pages */}
                  <div className="flex flex-wrap gap-2 pb-4 border-b border-white/10">
                    {[
                      { key: 'seo/main', label: '메인페이지 SEO' },
                      { key: 'seo/about', label: 'Company SEO' },
                      { key: 'seo/business', label: 'Business SEO' },
                      { key: 'seo/rd', label: 'Innovation SEO' },
                      { key: 'seo/contact', label: 'Connect SEO' }
                    ].map(tab => {
                      const isActive = activeSeoTab === tab.key;
                      return (
                        <button
                          key={tab.key}
                          onClick={() => {
                            setActiveSeoTab(tab.key);
                            setActiveSeoSubpage(tab.key);
                            fetchStaticContent(tab.key);
                          }}
                          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            isActive 
                              ? 'bg-brand-green text-white shadow-sm'
                              : 'bg-white text-gray-550 hover:bg-gray-100 border border-gray-200'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Subpages Selector for Detailed SEO */}
                  {activeSeoTab !== 'seo/main' && seoSubpages[activeSeoTab] && (
                    <div className="flex flex-wrap gap-2 p-3 bg-white/5 border border-white/10 rounded-2xl">
                      {seoSubpages[activeSeoTab].map(sub => {
                        const isSubActive = activeSeoSubpage === sub.key;
                        return (
                          <button
                            key={sub.key}
                            onClick={() => {
                              setActiveSeoSubpage(sub.key);
                              fetchStaticContent(sub.key);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
                              isSubActive
                                ? 'bg-brand-green text-white shadow-md shadow-brand-green/15'
                                : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/10'
                            }`}
                          >
                            {sub.label}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Left: Content Editor Form */}
                    <div className="lg:col-span-5 2xl:col-span-4 bg-[#0a1120]/65 border border-white/10 rounded-2xl p-5 md:p-6 shadow-sm space-y-4 min-w-0">
                      <div className="flex items-center justify-between pb-2 border-b border-gray-150">
                        <h3 className="text-sm font-extrabold text-white">
                          SEO 설정 수정
                        </h3>
                        {currentUser?.role !== 'viewer' && (
                          <button
                            onClick={saveStaticContent}
                            disabled={savingStatic}
                            className="inline-flex items-center space-x-1 bg-brand-green hover:bg-brand-green-dark text-white px-3.5 py-2 rounded-lg text-xs font-bold transition-all hover:scale-[1.02] shadow-md shadow-brand-green/10 cursor-pointer disabled:opacity-50"
                          >
                            <Save size={14} />
                            <span>저장하기</span>
                          </button>
                        )}
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-gray-400 block">SEO 타이틀 (Title)</label>
                          <input
                            type="text"
                            value={staticContent.split('|')[0] || ''}
                            onChange={(e) => {
                              const parts = staticContent.split('|');
                              parts[0] = e.target.value;
                              setStaticContent(parts.join('|'));
                            }}
                            className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] focus:shadow-md focus:shadow-brand-green/5 transition-all"
                            placeholder="페이지 타이틀을 입력하세요."
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-gray-400 block">SEO 키워드 (Keywords)</label>
                          <input
                            type="text"
                            value={staticContent.split('|')[1] || ''}
                            onChange={(e) => {
                              const parts = staticContent.split('|');
                              parts[1] = e.target.value;
                              setStaticContent(parts.join('|'));
                            }}
                            className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 focus:border-brand-green focus:bg-white/[0.07] focus:shadow-md focus:shadow-brand-green/5 transition-all"
                            placeholder="키워드를 쉼표(,)로 구분하여 입력하세요."
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-gray-400 block">SEO 설명 (Description)</label>
                          <textarea
                            value={staticContent.split('|')[2] || ''}
                            onChange={(e) => {
                              const parts = staticContent.split('|');
                              parts[2] = e.target.value;
                              setStaticContent(parts.join('|'));
                            }}
                            className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white placeholder-gray-500 min-h-[120px] leading-relaxed resize-y focus:border-brand-green focus:bg-white/[0.07] focus:shadow-md focus:shadow-brand-green/5 transition-all"
                            placeholder="검색엔진 노출을 위한 설명문구를 입력하세요."
                          />
                        </div>

                        {/* Menu Show/Hide Toggler Option */}
                        {activeSeoSubpage !== 'seo/main' ? (
                          <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                            <div className="space-y-0.5">
                              <span className="text-[11px] font-bold text-gray-400 block">메뉴 노출 설정</span>
                              <span className="text-[9px] text-gray-500 block">이 메뉴를 사용자 페이지(GNB/LNB)에서 보이지 않게 합니다.</span>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={isHidden}
                                onChange={(e) => setIsHidden(e.target.checked)}
                                className="sr-only peer"
                              />
                              <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-400 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-green"></div>
                              <span className="ml-3 text-[11px] font-extrabold text-white">
                                {isHidden ? '숨김 처리됨' : '정상 노출'}
                              </span>
                            </label>
                          </div>
                        ) : (
                          <div className="pt-4 border-t border-white/10 space-y-4">
                            <div className="flex items-center justify-between">
                              <div className="space-y-0.5">
                                <span className="text-[11px] font-bold text-gray-400 block">메인페이지 PRODUCT LIST 쇼케이스 섹션 노출 설정</span>
                                <span className="text-[9px] text-gray-500 block">메인페이지에서 '기술과 혁신으로' 애니메이션 및 대표의약품 5종 쇼케이스(PRODUCT LIST)를 숨김 처리합니다.</span>
                              </div>
                              <label className="relative inline-flex items-center cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={isMainProductsHidden}
                                  onChange={(e) => handleToggleMainProducts(e.target.checked)}
                                  className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-400 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-green"></div>
                                <span className={`ml-3 text-[11px] font-extrabold ${isMainProductsHidden ? 'text-amber-400' : 'text-brand-green'}`}>
                                  {isMainProductsHidden ? '숨김 처리됨' : '정상 노출'}
                                </span>
                              </label>
                            </div>

                            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                              <div className="space-y-0.5">
                                <span className="text-[11px] font-bold text-gray-400 block">상단 헤더 ENG(영문) 버튼 숨기기/보이기</span>
                                <span className="text-[9px] text-gray-500 block">상단 우측 KOR | ENG 언어 전환 버튼과 모바일 메뉴의 영문 홈페이지 버튼을 숨깁니다. 영문 버전 오픈 시 해제하면 KOR | ENG가 노출됩니다.</span>
                              </div>
                              <label className="relative inline-flex items-center cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={isEngButtonHidden}
                                  onChange={(e) => handleToggleEngButton(e.target.checked)}
                                  className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-400 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-green"></div>
                                <span className={`ml-3 text-[11px] font-extrabold ${isEngButtonHidden ? 'text-amber-400' : 'text-brand-green'}`}>
                                  {isEngButtonHidden ? '숨김 처리됨' : '정상 노출'}
                                </span>
                              </label>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right: Live Preview Panel */}
                    <div className="lg:col-span-7 2xl:col-span-8 bg-[#0a1120]/65 border border-white/10 rounded-2xl p-5 md:p-6 shadow-sm space-y-4 min-w-0">
                      <h3 className="text-sm font-extrabold text-white pb-2 border-b border-white/10">SEO 검색엔진 미리보기</h3>
                      <div className="border border-dashed border-white/15 rounded-2xl p-5 bg-white/[0.01] min-h-[300px] flex items-center justify-center">
                        <div className="bg-[#0d1527] border border-white/10 rounded-2xl p-5 shadow-2xl max-w-md w-full space-y-2 text-left relative overflow-hidden">
                          <span className="text-[10px] text-gray-400 block font-semibold">Google 검색결과 예시</span>
                          <h4 className="text-blue-400 hover:underline font-bold text-base md:text-lg cursor-pointer leading-tight truncate">
                            {staticContent.split('|')[0] || '페이지 타이틀'}
                          </h4>
                          <span className="text-brand-green text-[10px] block truncate font-mono">
                            https://www.dspharm.com{activeSeoSubpage === 'seo/main' ? '' : `/${activeSeoSubpage.replace('seo/', '')}`}
                          </span>
                          <p className="text-gray-300 text-xs leading-relaxed line-clamp-3">
                            {staticContent.split('|')[2] || '검색엔진 노출을 위한 설명문구가 여기에 표시됩니다.'}
                          </p>
                          <div className="pt-2 border-t border-white/10 flex flex-wrap gap-1.5">
                            {(staticContent.split('|')[1] || '').split(',').map((k, idx) => {
                              const kw = k.trim();
                              if (!kw) return null;
                              return (
                                <span key={idx} className="bg-white/5 text-gray-300 border border-white/10 px-2 py-0.5 rounded text-[10px] font-semibold">
                                  #{kw}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {/* Case G: Admin Users Management (Super Admin Only) */}
              {currentSubPath === 'admin-users' && currentUser?.role === 'super_admin' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
                    <div className="flex items-center gap-2.5">
                      <h3 className="text-sm font-extrabold text-white">
                        등록된 관리자 계정 목록
                      </h3>
                      {adminUsers.filter((u) => u.is_locked).length > 0 && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30">
                          <Lock size={11} />
                          <span>잠김 계정 {adminUsers.filter((u) => u.is_locked).length}건</span>
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        setAdminError('');
                        setAdminModalMode('create');
                        setEditingAdminId(null);
                        setEditingAdminLocked(false);
                        setEditingAdminInactiveDays(0);
                        setNewAdminName('');
                        setNewAdminUsername('');
                        setNewAdminPassword('');
                        setNewAdminRole('editor');
                        setNewAdminMustChangePassword(true);
                        setShowAdminModal(true);
                      }}
                      className="inline-flex items-center space-x-1.5 bg-brand-green hover:bg-brand-green-dark text-white font-bold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer shadow-md shadow-brand-green/10"
                    >
                      <Plus size={14} />
                      <span>신규 관리자 등록</span>
                    </button>
                  </div>

                  <div className="bg-[#0a1120]/65 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs md:text-sm">
                        <thead className="bg-white/[0.03] border-b border-white/10 text-gray-400 font-bold uppercase tracking-wider">
                          <tr>
                            <th className="px-5 py-4 w-[14%]">이름</th>
                            <th className="px-5 py-4 w-[16%]">로그인 ID</th>
                            <th className="px-5 py-4 w-[13%]">권한 등급</th>
                            <th className="px-5 py-4 w-[18%]">계정 상태</th>
                            <th className="px-5 py-4 w-[13%]">최근 접속일</th>
                            <th className="px-5 py-4 w-[11%]">생성일</th>
                            <th className="px-5 py-4 w-[15%] text-right">관리</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-gray-300 font-medium">
                          {adminUsers.length > 0 ? (
                            adminUsers.map(user => (
                              <tr key={user.id} className="hover:bg-white/[0.04] border-b border-white/5 last:border-0 transition-colors cursor-pointer">
                                <td className="px-5 py-4 font-bold text-white whitespace-nowrap" onClick={() => openEditAdminModal(user)}>{user.name}</td>
                                <td className="px-5 py-4 font-mono text-gray-450 whitespace-nowrap" onClick={() => openEditAdminModal(user)}>{user.username}</td>
                                <td className="px-5 py-4 whitespace-nowrap" onClick={() => openEditAdminModal(user)}>
                                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase border ${
                                    user.role === 'super_admin'
                                      ? 'bg-rose-500/10 text-rose-450 border-rose-500/20'
                                      : user.role === 'editor'
                                      ? 'bg-brand-green/20 text-brand-green border-brand-green/30'
                                      : user.role === 'connect_editor'
                                      ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                                      : 'bg-gray-400/10 text-gray-400 border-gray-400/20'
                                  }`}>
                                    {user.role === 'super_admin'
                                      ? '최고관리자'
                                      : user.role === 'editor'
                                      ? '콘텐츠관리자'
                                      : user.role === 'connect_editor'
                                      ? '뉴스룸관리자'
                                      : '조회권한자'}
                                  </span>
                                </td>
                                <td className="px-5 py-4 whitespace-nowrap" onClick={() => openEditAdminModal(user)}>
                                  {user.is_locked ? (
                                    <span
                                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30"
                                      title="90일 이상 장기 미접속으로 계정이 잠겼습니다."
                                    >
                                      <Lock size={11} />
                                      <span>잠김 ({user.inactive_days}일 미접속)</span>
                                    </span>
                                  ) : (
                                    <div className="inline-flex items-center gap-1.5">
                                      <span className="inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                                        정상
                                      </span>
                                      {user.must_change_password && (
                                        <span
                                          className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30"
                                          title="로그인 시 초기 임시비밀번호 변경 안내 팝업이 표시됩니다."
                                        >
                                          임시비밀번호
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </td>
                                <td className="px-5 py-4 text-xs text-gray-400 whitespace-nowrap" onClick={() => openEditAdminModal(user)}>
                                  {user.last_login_at ? new Date(user.last_login_at).toLocaleDateString() : '접속 이력 없음'}
                                </td>
                                <td className="px-5 py-4 text-xs text-gray-500 whitespace-nowrap" onClick={() => openEditAdminModal(user)}>
                                  {new Date(user.created_at).toLocaleDateString()}
                                </td>
                                <td className="px-5 py-4 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center justify-end gap-2">
                                    {user.is_locked && (
                                      <button
                                        type="button"
                                        disabled={unlockingAdminId === user.id}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleUnlockAdminUser(user);
                                        }}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/35 text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50"
                                        title="장기 미접속 계정 잠금 해제"
                                      >
                                        <Unlock size={12} />
                                        <span>{unlockingAdminId === user.id ? '해제 중...' : '잠금 해제'}</span>
                                      </button>
                                    )}
                                    {user.username !== 'admin' && user.username !== currentUser?.username ? (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleDeleteAdminUser(user.id);
                                        }}
                                        className="text-gray-500 hover:text-red-450 p-1 transition-colors cursor-pointer"
                                        title="계정 삭제"
                                      >
                                        <Trash2 size={14} />
                                      </button>
                                    ) : (
                                      <span className="text-[10px] text-gray-600 font-semibold px-1">삭제불가</span>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={7} className="text-center py-12 text-gray-500 text-xs">
                                등록된 관리자 계정이 없습니다.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Case Activity Logs: Admin Audit Logs (Super Admin Only) */}
              {currentSubPath === 'activity-logs' && currentUser?.role === 'super_admin' && (
                <AdminActivityLogsView />
              )}

              {/* Case Backup: Backup Settings (Super Admin Only) */}
              {currentSubPath === 'backup-settings' && currentUser?.role === 'super_admin' && (
                <AdminBackupSettingsView
                  backupLogs={backupLogs}
                  onRefreshLogs={fetchBackupLogs}
                />
              )}

              {/* Case H: Popups Management */}
              {currentSubPath === 'popups' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-white/10">
                    <h3 className="text-sm font-extrabold text-white">
                      팝업 관리
                    </h3>
                    <button
                      onClick={() => {
                        setFormMode('create');
                        setPopupTitle('');
                        setPopupContent('');
                        setPopupLinkUrl('');
                        setPopupStartDate('');
                        setPopupEndDate('');
                        setPopupIsActive(true);
                        setPopupWidth(400);
                        setPopupHeight(400);
                        setPopupTop(100);
                        setPopupLeft(100);
                        setShowFormModal(true);
                      }}
                      className="inline-flex items-center space-x-1.5 bg-brand-green hover:bg-brand-green-dark text-white font-bold px-4 py-2 rounded-lg text-xs transition-colors cursor-pointer shadow-md shadow-brand-green/10"
                    >
                      <Plus size={14} />
                      <span>신규 팝업 등록</span>
                    </button>
                  </div>

                  <div className="bg-[#0a1120]/65 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-md">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs md:text-sm">
                        <thead className="bg-white/[0.03] border-b border-white/10 text-gray-400 font-bold uppercase tracking-wider">
                          <tr>
                            <th className="px-5 py-4 w-[10%]">상태</th>
                            <th className="px-5 py-4 w-[35%]">제목</th>
                            <th className="px-5 py-4 w-[25%]">노출 기간</th>
                            <th className="px-5 py-4 w-[15%]">등록일</th>
                            <th className="px-5 py-4 w-[15%] text-right">관리</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 text-gray-300 font-medium">
                          {popups.length > 0 ? (
                            popups.map(p => (
                              <tr key={p.id} className="hover:bg-white/[0.04] border-b border-white/5 last:border-0 transition-colors">
                                <td className="px-5 py-4">
                                  <span className={`px-2 py-1 rounded text-[10px] font-black uppercase border ${p.is_active ? 'bg-brand-green/20 text-brand-green border-brand-green/30' : 'bg-gray-500/20 text-gray-400 border-gray-500/30'}`}>
                                    {p.is_active ? '활성' : '비활성'}
                                  </span>
                                </td>
                                <td className="px-5 py-4 font-bold text-white">
                                  <span
                                    onClick={() => {
                                      setFormMode('edit');
                                      setActiveItem(p);
                                      setPopupTitle(p.title);
                                      setPopupContent(p.content || '');
                                      setPopupLinkUrl(p.link_url || '');
                                      setPopupStartDate(p.start_date ? new Date(p.start_date).toISOString().slice(0, 10) : '');
                                      setPopupEndDate(p.end_date ? new Date(p.end_date).toISOString().slice(0, 10) : '');
                                      setPopupIsActive(!!p.is_active);
                                      setPopupWidth(p.width || 400);
                                      setPopupHeight(p.height || 400);
                                      setPopupTop(p.top_pos || 100);
                                      setPopupLeft(p.left_pos || 100);
                                      setShowFormModal(true);
                                    }}
                                    className="cursor-pointer hover:text-brand-green hover:underline transition-colors"
                                  >
                                    {p.title}
                                  </span>
                                </td>
                                <td className="px-5 py-4 text-xs text-gray-400">
                                  {p.start_date ? new Date(p.start_date).toLocaleDateString() : '무기한'} ~ <br/>
                                  {p.end_date ? new Date(p.end_date).toLocaleDateString() : '무기한'}
                                </td>
                                <td className="px-5 py-4 text-xs text-gray-500">
                                  {new Date(p.created_at).toLocaleDateString()}
                                </td>
                                <td className="px-5 py-4 text-right space-x-2">
                                  <button
                                    onClick={() => {
                                      setFormMode('edit');
                                      setActiveItem(p);
                                      setPopupTitle(p.title);
                                      setPopupContent(p.content || '');
                                      setPopupLinkUrl(p.link_url || '');
                                      setPopupStartDate(p.start_date ? new Date(p.start_date).toISOString().slice(0, 10) : '');
                                      setPopupEndDate(p.end_date ? new Date(p.end_date).toISOString().slice(0, 10) : '');
                                      setPopupIsActive(!!p.is_active);
                                      setPopupWidth(p.width || 400);
                                      setPopupHeight(p.height || 400);
                                      setPopupTop(p.top_pos || 100);
                                      setPopupLeft(p.left_pos || 100);
                                      setShowFormModal(true);
                                    }}
                                    className="text-gray-400 hover:text-white p-1 transition-colors cursor-pointer"
                                  >
                                    <Edit size={14} />
                                  </button>
                                  <button
                                    onClick={async () => {
                                      if (confirm('이 팝업을 삭제하시겠습니까?')) {
                                        try {
                                          const res = await fetch(`/api/management/popups?id=${p.id}`, { method: 'DELETE' });
                                          if (res.ok) fetchPopups();
                                        } catch (e) {
                                          console.error(e);
                                        }
                                      }
                                    }}
                                    className="text-gray-500 hover:text-red-450 p-1 transition-colors cursor-pointer"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={5} className="text-center py-12 text-gray-500 text-xs">
                                등록된 팝업이 없습니다.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Case MainSettings: 메인페이지 섹션 노출 관리 */}
              {currentSubPath === 'main-settings' && (
                <div className="space-y-6">
                  <div className="bg-[#0a1120]/65 border border-white/10 rounded-2xl p-6 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10 mb-6">
                      <div>
                        <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                          <Layers className="w-5 h-5 text-brand-green" />
                          메인페이지 섹션 노출 관리
                        </h3>
                        <p className="text-xs text-gray-400 mt-1">
                          메인페이지(국문 / 영문)에 노출되는 주요 섹션의 표시 여부를 자유롭게 제어합니다.
                        </p>
                      </div>
                      <a
                        href="/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition-colors cursor-pointer self-start sm:self-auto"
                      >
                        <Globe className="w-3.5 h-3.5 text-brand-green" />
                        <span>메인페이지 바로가기</span>
                      </a>
                    </div>

                    {/* Section 1: PRODUCT LIST 쇼케이스 */}
                    <div className="bg-[#0d1527] border border-white/10 rounded-2xl p-6 hover:border-white/20 transition-all">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-start gap-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 mt-0.5 border ${
                            isMainProductsHidden 
                              ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' 
                              : 'bg-brand-green/10 border-brand-green/20 text-brand-green'
                          }`}>
                            <Sparkles className="w-6 h-6" />
                          </div>
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <h4 className="text-sm font-bold text-white">
                                제품리스트 (PRODUCT LIST) 쇼케이스 섹션
                              </h4>
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                                isMainProductsHidden
                                  ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                                  : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                              }`}>
                                {isMainProductsHidden ? '현재 숨김 처리됨' : '현재 정상 노출 중'}
                              </span>
                            </div>
                            <p className="text-xs text-gray-300 leading-relaxed">
                              메인 화면 스크롤 시 나타나는 <strong className="text-brand-green">"기술과 혁신으로 DASAN 건강한 내일을 만듭니다"</strong> 인트로 애니메이션과 <strong className="text-white">PRODUCT LIST 대표 완제의약품 5종 쇼케이스</strong> 영역입니다.
                            </p>
                            <p className="text-[11px] text-gray-500">
                              * 숨김 처리 시 사용자 메인 화면(국문/영문)에서 해당 섹션과 우측 플로팅 네비게이터의 '제품리스트' 버튼이 자동으로 숨겨집니다.
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-end shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-white/5">
                          <label className="relative inline-flex items-center cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={isMainProductsHidden}
                              onChange={(e) => handleToggleMainProducts(e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-12 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-400 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-green"></div>
                            <span className={`ml-3 text-xs font-black min-w-[70px] ${
                              isMainProductsHidden ? 'text-amber-400' : 'text-brand-green'
                            }`}>
                              {isMainProductsHidden ? '숨김 처리됨' : '정상 노출'}
                            </span>
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Section 2: 상단 헤더 ENG(영문) 버튼 노출 */}
                    <div className="bg-[#0d1527] border border-white/10 rounded-2xl p-6 hover:border-white/20 transition-all mt-4">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-start gap-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 mt-0.5 border ${
                            isEngButtonHidden 
                              ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' 
                              : 'bg-brand-green/10 border-brand-green/20 text-brand-green'
                          }`}>
                            <Globe className="w-6 h-6" />
                          </div>
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <h4 className="text-sm font-bold text-white">
                                상단 메뉴 ENG(영문) 버튼 노출
                              </h4>
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                                isEngButtonHidden
                                  ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                                  : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                              }`}>
                                {isEngButtonHidden ? '현재 숨김 처리됨' : '현재 정상 노출 중'}
                              </span>
                            </div>
                            <p className="text-xs text-gray-300 leading-relaxed">
                              사용자 페이지 우측 상단의 <strong className="text-brand-green">KOR | ENG</strong> 언어 전환 버튼 및 모바일 메뉴의 영문 홈페이지 버튼 표시 여부를 제어합니다.
                            </p>
                            <p className="text-[11px] text-gray-500">
                              * 영문 홈페이지 정식 오픈 전에는 숨김 상태를 유지하고, 오픈 시 토글을 해제하면 즉시 KOR | ENG 버튼이 노출됩니다.
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-end shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-white/5">
                          <label className="relative inline-flex items-center cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={isEngButtonHidden}
                              onChange={(e) => handleToggleEngButton(e.target.checked)}
                              className="sr-only peer"
                            />
                            <div className="w-12 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-400 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-green"></div>
                            <span className={`ml-3 text-xs font-black min-w-[70px] ${
                              isEngButtonHidden ? 'text-amber-400' : 'text-brand-green'
                            }`}>
                              {isEngButtonHidden ? '숨김 처리됨' : '정상 노출'}
                            </span>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Case Landing: Dashboard Summary Overview */}
              {currentSubPath === '' && (
                <div className="space-y-8">
                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                    <div className="bg-[#0a1120]/65 border border-white/10 rounded-2xl p-5 shadow-sm space-y-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">일일 방문자수</span>
                      <div className="flex items-baseline space-x-2">
                        <span className="text-3xl font-black text-brand-green drop-shadow-[0_0_8px_rgba(55,154,53,0.3)]">
                          {dashboardStats?.todayCount ?? 0}
                        </span>
                        {(() => {
                          const today = dashboardStats?.todayCount ?? 0;
                          const yesterday = dashboardStats?.yesterdayCount ?? 0;
                          const diff = today - yesterday;
                          if (diff >= 0) {
                            return <span className="text-[10px] text-emerald-400 font-bold">▲ {diff}명</span>;
                          } else {
                            return <span className="text-[10px] text-rose-400 font-bold">▼ {Math.abs(diff)}명</span>;
                          }
                        })()}
                      </div>
                      <p className="text-[10px] text-gray-400">어제 ({dashboardStats?.yesterdayCount ?? 0}명) 대비</p>
                    </div>
                    <div 
                      onClick={() => {
                        setSelectedVisitorDate(null);
                        setShowVisitorModal(true);
                      }}
                      className="bg-[#0a1120]/65 border border-white/10 rounded-2xl p-5 shadow-sm space-y-2 hover:border-brand-cyan hover:shadow-xs transition-all cursor-pointer group"
                    >
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block group-hover:text-brand-cyan transition-colors">누적 방문자수 (IP 기준)</span>
                      <div className="flex items-baseline space-x-2">
                        <span className="text-3xl font-black text-brand-cyan drop-shadow-[0_0_8px_rgba(0,163,224,0.3)]">
                          {Number(dashboardStats?.totalCount ?? 0).toLocaleString()}
                        </span>
                        <span className="text-[10px] text-brand-teal font-extrabold uppercase">전체 누적</span>
                      </div>
                      <p className="text-[10px] text-gray-400 group-hover:underline">개설 이후 누적 유니크 IP 수 (클릭 시 세부내역)</p>
                    </div>
                    <div 
                      onClick={() => {
                        setInquiryCategoryFilter('all');
                        navigateTo('inquiries');
                      }}
                      className="bg-[#0a1120]/65 border border-white/10 rounded-2xl p-5 shadow-sm space-y-2 hover:border-rose-300 hover:shadow-xs transition-all cursor-pointer group"
                    >
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block group-hover:text-rose-500 transition-colors">1:1 문의 / 접수 내역</span>
                      <div className="flex items-baseline space-x-2">
                        <span className="text-3xl font-black text-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.3)]">{inquiries.length}</span>
                        <span className="text-[10px] text-gray-400 font-bold">건</span>
                      </div>
                      <p className="text-[10px] text-gray-400 group-hover:underline">문의 및 채용지원 내역 관리 이동</p>
                    </div>
                    <div 
                      className="bg-[#0a1120]/65 border border-white/10 rounded-2xl p-5 shadow-sm space-y-2 hover:border-amber-300 hover:shadow-xs transition-all relative select-none"
                    >
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">총 등록 데이터</span>
                      <div className="flex items-baseline space-x-2">
                        <span className="text-3xl font-black text-amber-500 drop-shadow-[0_0_8px_rgba(245,158,11,0.3)]">{products.length + pipelines.length}</span>
                        <span className="text-[10px] text-gray-400 font-bold">개</span>
                      </div>
                      
                      {/* 상시 노출형 프리미엄 세부 메뉴 버튼 */}
                      <div className="flex items-center space-x-2 pt-2.5 mt-2 border-t border-white/5 text-[10px] font-bold">
                        <button 
                          onClick={() => navigateTo('business/finished/search')}
                          className="flex items-center justify-center flex-1 py-2 bg-white/5 hover:bg-brand-green/10 text-gray-300 hover:text-brand-green border border-white/10 hover:border-brand-green/30 rounded-lg transition-all cursor-pointer"
                        >
                          제품 {products.length}개
                        </button>
                        <button 
                          onClick={() => navigateTo('rd/pipeline')}
                          className="flex items-center justify-center flex-1 py-2 bg-white/5 hover:bg-brand-green/10 text-gray-300 hover:text-brand-green border border-white/10 hover:border-brand-green/30 rounded-lg transition-all cursor-pointer"
                        >
                          파이프라인 {pipelines.length}개
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Charts & Graphs Row */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Visitor Trend (Bar Chart) */}
                    <div className="lg:col-span-2 bg-[#0a1120]/65 border border-white/10 rounded-2xl p-5 shadow-sm space-y-4">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">주간 방문 현황</h3>
                        <span className="text-[10px] text-gray-400 font-semibold font-mono">최근 7일 유입 지표</span>
                      </div>
                      
                      <div className="h-48 flex items-end justify-between px-2 pt-4 border-b border-white/10">
                        {(() => {
                          const stats = dashboardStats?.weeklyStats || [];
                          if (stats.length === 0) {
                            return (
                              <div className="w-full text-center pb-12 text-xs text-gray-400">
                                접속 지표 데이터 로딩 중...
                              </div>
                            );
                          }
                          const maxVal = Math.max(...stats.map((s: any) => s.count), 1);
                          return stats.map((d: any, idx: number) => {
                            const pct = Math.round((d.count / maxVal) * 80) + 10;
                            const active = idx === stats.length - 1;
                            return (
                              <div key={idx} className="flex flex-col items-center flex-1 space-y-2 group">
                                <div className="relative w-full flex justify-center h-32 items-end">
                                  <span className="absolute -top-7 scale-0 group-hover:scale-100 transition-all duration-150 bg-[#0d1527] border border-white/10 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-xl z-10">
                                    {d.count}명
                                  </span>
                                  <div 
                                    onClick={() => {
                                      setSelectedVisitorDate(d.visit_date);
                                      setShowVisitorModal(true);
                                    }}
                                    className={`w-8 rounded-t-md transition-all duration-500 cursor-pointer ${
                                      active ? 'bg-gradient-to-t from-brand-green to-brand-teal shadow-md shadow-brand-green/20' : 'bg-brand-green/20 hover:bg-brand-green/40'
                                    }`}
                                    style={{ height: `${pct}%`, minHeight: '10px' }}
                                  />
                                </div>
                                <span className={`text-[9px] font-bold tracking-tight pb-1.5 ${active ? 'text-brand-green' : 'text-gray-400'}`}>
                                  {d.visit_date}
                                </span>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>

                    {/* Page View Share (Category stats) */}
                    <div className="bg-[#0a1120]/65 border border-white/10 rounded-2xl p-5 shadow-sm space-y-4">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">메뉴 영역별 뷰 분포 (누적)</h3>
                        <span className="text-[10px] bg-brand-green/10 text-brand-green font-bold px-2 py-0.5 rounded">전체비율</span>
                      </div>
                      
                      <div className="space-y-3 pt-2">
                        {[
                          { name: 'Company (회사소개/IR/ESG)', share: dashboardStats?.categoryStats?.about?.share ?? '0%', count: dashboardStats?.categoryStats?.about?.pv ?? 0, color: 'bg-brand-cyan' },
                          { name: 'Innovation (연구분야/파이프라인)', share: dashboardStats?.categoryStats?.rd?.share ?? '0%', count: dashboardStats?.categoryStats?.rd?.pv ?? 0, color: 'bg-amber-500' },
                          { name: 'Business (제품/원료/CDMO)', share: dashboardStats?.categoryStats?.business?.share ?? '0%', count: dashboardStats?.categoryStats?.business?.pv ?? 0, color: 'bg-brand-green' },
                          { name: 'Connect (문의/뉴스룸/채용)', share: dashboardStats?.categoryStats?.contact?.share ?? '0%', count: dashboardStats?.categoryStats?.contact?.pv ?? 0, color: 'bg-brand-teal' },
                          { name: '메인화면 (/)', share: dashboardStats?.categoryStats?.main?.share ?? '0%', count: dashboardStats?.categoryStats?.main?.pv ?? 0, color: 'bg-gray-400' },
                        ].map((c, idx) => (
                          <div key={idx} className="space-y-1">
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span className="text-gray-300">{c.name}</span>
                              <span className="text-gray-400 font-mono">{c.count} PV ({c.share})</span>
                            </div>
                            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                              <div className={`h-full ${c.color} rounded-full`} style={{ width: c.share }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Logs & Contacts Row */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Visitor Log IP list */}
                    <div className="bg-[#0a1120]/65 border border-white/10 rounded-2xl p-5 shadow-sm space-y-4">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">최근 접속자 실시간 로그</h3>
                        <span className="text-[10px] text-gray-400 font-semibold font-mono">Real-time IP</span>
                      </div>
                      
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-[11px] md:text-xs">
                          <thead>
                            <tr className="text-gray-400 font-bold border-b border-gray-100 pb-2">
                              <th className="pb-2">접속 IP</th>
                              <th className="pb-2">운영체제/기기</th>
                              <th className="pb-2">방문 페이지</th>
                              <th className="pb-2 text-right">접속시간</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5 font-medium text-gray-300">
                            {(dashboardStats?.recentLogs || []).map((l: any, idx: number) => (
                              <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                                <td className="py-2.5 font-bold font-mono text-white">{l.ip}</td>
                                <td className="py-2.5 text-gray-400">{l.device}</td>
                                <td className="py-2.5 font-semibold text-brand-green">{l.page}</td>
                                <td className="py-2.5 text-right text-gray-400 font-mono">{l.time}</td>
                              </tr>
                            ))}
                            {(!dashboardStats?.recentLogs || dashboardStats.recentLogs.length === 0) && (
                              <tr>
                                <td colSpan={4} className="text-center py-8 text-gray-400 text-xs">
                                  아직 기록된 접속자 로그가 없습니다.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Recent Inquiries List */}
                    <div className="bg-[#0a1120]/65 border border-white/10 rounded-2xl p-5 shadow-sm space-y-4">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">최근 고객 문의</h3>
                        <button 
                          onClick={() => navigateTo('contact/inquiry/check')}
                          className="text-[10px] text-brand-green hover:underline font-bold"
                        >
                          전체보기
                        </button>
                      </div>

                      <div className="space-y-3 divide-y divide-white/5">
                        {inquiries.slice(0, 3).map((inq) => (
                          <div 
                            key={inq.id} 
                            onClick={() => {
                              navigateTo('contact/inquiry/check');
                            }}
                            className="pt-3 first:pt-0 group cursor-pointer space-y-1.5"
                          >
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-bold text-gray-200 group-hover:text-brand-green transition-colors">{inq.subject}</span>
                              <span className="text-[10px] text-gray-400 font-mono">{new Date(inq.created_at).toLocaleDateString()}</span>
                            </div>
                            <p className="text-[11px] text-gray-400 truncate">{inq.content || inq.message || inq.subject}</p>
                            <div className="flex items-center justify-between text-[9px] text-gray-400 font-bold">
                              <span>작성자: {inq.name} ({inq.email})</span>
                              <span className="bg-brand-teal/10 text-brand-teal border border-brand-teal/20 px-1.5 py-0.5 rounded font-black text-[9px] uppercase tracking-wider">신규접수</span>
                            </div>
                          </div>
                        ))}
                        {inquiries.length === 0 && (
                          <div className="text-center py-12 text-gray-400 text-xs">
                            등록된 고객 문의사항이 없습니다.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
        </main>

      </div>

      {/* 4. CRUD Modals */}
      {/* Phase Manager Modal */}
      {showPhaseManager && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md select-none">
          <div className="bg-[#0a1120]/90 border border-white/10 rounded-2xl w-full max-w-md p-6 space-y-6 shadow-2xl relative text-white backdrop-blur-xl">
            <h3 className="text-lg font-bold">단계 설정</h3>
            
            <div className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newPhaseName}
                  onChange={(e) => setNewPhaseName(e.target.value)}
                  placeholder="새로운 단계 이름 입력"
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg outline-none p-2 text-sm text-white focus:border-brand-green"
                  onKeyDown={(e) => e.key === 'Enter' && handleAddPhase()}
                />
                <button
                  onClick={handleAddPhase}
                  className="bg-[#1F4E78] hover:bg-[#153a5b] text-white px-4 py-2 rounded-lg font-bold text-sm transition-colors"
                >
                  추가
                </button>
              </div>

              <div className="border border-white/10 rounded-lg overflow-hidden bg-white/5">
                {editingPhases.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 text-sm">등록된 단계가 없습니다.</div>
                ) : (
                  <ul className="divide-y divide-white/10">
                    {editingPhases.map((phase, idx) => (
                      <li 
                        key={phase} 
                        draggable={true}
                        onDragStart={(e) => handleDragStart(e, idx)}
                        onDragOver={(e) => handleDragOver(e, idx)}
                        onDragEnd={handleDragEnd}
                        className={`flex items-center justify-between p-3 transition-colors cursor-grab active:cursor-grabbing select-none ${
                          draggedIndex === idx ? 'bg-white/10 opacity-50 border border-brand-green/30 rounded-lg' : 'hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <GripVertical size={14} className="text-gray-500 cursor-grab" />
                          <span className="text-sm font-semibold">{phase}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleMovePhase(idx, 'up')}
                            disabled={idx === 0}
                            className="p-1 text-gray-400 hover:text-white disabled:opacity-30"
                          >
                            ▲
                          </button>
                          <button
                            onClick={() => handleMovePhase(idx, 'down')}
                            disabled={idx === editingPhases.length - 1}
                            className="p-1 text-gray-400 hover:text-white disabled:opacity-30"
                          >
                            ▼
                          </button>
                          <button
                            onClick={() => handleRemovePhase(phase)}
                            className="p-1 ml-2 text-gray-500 hover:text-red-450 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div 
                className="flex items-center justify-between p-3.5 border border-white/10 rounded-lg bg-white/5 cursor-pointer hover:bg-white/[0.08] transition-colors"
                onClick={() => setEditingHideProjectName(!editingHideProjectName)}
              >
                <div>
                  <span className="text-xs md:text-sm font-bold block text-white">프로젝트명 컬럼 숨기기</span>
                  <span className="text-[11px] text-gray-400">체크 시 차트 및 대시보드에서 '프로젝트명' 열을 숨깁니다.</span>
                </div>
                <input
                  type="checkbox"
                  checked={editingHideProjectName}
                  onChange={(e) => setEditingHideProjectName(e.target.checked)}
                  className="w-4.5 h-4.5 accent-brand-green cursor-pointer"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>

              <p className="text-xs text-gray-400">
                주의: 단계를 삭제하면 이미 해당 단계로 등록된 프로젝트의 차트 표출에 문제가 생길 수 있습니다. 가급적 삭제보다는 이름 변경(삭제 후 동일 위치에 추가)이나 새로운 단계 추가를 권장합니다.
              </p>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-white/10">
              <button
                onClick={handleSavePhases}
                disabled={isSavingPhases}
                className="px-6 py-2 rounded-xl bg-brand-green hover:bg-brand-green-dark text-white text-sm font-bold shadow-md transition-colors disabled:opacity-50"
              >
                {isSavingPhases ? '저장 중...' : '저장하기'}
              </button>
              <button
                onClick={() => setShowPhaseManager(false)}
                className="px-4 py-2 rounded-xl text-sm font-bold text-gray-300 hover:bg-white/10 transition-colors"
              >
                취소
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Category Manager Modal */}
      {showCategoryManager && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md select-none">
          <div className="bg-[#0a1120]/90 border border-white/10 rounded-2xl w-full max-w-md p-6 space-y-6 shadow-2xl relative text-white backdrop-blur-xl">
            <h3 className="text-lg font-bold">분류 설정</h3>
            
            <div className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="새로운 분류 이름 입력 (예: 바이오의약품)"
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg outline-none p-2 text-sm text-white focus:border-brand-green"
                  onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
                />
                <button
                  onClick={handleAddCategory}
                  className="bg-[#2E7D32] hover:bg-[#1b5e20] text-white px-4 py-2 rounded-lg font-bold text-sm transition-colors cursor-pointer"
                >
                  추가
                </button>
              </div>

              <div className="border border-white/10 rounded-lg overflow-hidden bg-white/5 max-h-64 overflow-y-auto">
                {editingCategories.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 text-sm">등록된 분류가 없습니다.</div>
                ) : (
                  <ul className="divide-y divide-white/10">
                    {editingCategories.map((cat, idx) => (
                      <li 
                        key={cat} 
                        draggable={true}
                        onDragStart={(e) => handleCatDragStart(e, idx)}
                        onDragOver={(e) => handleCatDragOver(e, idx)}
                        onDragEnd={handleCatDragEnd}
                        className={`flex items-center justify-between p-3 transition-colors cursor-grab active:cursor-grabbing select-none ${
                          draggedCatIndex === idx ? 'bg-white/10 opacity-50 border border-brand-green/30 rounded-lg' : 'hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <GripVertical size={14} className="text-gray-500 cursor-grab" />
                          <span className="text-sm font-semibold">{cat}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleMoveCategory(idx, 'up')}
                            disabled={idx === 0}
                            className="p-1 text-gray-400 hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            ▲
                          </button>
                          <button
                            onClick={() => handleMoveCategory(idx, 'down')}
                            disabled={idx === editingCategories.length - 1}
                            className="p-1 text-gray-400 hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            ▼
                          </button>
                          <button
                            onClick={() => handleRemoveCategory(cat)}
                            className="p-1 ml-2 text-gray-500 hover:text-red-450 transition-colors cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <p className="text-xs text-gray-400">
                원하는 분류 명칭을 자율적으로 텍스트 입력하여 추가하거나 순서를 드래그/화살표 버튼으로 지정할 수 있습니다.
              </p>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-white/10">
              <button
                onClick={handleSaveCategories}
                disabled={isSavingCategories}
                className="px-6 py-2 rounded-xl bg-brand-green hover:bg-brand-green-dark text-white text-sm font-bold shadow-md transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isSavingCategories ? '저장 중...' : '저장하기'}
              </button>
              <button
                onClick={() => setShowCategoryManager(false)}
                className="px-4 py-2 rounded-xl text-sm font-bold text-gray-300 hover:bg-white/10 transition-colors cursor-pointer"
              >
                취소
              </button>
            </div>
          </div>
        </div>
      )}

      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md select-none">
          <div className="bg-[#0a1120]/90 border border-white/10 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 md:p-8 space-y-6 shadow-2xl relative text-white backdrop-blur-xl">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-brand-green to-brand-cyan/50" />
            <h3 className="text-lg font-black text-white tracking-tight pb-2 border-b border-white/10">
              {currentSubPath === 'contact/newsroom/media' ? (formMode === 'create' ? '새 홍보사진 등록' : '홍보사진 수정') : currentSubPath === 'business/finished/news' ? (formMode === 'create' ? '신규 제품소식 등록' : '제품소식 수정') : formMode === 'create' ? '신규 데이터 등록' : '데이터 정보 수정'}
            </h3>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              {/* Conditional Form Fields */}
              {/* Product Form */}
              {currentSubPath === 'business/finished/search' && (
                <div className="space-y-4 text-xs">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">제품 구분</label>
                    <select
                      value={prodType}
                      onChange={(e) => setProdType(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                    >
                      <option value="전문의약품" className="bg-[#0a1120] text-white">전문의약품</option>
                      <option value="일반의약품" className="bg-[#0a1120] text-white">일반의약품</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">제품명</label>
                    <input
                      type="text"
                      required
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      placeholder="제품명을 입력해 주세요."
                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">영문명</label>
                    <input
                      type="text"
                      value={prodEngName}
                      onChange={(e) => setProdEngName(e.target.value)}
                      placeholder="영문명 또는 제품 상세설명을 입력해 주세요."
                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">효능 / 효과</label>
                    <input
                      type="text"
                      required
                      value={prodEfficacy}
                      onChange={(e) => setProdEfficacy(e.target.value)}
                      placeholder="효능/효과를 입력해 주세요. (예: 혈압강하제)"
                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">자음 분류 (초성 검색용)</label>
                    <select
                      value={prodConsonant}
                      onChange={(e) => setProdConsonant(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                    >
                      {consonants.map(c => (
                        <option key={c} value={c} className="bg-[#0a1120] text-white">{c}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">계열</label>
                    <input type="text" value={prodCategory} onChange={(e) => setProdCategory(e.target.value)} placeholder="계열 (예: 순환기계)" className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold" />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">성분명</label>
                    <input type="text" value={prodIngredient} onChange={(e) => setProdIngredient(e.target.value)} placeholder="성분명" className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold" />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">함량</label>
                    <input type="text" value={prodContent} onChange={(e) => setProdContent(e.target.value)} placeholder="함량 (예: 75mg)" className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold" />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">대조약</label>
                    <input type="text" value={prodReferenceDrug} onChange={(e) => setProdReferenceDrug(e.target.value)} placeholder="대조약" className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold" />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">상세 효능/효과</label>
                    <textarea value={prodEfficacyDetail} onChange={(e) => setProdEfficacyDetail(e.target.value)} placeholder="상세 효능/효과" className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold min-h-[80px]" />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">성상</label>
                    <input type="text" value={prodAppearance} onChange={(e) => setProdAppearance(e.target.value)} placeholder="성상" className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold" />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">성분/함량 상세</label>
                    <textarea value={prodIngredientDetail} onChange={(e) => setProdIngredientDetail(e.target.value)} placeholder="성분/함량 상세" className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold min-h-[80px]" />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">용법/용량</label>
                    <textarea value={prodUsageCapacity} onChange={(e) => setProdUsageCapacity(e.target.value)} placeholder="용법/용량" className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold min-h-[80px]" />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">저장방법</label>
                    <input type="text" value={prodStorageMethod} onChange={(e) => setProdStorageMethod(e.target.value)} placeholder="저장방법" className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold" />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">포장단위</label>
                    <input type="text" value={prodPackagingUnit} onChange={(e) => setProdPackagingUnit(e.target.value)} placeholder="포장단위" className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold" />
                  </div>
                  <div className="space-y-1 flex gap-4">
                    <div className="flex-1 space-y-1">
                      <label className="font-bold text-gray-400 block">보험코드</label>
                      <input type="text" value={prodInsuranceCode} onChange={(e) => setProdInsuranceCode(e.target.value)} placeholder="보험코드" className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <label className="font-bold text-gray-400 block">보험약가(원)</label>
                      <input type="text" value={prodInsurancePrice} onChange={(e) => setProdInsurancePrice(e.target.value)} placeholder="보험약가 (예: 700, 비급여 등)" className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">의약정보/주의사항</label>
                    <textarea value={prodPrecautions} onChange={(e) => setProdPrecautions(e.target.value)} placeholder="의약정보/주의사항" className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold min-h-[80px]" />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">약학정보원 상세 링크 (URL)</label>
                    <input type="text" value={prodDrugInfoUrl} onChange={(e) => setProdDrugInfoUrl(e.target.value)} placeholder="https://www.health.kr/drug/..." className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold" />
                  </div>
                  <div className="space-y-1 mt-2">
                    <label className="font-bold text-gray-400 block">첨부파일(제품 안내 브로셔/설명서 등)</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="file"
                        id="prod-file-upload"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          
                          setUploadingProdFile(true);
                          const formData = new FormData();
                          formData.append('file', file);
                          
                          try {
                            const res = await fetch('/api/upload?removeBg=true', {
                              method: 'POST',
                              body: formData,
                            });
                            
                            if (res.ok) {
                              const data = await res.json();
                              setProdFileUrl(data.url);
                              setProdFileName(data.name);
                            } else {
                              alert('파일 업로드에 실패했습니다.');
                            }
                          } catch (err) {
                            console.error('File upload error:', err);
                            alert('업로드 도중 오류가 발생했습니다.');
                          } finally {
                            setUploadingProdFile(false);
                          }
                        }}
                      />
                      <label
                        htmlFor="prod-file-upload"
                        className="px-3.5 py-2.5 bg-white/5 border border-white/10 text-white rounded-xl font-bold hover:bg-white/10 cursor-pointer transition-colors block text-center text-xs"
                      >
                        {uploadingProdFile ? '업로드 중...' : '파일 선택'}
                      </label>
                      {prodFileName && (
                        <div className="flex flex-col space-y-2">
                          {prodFileUrl && /\.(jpg|jpeg|png|gif|webp|svg)($|\?)/i.test(prodFileUrl) && (
                            <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-white/10 bg-white">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={prodFileUrl} alt="Preview" className="w-full h-full object-contain p-1" />
                            </div>
                          )}
                          <div className="flex items-center space-x-2 bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
                            <span className="font-semibold text-gray-300 truncate max-w-[250px]">{prodFileName}</span>
                            <button
                              type="button"
                              onClick={() => {
                                setProdFileUrl('');
                                setProdFileName('');
                              }}
                              className="text-red-500 hover:text-red-700 font-bold px-1.5 py-0.5 rounded hover:bg-red-50 cursor-pointer text-sm"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Pipeline Form */}
              {currentSubPath === 'rd/pipeline' && (
                <div className="space-y-4 text-xs">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">분류</label>
                    <select
                      value={pipeCategory}
                      onChange={(e) => setPipeCategory(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                    >
                      {dynamicCategories.map(cat => (
                        <option key={cat} value={cat} className="bg-[#0a1120] text-white">{cat}</option>
                      ))}
                      {pipeCategory && !dynamicCategories.includes(pipeCategory) && (
                        <option value={pipeCategory} className="bg-[#0a1120] text-white">{pipeCategory}</option>
                      )}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">프로젝트명</label>
                    <input
                      type="text"
                      required
                      value={pipeProject}
                      onChange={(e) => setPipeProject(e.target.value)}
                      placeholder="예: SLIM2403"
                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">적응증</label>
                    <input
                      type="text"
                      required
                      value={pipeDisease}
                      onChange={(e) => setPipeDisease(e.target.value)}
                      placeholder="예: 비만치료제"
                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">단계</label>
                    <select
                      value={pipePhase}
                      onChange={(e) => setPipePhase(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                    >
                      {dynamicPhases.map(ph => (
                        <option key={ph} value={ph} className="bg-[#0a1120] text-white">{ph}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">협력 기관</label>
                    <input
                      type="text"
                      value={pipePartner}
                      onChange={(e) => setPipePartner(e.target.value)}
                      placeholder="협력 기관을 입력해 주세요. (공란 가능)"
                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                    />
                  </div>
                </div>
              )}

              {/* Media Room Form (홍보사진 전용) */}
              {currentSubPath === 'contact/newsroom/media' && (
                <div className="space-y-4 text-xs">
                  {/* Photo Upload Area */}
                  <div className="space-y-2">
                    <label className="font-bold text-gray-300 flex items-center space-x-1.5">
                      <span>홍보 사진 등록</span>
                      <span className="text-brand-green font-bold text-[11px]">(필수)</span>
                    </label>
                    <input
                      type="file"
                      id="media-photo-upload"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;

                        if (!file.type.startsWith('image/')) {
                          alert('이미지 파일(JPG, PNG, WebP 등)만 업로드할 수 있습니다.');
                          return;
                        }

                        setUploadingFile(true);
                        const formData = new FormData();
                        formData.append('file', file);

                        try {
                          const res = await fetch('/api/upload', {
                            method: 'POST',
                            body: formData,
                          });

                          if (res.ok) {
                            const data = await res.json();
                            setNewsFileUrl(data.url);
                            setNewsFileName(data.name);
                          } else {
                            alert('사진 업로드에 실패했습니다.');
                          }
                        } catch (err) {
                          console.error('File upload error:', err);
                          alert('사진 업로드 중 오류가 발생했습니다.');
                        } finally {
                          setUploadingFile(false);
                        }
                      }}
                    />

                    {newsFileUrl ? (
                      <div className="rounded-2xl border border-brand-green/40 bg-white/[0.03] p-4 flex flex-col md:flex-row items-center gap-4">
                        <div className="relative w-40 h-28 rounded-xl overflow-hidden border border-white/10 bg-black/50 flex-shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={newsFileUrl}
                            alt="Preview"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 space-y-2 w-full">
                          <p className="text-gray-300 font-semibold text-xs truncate max-w-md">
                            {newsFileName || '업로드된 사진'}
                          </p>
                          <div className="flex items-center space-x-2">
                            <label
                              htmlFor="media-photo-upload"
                              className="px-3 py-1.5 bg-brand-green/20 border border-brand-green/40 text-brand-green rounded-lg text-xs font-bold hover:bg-brand-green/30 cursor-pointer transition-colors"
                            >
                              {uploadingFile ? '업로드 중...' : '사진 변경'}
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setNewsFileUrl('');
                                setNewsFileName('');
                              }}
                              className="px-3 py-1.5 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg text-xs font-bold hover:bg-red-500/20 cursor-pointer transition-colors"
                            >
                              사진 삭제
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <label
                        htmlFor="media-photo-upload"
                        className="border-2 border-dashed border-white/20 hover:border-brand-green rounded-2xl p-6 text-center cursor-pointer transition-colors bg-white/[0.02] hover:bg-brand-green/5 flex flex-col items-center justify-center space-y-2 group block"
                      >
                        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 group-hover:text-brand-green group-hover:scale-110 transition-all">
                          <UploadCloud size={20} />
                        </div>
                        <p className="text-xs font-bold text-gray-300 group-hover:text-brand-green transition-colors">
                          {uploadingFile ? '사진 업로드 중...' : '클릭하여 홍보사진 파일 선택 (JPG, PNG, WebP 등)'}
                        </p>
                        <p className="text-[11px] text-gray-500">
                          권장 비율 16:10, 고해상도 이미지 권장
                        </p>
                      </label>
                    )}
                  </div>

                  {/* Title */}
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">
                      홍보자료 제목 <span className="text-brand-green font-bold text-[11px]">(필수)</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={newsTitle}
                      onChange={(e) => setNewsTitle(e.target.value)}
                      placeholder="예: 다산제약 최첨단 cGMP 스마트 생산시설 준공식"
                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                    />
                  </div>

                  {/* Description / Content (Optional) */}
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">
                      상세 설명 <span className="text-gray-500 font-normal text-[11px]">(선택 사항)</span>
                    </label>
                    <textarea
                      value={newsContent}
                      onChange={(e) => setNewsContent(e.target.value)}
                      rows={4}
                      placeholder="사진에 대한 설명을 입력해 주세요 (선택 사항)"
                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold resize-none"
                    />
                  </div>
                </div>
              )}

              {/* Standard News / Board Form */}
              {(currentSubPath === 'contact/newsroom/press' ||
                currentSubPath === 'about/ir/announcement' ||
                currentSubPath === 'about/ir/financial' ||
                currentSubPath === 'about/ir/news' ||
                currentSubPath === 'business/finished/news') && (
                <div className="space-y-4 text-xs">
                  {currentSubPath === 'business/finished/news' && (
                    <div className="space-y-1">
                      <label className="font-bold text-gray-400 block">구분</label>
                      <select
                        value={newsSubCategory}
                        onChange={(e) => setNewsSubCategory(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                      >
                        <option value="신제품" className="bg-[#0a1120] text-white">신제품</option>
                        <option value="허가변경" className="bg-[#0a1120] text-white">허가변경</option>
                        <option value="낱알변경" className="bg-[#0a1120] text-white">낱알변경</option>
                        <option value="기타변경" className="bg-[#0a1120] text-white">기타변경</option>
                      </select>
                    </div>
                  )}
                  {currentSubPath === 'contact/newsroom/press' && (
                    <label className="flex items-center gap-2.5 p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer select-none hover:bg-white/[0.07] transition-colors">
                      <input
                        type="checkbox"
                        checked={newsSubCategory === '공지'}
                        onChange={(e) => setNewsSubCategory(e.target.checked ? '공지' : '보도자료')}
                        className="w-4 h-4 accent-[#84bd00] rounded cursor-pointer"
                      />
                      <span className="text-xs md:text-sm font-semibold text-white">상단 공지 고정</span>
                      <span className="text-[11px] text-gray-400">체크 시 보도자료 게시판 최상단에 공지로 고정됩니다.</span>
                    </label>
                  )}
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">제목</label>
                    <input
                      type="text"
                      required
                      value={newsTitle}
                      onChange={(e) => setNewsTitle(e.target.value)}
                      placeholder="제목을 입력해 주세요."
                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">내용</label>
                    <RichTextEditor
                      value={newsContent}
                      onChange={(value) => setNewsContent(value)}
                      placeholder="본문 내용을 상세히 적어 주세요."
                    />
                  </div>
                  <div className="space-y-1 mt-2">
                    <label className="font-bold text-gray-400 block">첨부파일</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="file"
                        id="news-file-upload"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          
                          setUploadingFile(true);
                          const formData = new FormData();
                          formData.append('file', file);
                          
                          try {
                            const res = await fetch('/api/upload', {
                              method: 'POST',
                              body: formData,
                            });
                            
                            if (res.ok) {
                              const data = await res.json();
                              setNewsFileUrl(data.url);
                              setNewsFileName(data.name);
                            } else {
                              alert('파일 업로드에 실패했습니다.');
                            }
                          } catch (err) {
                            console.error('File upload error:', err);
                            alert('업로드 도중 오류가 발생했습니다.');
                          } finally {
                            setUploadingFile(false);
                          }
                        }}
                      />
                      <label
                        htmlFor="news-file-upload"
                        className="px-3.5 py-2.5 bg-white/5 border border-white/10 text-white rounded-xl font-bold hover:bg-white/10 cursor-pointer transition-colors block text-center text-xs"
                      >
                        {uploadingFile ? '업로드 중...' : '파일 선택'}
                      </label>
                      {newsFileName && (
                        <div className="flex flex-col space-y-2">
                          {newsFileUrl && /\.(jpg|jpeg|png|gif|webp|svg)($|\?)/i.test(newsFileUrl) && (
                            <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-white/10 bg-white">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={newsFileUrl} alt="Preview" className="w-full h-full object-contain p-1" />
                            </div>
                          )}
                          <div className="flex items-center space-x-2 bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
                            <span className="font-semibold text-gray-300 truncate max-w-[250px]">{newsFileName}</span>
                            <button
                              type="button"
                              onClick={() => {
                                setNewsFileUrl('');
                                setNewsFileName('');
                              }}
                              className="text-red-500 hover:text-red-700 font-bold px-1.5 py-0.5 rounded hover:bg-red-50 cursor-pointer text-sm"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {currentSubPath === 'contact/careers/jobs' && (
                <div className="space-y-4 text-xs">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">공고명 (제목)</label>
                    <input
                      type="text"
                      required
                      value={newsTitle}
                      onChange={(e) => setNewsTitle(e.target.value)}
                      placeholder="공고명을 입력해 주세요."
                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="font-bold text-gray-400 block">채용 구분</label>
                      <select
                        value={jobType}
                        onChange={(e) => setJobType(e.target.value)}
                        className="w-full bg-[#0a1120] border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                      >
                        <option value="신입" className="bg-[#0a1120] text-white">신입</option>
                        <option value="경력" className="bg-[#0a1120] text-white">경력</option>
                        <option value="신입/경력" className="bg-[#0a1120] text-white">신입/경력</option>
                        <option value="계약직" className="bg-[#0a1120] text-white">계약직</option>
                        <option value="인턴" className="bg-[#0a1120] text-white">인턴</option>
                      </select>
                    </div>
                    <div className="space-y-1 md:col-span-2">
                      <label className="font-bold text-gray-400 block">자격 요건</label>
                      <input
                        type="text"
                        required
                        value={jobQualifications}
                        onChange={(e) => setJobQualifications(e.target.value)}
                        placeholder="예: 학사 이상, 관련 분야 3년 이상"
                        className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">마감일</label>
                    <input
                      type="text"
                      required
                      value={jobDeadline}
                      onChange={(e) => setJobDeadline(e.target.value)}
                      placeholder="예: D-15 또는 상시채용"
                      className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-gray-400 block">상세 내용 (상세 공고 내용)</label>
                    <RichTextEditor
                      value={jobDescription}
                      onChange={(value) => setJobDescription(value)}
                      placeholder="상세한 모집요강 및 지원방법을 입력해 주세요."
                    />
                  </div>
                  <div className="space-y-1 mt-2">
                    <label className="font-bold text-gray-400 block">첨부파일 (채용 공고문 등)</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="file"
                        id="news-file-upload"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          
                          setUploadingFile(true);
                          const formData = new FormData();
                          formData.append('file', file);
                          
                          try {
                            const res = await fetch('/api/upload', {
                              method: 'POST',
                              body: formData,
                            });
                            
                            if (res.ok) {
                              const data = await res.json();
                              setNewsFileUrl(data.url);
                              setNewsFileName(data.name);
                            } else {
                              alert('파일 업로드에 실패했습니다.');
                            }
                          } catch (err) {
                            console.error('File upload error:', err);
                            alert('업로드 도중 오류가 발생했습니다.');
                          } finally {
                            setUploadingFile(false);
                          }
                        }}
                      />
                      <label
                        htmlFor="news-file-upload"
                        className="px-3.5 py-2.5 bg-white/5 border border-white/10 text-white rounded-xl font-bold hover:bg-white/10 cursor-pointer transition-colors block text-center text-xs"
                      >
                        {uploadingFile ? '업로드 중...' : '파일 선택'}
                      </label>
                      {newsFileName && (
                        <div className="flex flex-col space-y-2">
                          {newsFileUrl && /\.(jpg|jpeg|png|gif|webp|svg)($|\?)/i.test(newsFileUrl) && (
                            <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-white/10 bg-white">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={newsFileUrl} alt="Preview" className="w-full h-full object-contain p-1" />
                            </div>
                          )}
                          <div className="flex items-center space-x-2 bg-white/5 px-3 py-1.5 rounded-xl border border-white/10">
                            <span className="font-semibold text-gray-300 truncate max-w-[250px]">{newsFileName}</span>
                            <button
                              type="button"
                              onClick={() => {
                                setNewsFileUrl('');
                                setNewsFileName('');
                              }}
                              className="text-red-500 hover:text-red-700 font-bold px-1.5 py-0.5 rounded hover:bg-red-50 cursor-pointer text-sm"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Popups Form Fields */}
              {currentSubPath === 'popups' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 mb-1.5 ml-1">제목 <span className="text-red-400">*</span></label>
                    <input
                      type="text"
                      required
                      value={popupTitle}
                      onChange={e => setPopupTitle(e.target.value)}
                      className="w-full bg-[#0a1120] border border-white/10 text-white rounded-xl px-4 py-2.5 font-semibold text-xs focus:ring-2 focus:ring-brand-green/50 focus:border-brand-green/50 outline-none transition-all placeholder:text-gray-600"
                      placeholder="팝업 제목을 입력하세요"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 mb-1.5 ml-1">내용 (에디터)</label>
                    <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
                      <RichTextEditor
                        value={popupContent}
                        onChange={setPopupContent}
                        placeholder="팝업 내용 또는 이미지를 입력하세요"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 mb-1.5 ml-1">연결 링크 URL (선택)</label>
                    <input
                      type="text"
                      value={popupLinkUrl}
                      onChange={e => setPopupLinkUrl(e.target.value)}
                      className="w-full bg-[#0a1120] border border-white/10 text-white rounded-xl px-4 py-2.5 font-semibold text-xs focus:ring-2 focus:ring-brand-green/50 focus:border-brand-green/50 outline-none transition-all placeholder:text-gray-600"
                      placeholder="https://..."
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 mb-1.5 ml-1">노출 시작일 (선택)</label>
                      <CustomDatePicker
                        value={popupStartDate}
                        onChange={setPopupStartDate}
                        placeholder="시작일 (YYYY-MM-DD)"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 mb-1.5 ml-1">노출 종료일 (선택)</label>
                      <CustomDatePicker
                        value={popupEndDate}
                        onChange={setPopupEndDate}
                        placeholder="종료일 (YYYY-MM-DD)"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 mb-1.5 ml-1">크기 (너비 x 높이)</label>
                      <div className="flex space-x-2">
                        <input
                          type="number"
                          value={popupWidth}
                          onChange={e => setPopupWidth(Number(e.target.value))}
                          placeholder="가로"
                          className="w-full bg-[#0a1120] border border-white/10 text-white rounded-xl px-4 py-2.5 font-semibold text-xs focus:ring-2 focus:ring-brand-green/50 focus:border-brand-green/50 outline-none transition-all"
                        />
                        <input
                          type="number"
                          value={popupHeight}
                          onChange={e => setPopupHeight(Number(e.target.value))}
                          placeholder="세로"
                          className="w-full bg-[#0a1120] border border-white/10 text-white rounded-xl px-4 py-2.5 font-semibold text-xs focus:ring-2 focus:ring-brand-green/50 focus:border-brand-green/50 outline-none transition-all"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 mb-1.5 ml-1">위치 (상단 x 좌측)</label>
                      <div className="flex space-x-2">
                        <input
                          type="number"
                          value={popupTop}
                          onChange={e => setPopupTop(Number(e.target.value))}
                          placeholder="Top"
                          className="w-full bg-[#0a1120] border border-white/10 text-white rounded-xl px-4 py-2.5 font-semibold text-xs focus:ring-2 focus:ring-brand-green/50 focus:border-brand-green/50 outline-none transition-all"
                        />
                        <input
                          type="number"
                          value={popupLeft}
                          onChange={e => setPopupLeft(Number(e.target.value))}
                          placeholder="Left"
                          className="w-full bg-[#0a1120] border border-white/10 text-white rounded-xl px-4 py-2.5 font-semibold text-xs focus:ring-2 focus:ring-brand-green/50 focus:border-brand-green/50 outline-none transition-all"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 pt-2">
                    <input
                      type="checkbox"
                      id="popupIsActive"
                      checked={popupIsActive}
                      onChange={e => setPopupIsActive(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 text-brand-green focus:ring-brand-green bg-white/5"
                    />
                    <label htmlFor="popupIsActive" className="text-xs font-bold text-gray-300 cursor-pointer">
                      사용자 페이지에 즉시 노출 (활성화)
                    </label>
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex items-center justify-end space-x-3 pt-2 text-xs">
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-brand-green hover:bg-brand-green-dark text-white font-bold cursor-pointer shadow-md shadow-brand-green/10 hover:scale-[1.02] transition-all text-xs"
                >
                  {formMode === 'create' ? '등록하기' : '저장하기'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-white/10 hover:bg-white/10 text-gray-400 hover:text-white font-bold cursor-pointer transition-colors text-xs"
                >
                  취소
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Admin User Create Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md select-none animate-fade-in">
          <div className="bg-[#0a1120]/90 border border-white/10 rounded-2xl w-full max-w-md p-6 md:p-8 space-y-6 shadow-2xl relative text-white backdrop-blur-xl">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-brand-green to-brand-cyan/50" />
            <h3 className="text-lg font-black text-white tracking-tight pb-2 border-b border-white/10">
              {adminModalMode === 'edit' ? '관리자 정보 수정' : '신규 관리자 계정 등록'}
            </h3>

            {adminError && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-xs text-red-400 font-semibold">
                ⚠️ {adminError}
              </div>
            )}

            {adminModalMode === 'edit' && editingAdminLocked && editingAdminId !== null && (
              <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-start gap-2 text-xs text-rose-200">
                  <Lock size={14} className="text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-rose-300">90일 장기 미접속으로 잠긴 계정입니다.</p>
                    <p className="text-[11px] text-rose-200/80 mt-0.5">
                      최근 {editingAdminInactiveDays}일간 접속 이력이 없어 로그인이 차단되었습니다.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={unlockingAdminId === editingAdminId}
                  onClick={() =>
                    handleUnlockAdminUser({
                      id: editingAdminId,
                      name: newAdminName,
                      username: newAdminUsername,
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shrink-0 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Unlock size={12} />
                  <span>{unlockingAdminId === editingAdminId ? '해제 중...' : '잠금 해제'}</span>
                </button>
              </div>
            )}

            <form onSubmit={handleCreateAdminUser} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 block">이름</label>
                <input
                  type="text"
                  required
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  placeholder="관리자 이름을 입력하세요."
                  className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 block">로그인 ID</label>
                <input
                  type="text"
                  required
                  value={newAdminUsername}
                  onChange={(e) => setNewAdminUsername(e.target.value)}
                  placeholder="로그인에 사용할 ID를 입력하세요."
                  className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 block">
                  비밀번호 {adminModalMode === 'edit' && <span className="text-[10px] text-brand-green font-bold">(변경시에만 입력)</span>}
                </label>
                <input
                  type="password"
                  required={adminModalMode === 'create'}
                  value={newAdminPassword}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewAdminPassword(val);
                    if (adminModalMode === 'edit' && val.trim() !== '' && newAdminUsername !== currentUser?.username) {
                      setNewAdminMustChangePassword(true);
                    }
                  }}
                  placeholder={adminModalMode === 'edit' ? "비밀번호 변경 시에만 입력하세요." : "비밀번호를 입력하세요."}
                  className="w-full bg-white/5 border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                />
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-white/5 border border-white/10 cursor-pointer select-none hover:bg-white/[0.07] transition-colors">
                <input
                  type="checkbox"
                  checked={newAdminMustChangePassword}
                  onChange={(e) => setNewAdminMustChangePassword(e.target.checked)}
                  className="w-4 h-4 accent-[#84bd00] rounded cursor-pointer shrink-0"
                />
                <span className="text-[11px] text-gray-300 leading-snug">
                  <strong className="text-white block">초기 임시비밀번호 변경 안내 표시</strong>
                  다음 로그인 시 사용자가 직접 새 비밀번호로 변경할 수 있는 안내 팝업을 표시합니다.
                </span>
              </label>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 block">권한 등급 설정</label>
                <select
                  value={newAdminRole}
                  onChange={(e) => setNewAdminRole(e.target.value)}
                  className="w-full bg-[#0a1120] border border-white/10 rounded-xl outline-none p-3 text-xs md:text-sm text-white focus:border-brand-green focus:bg-white/[0.07] transition-all font-semibold"
                >
                  <option value="super_admin" className="bg-[#0a1120] text-white">최고관리자 (전체 권한)</option>
                  <option value="editor" className="bg-[#0a1120] text-white">콘텐츠관리자 (등록/수정 권한)</option>
                  <option value="connect_editor" className="bg-[#0a1120] text-white">뉴스룸관리자 (보도자료/홍보자료실 권한)</option>
                  <option value="viewer" className="bg-[#0a1120] text-white">조회권한자 (조회만 가능)</option>
                </select>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-end space-x-3 pt-2 text-xs">
                <button
                  type="submit"
                  disabled={creatingAdmin}
                  className="px-4 py-2.5 rounded-xl bg-brand-green hover:bg-brand-green-dark text-white font-bold cursor-pointer shadow-md shadow-brand-green/10 hover:scale-[1.02] transition-all text-xs disabled:opacity-50"
                >
                  {creatingAdmin ? '저장 중...' : (adminModalMode === 'edit' ? '저장하기' : '등록하기')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAdminModal(false);
                    setAdminModalMode('create');
                    setEditingAdminId(null);
                  }}
                  className="px-4 py-2.5 rounded-xl border border-white/10 hover:bg-white/10 text-gray-400 hover:text-white font-bold cursor-pointer transition-colors text-xs"
                >
                  취소
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* 누적 방문자 상세 모달 */}
      {showVisitorModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#0a1120] border border-white/10 w-full max-w-lg rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-black text-white">누적 방문자 상세 내역 (IP 기준)</h3>
              <button 
                onClick={() => setShowVisitorModal(false)}
                className="text-gray-400 hover:text-white transition-colors cursor-pointer text-xs"
              >
                ✕
              </button>
            </div>
            
            <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/5 text-gray-400 font-bold">
                    <th className="py-2.5">방문일 (년월일)</th>
                    <th className="py-2.5 pl-4">방문 IP 목록</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {(dashboardStats?.uniqueVisitors || [])
                    .filter((v: any) => !selectedVisitorDate || v.visit_date.endsWith(selectedVisitorDate.replace('/', '-')))
                    .map((v: any, idx: number) => (
                    <tr key={idx} className="text-gray-300 hover:bg-white/5 transition-colors">
                      <td className="py-3 font-mono font-bold text-brand-cyan align-top">{v.visit_date}</td>
                      <td className="py-3 font-mono text-[10px] pl-4 space-y-1.5 max-w-[260px]">
                        <div className="space-y-1.5 flex flex-col">
                          {v.pc_ips && v.pc_ips.split(',').map((ip: string, i: number) => (
                            <div key={`pc-${i}`} className="flex items-center space-x-1.5">
                              <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-1.5 py-0.5 rounded-[4px] text-[8px] font-black shrink-0 w-[46px] text-center">PC</span>
                              <span className="text-gray-300 w-28">{ip.trim()}</span>
                              <span className="text-gray-500 font-bold ml-1 text-right w-16">1명</span>
                            </div>
                          ))}
                          {v.mobile_ips && v.mobile_ips.split(',').map((ip: string, i: number) => (
                            <div key={`mob-${i}`} className="flex items-center space-x-1.5">
                              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded-[4px] text-[8px] font-black shrink-0 w-[46px] text-center">모바일</span>
                              <span className="text-gray-300 w-28">{ip.trim()}</span>
                              <span className="text-gray-500 font-bold ml-1 text-right w-16">1명</span>
                            </div>
                          ))}
                          {!v.pc_ips && !v.mobile_ips && (
                            <span className="text-gray-500">-</span>
                          )}
                        </div>
                        <div className="mt-2 pt-2 border-t border-white/10 flex items-center space-x-1.5">
                          <span className="w-[46px] shrink-0"></span>
                          <span className="w-28"></span>
                          <span className="text-white font-bold ml-1 text-right w-16 whitespace-nowrap">
                            총 {v.visitor_count}명
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(!dashboardStats?.uniqueVisitors || dashboardStats.uniqueVisitors.length === 0) && (
                    <tr>
                      <td colSpan={2} className="py-8 text-center text-gray-500">
                        방문 기록이 없습니다.
                      </td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr className="border-t border-white/20 bg-white/5">
                    <td className="py-4 font-bold text-gray-300 text-center">전체 합계</td>
                    <td className="py-4 pl-4">
                      <div className="flex items-center space-x-1.5">
                        <span className="w-[46px] shrink-0"></span>
                        <span className="w-28"></span>
                        <span className="text-emerald-400 font-bold ml-1 text-right w-16 whitespace-nowrap">
                          총 {selectedVisitorDate
                            ? (dashboardStats?.uniqueVisitors || [])
                                .filter((v: any) => v.visit_date.endsWith(selectedVisitorDate.replace('/', '-')))
                                .reduce((sum: number, v: any) => sum + Number(v.visitor_count || 0), 0)
                            : (dashboardStats?.totalCount || 0)}명
                        </span>
                      </div>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="flex justify-end pt-2 border-t border-white/10">
              <button 
                onClick={() => setShowVisitorModal(false)}
                className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white text-xs font-bold rounded-xl border border-white/10 transition-all cursor-pointer"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Email Resend Modal */}
      {showResendModal && resendInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-[#0b1329] border border-white/15 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 text-white animate-fade-in-up">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <Mail size={16} />
                </div>
                <h3 className="text-sm font-bold text-white">알림 메일 재발송</h3>
              </div>
              <button
                onClick={() => !isResendingEmail && setShowResendModal(false)}
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs bg-white/5 p-4 rounded-xl border border-white/10">
              <div>
                <span className="text-[10px] text-gray-400 uppercase font-bold block mb-0.5">제목</span>
                <span className="text-white font-semibold">{resendInquiry.subject}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase font-bold block mb-0.5">작성자 / 지원자</span>
                  <span className="text-gray-200">{resendInquiry.name}</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 uppercase font-bold block mb-0.5">접수 일시</span>
                  <span className="text-gray-200">{new Date(resendInquiry.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-300 block">
                수신 이메일 주소 <span className="text-emerald-400">*</span>
              </label>
              <input
                type="text"
                value={resendTargetEmail}
                onChange={(e) => setResendTargetEmail(e.target.value)}
                placeholder="예: insa@dspharm.com, jssong@dspharm.com"
                disabled={isResendingEmail}
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 bg-white/5 focus:bg-white/10 focus:border-emerald-500 text-xs text-white outline-none transition-all placeholder:text-gray-500 font-mono"
              />
              <p className="text-[11px] text-gray-400">
                쉼표(,)로 구분하여 여러 명의 수신자에게 동시에 발송할 수 있습니다.
              </p>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2 border-t border-white/10">
              <button
                type="button"
                disabled={isResendingEmail}
                onClick={() => setShowResendModal(false)}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-bold rounded-xl border border-white/10 transition-all cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                disabled={isResendingEmail || !resendTargetEmail.trim()}
                onClick={handleConfirmResendEmail}
                className="inline-flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md shadow-emerald-900/30"
              >
                {isResendingEmail ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    <span>발송 중...</span>
                  </>
                ) : (
                  <>
                    <Send size={13} />
                    <span>지금 재발송하기</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Password Change Modal (Initial Temp Password / 180-Day Expiry Prompt & Manual Change) */}
      <AdminPasswordChangeModal
        open={showPasswordModal}
        mode={passwordModalMode}
        username={currentUser?.username}
        userName={currentUser?.name}
        daysSinceChange={passwordAgeDays}
        onSuccess={() => {
          setShowPasswordModal(false);
          setPasswordAgeDays(0);
          try {
            sessionStorage.removeItem('dasan_pwd_notice_deferred');
          } catch {}
        }}
        onClose={() => {
          if ((passwordModalMode === 'expired' || passwordModalMode === 'initial') && currentUser?.username) {
            try {
              sessionStorage.setItem('dasan_pwd_notice_deferred', currentUser.username);
            } catch {}
          }
          setShowPasswordModal(false);
        }}
      />
    </div>
  );
}
