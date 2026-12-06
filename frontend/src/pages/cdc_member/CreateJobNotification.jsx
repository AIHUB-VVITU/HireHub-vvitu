import { useState, useEffect } from 'react';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import {  Box,
  Paper,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Stack,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Grid,
  IconButton,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  CircularProgress,
  Alert,
  AlertTitle,
  useTheme
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Save as SaveIcon,
  Send as SendIcon,
  Edit as EditIcon,
  ThumbUp as ThumbUpIcon
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  getNotificationById, 
  createNotification, 
  updateNotification 
} from '../../services/jobNotificationService';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { getPlacementTeamMembers } from '../../services/cdcService';
import { getBranches } from '../../services/metaService';
import { ACADEMIC_YEARS, BRANCHES } from '../../utils/constants';
import { pageBackgroundStyle, pageShellSx, heroSectionStyle, elevatedSurfaceStyle } from '../../theme/designSystem';

const DRIVE_CATEGORY_OPTIONS = ['On-Campus', 'Off-Campus'];
const GENDER_ELIGIBILITY_OPTIONS = ['Male', 'Female', 'Transgender', 'Other'];
const ALL_BRANCHES_TOKEN = '__ALL__';

const sanitizeWhatsAppMarkdown = (text) => String(text || '')
  .replace(/\*\*(.+?)\*\*/g, '$1')
  .replace(/__(.+?)__/g, '$1')
  .replace(/~~(.+?)~~/g, '$1')
  .replace(/\s*[-*_]{3,}\s*/g, '\n')
  .trim();

const CreateJobNotification = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { id } = useParams();
  
  const isEditMode = !!id;
  const [existingNotification, setExistingNotification] = useState(null);
  const [isLoadingNotification, setIsLoadingNotification] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Real-time timestamp
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update time every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);
  
  // Current date with timestamp to milliseconds
  const getCurrentDateTime = () => {
    const now = new Date();
    return now.toISOString();
  };

  const normalizeSalaryRange = (salaryRange, extras = {}) => {
    const fallback = { minSalary: '', maxSalary: '', currency: 'INR' };
    const currencyHint = extras.currency || 'INR';

    if (!salaryRange && (extras.min != null || extras.max != null)) {
      const minSalary = extras.min != null && extras.min !== '' ? String(extras.min) : '';
      const maxSalary = extras.max != null && extras.max !== '' ? String(extras.max) : minSalary;
      if (minSalary || maxSalary) {
        return {
          minSalary: minSalary || maxSalary,
          maxSalary: maxSalary || minSalary,
          currency: currencyHint,
        };
      }
    }

    if (!salaryRange) {
      return fallback;
    }

    if (typeof salaryRange === 'object') {
      const minSalary = String(salaryRange.minSalary ?? salaryRange.min ?? extras.min ?? '').trim();
      const maxSalary = String(salaryRange.maxSalary ?? salaryRange.max ?? extras.max ?? '').trim();
      const currency = salaryRange.currency || extras.currency || 'INR';

      if (minSalary && maxSalary) {
        return { minSalary, maxSalary, currency };
      }

      if (minSalary && !maxSalary) {
        return { minSalary, maxSalary: minSalary, currency };
      }

      if (!minSalary && maxSalary) {
        return { minSalary: maxSalary, maxSalary, currency };
      }

      return fallback;
    }

    if (typeof salaryRange === 'string') {
      let currency = currencyHint;
      if (/\$|USD/i.test(salaryRange)) currency = 'USD';
      else if (/€|EUR/i.test(salaryRange)) currency = 'EUR';
      else if (/₹|INR|Rs/i.test(salaryRange)) currency = 'INR';

      const cleaned = salaryRange
        .replace(/₹|\$|€|INR|USD|EUR|LPA|lpa|per annum/gi, '')
        .trim();

      const rangeMatch = cleaned.match(/([\d.]+)\s*-\s*([\d.]+)/);
      if (rangeMatch) {
        return { minSalary: rangeMatch[1], maxSalary: rangeMatch[2], currency };
      }

      const singleMatch = cleaned.match(/([\d.]+)/);
      if (singleMatch) {
        return { minSalary: singleMatch[1], maxSalary: singleMatch[1], currency };
      }
    }

    return fallback;
  };

  const normalizeYearOption = (raw) => {
    const value = String(raw || '').trim().toLowerCase();
    if (!value) return '';
    if (['1', '1st', 'first', 'first year', '1st year', 'year 1'].includes(value)) return '1st Year';
    if (['2', '2nd', 'second', 'second year', '2nd year', 'year 2'].includes(value)) return '2nd Year';
    if (['3', '3rd', 'third', 'third year', '3rd year', 'year 3'].includes(value)) return '3rd Year';
    if (['4', '4th', 'final', 'final year', '4th year', 'year 4'].includes(value)) return 'Final Year';
    // Already canonical
    if (Object.values(ACADEMIC_YEARS).map((y) => y.toLowerCase()).includes(value)) {
      return Object.values(ACADEMIC_YEARS).find((y) => y.toLowerCase() === value);
    }
    return String(raw).trim();
  };

  const normalizeYearsList = (years) => {
    const list = Array.isArray(years) ? years : (typeof years === 'string' ? years.split(',') : []);
    return [...new Set(list.map(normalizeYearOption).filter(Boolean))];
  };

  const normalizeDocumentsList = (docs) => {
    const list = Array.isArray(docs)
      ? docs
      : (typeof docs === 'string' ? docs.split(',').map((d) => d.trim()).filter(Boolean) : []);
    return list.map((doc) => {
      const raw = String(doc || '').trim();
      if (/^id\s*card$/i.test(raw) || /^id$/i.test(raw)) return 'ID Proof';
      return raw;
    });
  };

  const normalizeLocationsList = (data) => {
    const source = Array.isArray(data?.locations) && data.locations.length
      ? data.locations
      : data?.location;
    let list = [];
    if (Array.isArray(source)) list = source;
    else if (typeof source === 'string') list = source.split(/[,;]/).map((l) => l.trim()).filter(Boolean);
    return list.filter((loc) => loc && !/^not\s*specified$/i.test(loc));
  };

  const isSectionValueFilled = (value) => {
    if (value == null) return false;
    if (typeof value === 'string') return value.trim() !== '';
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === 'object') {
      if ('minSalary' in value || 'maxSalary' in value) {
        return Boolean(value.minSalary && value.maxSalary);
      }
      return Object.keys(value).length > 0;
    }
    return Boolean(value);
  };

  const normalizeDriveCategoryValue = (value) => {
    const normalized = String(value || '').trim().toLowerCase();
    if (normalized === 'on-campus' || normalized === 'on campus') return 'On-Campus';
    if (normalized === 'off-campus' || normalized === 'off campus') return 'Off-Campus';
    return value || '';
  };

  const formatDriveCategoryLabel = (value) => {
    const normalized = String(value || '').trim().toLowerCase();
    if (!normalized || normalized === 'all') return 'On-Campus';
    if (normalized === 'on-campus' || normalized === 'on campus') return 'On-Campus';
    if (normalized === 'off-campus' || normalized === 'off campus') return 'Off-Campus';
    return String(value).replace(/\s+/g, '-');
  };

  const formatGenderLabel = (genderEligibility) => {
    if (Array.isArray(genderEligibility)) {
      return genderEligibility.length > 0 ? genderEligibility.join(', ') : 'All Genders';
    }

    const normalized = String(genderEligibility || '').trim();
    if (!normalized || normalized.toLowerCase() === 'all') {
      return 'All Genders';
    }

    return normalized;
  };

  const getInitialFormData = () => {
    if (existingNotification) {
      // Handle both old string format and new structured format
      let eligibility = {
        branches: [],
        minCgpa: null,
        maxBacklogs: null,
        genderEligibility: []
      };
      
      if (existingNotification.eligibilityCriteria) {
        if (typeof existingNotification.eligibilityCriteria === 'object') {
          eligibility = { ...eligibility, ...existingNotification.eligibilityCriteria };
        }
      }
      
      return {
        dateCreated: existingNotification.createdAt || getCurrentDateTime(),
        cdcMember: existingNotification.cdcMember || '',
        pointOfContact: existingNotification.pointOfContact || existingNotification.contactEmail || '',
        company: existingNotification.company || '',
        jobRole: existingNotification.jobRole || '',
        jobDescription: existingNotification.jobDescription || '',
        driveCategory: normalizeDriveCategoryValue(existingNotification.driveCategory || existingNotification.driveType || 'On-Campus'),
        jobType: existingNotification.jobType || '',
        requiredSkills: existingNotification.requiredSkills || [],
        benefits: existingNotification.benefits || [],
        eligibilityCriteria: eligibility,
        requiredDocuments: existingNotification.requiredDocuments 
          ? (typeof existingNotification.requiredDocuments === 'string' 
              ? existingNotification.requiredDocuments.split(',').map(d => d.trim()).filter(d => d) 
              : existingNotification.requiredDocuments)
          : [],
        selectionProcess: existingNotification.selectionProcess || '',
        salaryRange: normalizeSalaryRange(existingNotification.salaryRange),
        applicationDeadline: existingNotification.applicationDeadline 
          ? existingNotification.applicationDeadline.split('T')[0]
          : '',
        location: Array.isArray(existingNotification.location) 
          ? existingNotification.location 
          : (existingNotification.location ? [existingNotification.location] : []),
        status: existingNotification.status || 'Active',
        contactName: existingNotification.contactName || '',
        contactDesignation: existingNotification.contactDesignation || '',
        contactEmail: existingNotification.contactEmail || '',
        contactPhone: existingNotification.contactPhone || '',
        contactOfficeHours: existingNotification.contactOfficeHours || '9:00 AM - 5:00 PM',
        applyType: existingNotification.applyType === 'EXTERNAL' ? 'EXTERNAL' : 'INTERNAL',
        externalApplyUrl: existingNotification.externalApplyUrl || '',
        externalInstructions: existingNotification.externalInstructions || '',
        requiresProof: Boolean(existingNotification.requiresProof),
      };
    }
    return {
      dateCreated: getCurrentDateTime(),
      cdcMember: '',
      pointOfContact: '',
      company: '',
      jobRole: '',
      jobDescription: '',
      driveCategory: 'On-Campus',
      jobType: '',
      requiredSkills: [],
      benefits: [],
      eligibilityCriteria: {
        branches: [],
        minCgpa: null,
        maxBacklogs: null,
        genderEligibility: [],
        allowedYears: []
      },
      requiredDocuments: [],
      selectionProcess: '',
      salaryRange: { minSalary: '', maxSalary: '', currency: 'INR' },
      applicationDeadline: '',
      location: [],
      status: 'Active',
      contactName: '',
      contactDesignation: '',
      contactEmail: '',
      contactPhone: '',
      contactOfficeHours: '9:00 AM - 5:00 PM',
      applyType: 'INTERNAL',
      externalApplyUrl: '',
      externalInstructions: '',
      requiresProof: false,
    };
  };

  const [formData, setFormData] = useState(getInitialFormData());

  const getInitialSectionStatus = () => {
    if (existingNotification) {
      const branches = existingNotification.eligibilityCriteria?.branches;
      const hasBranches = Array.isArray(branches) && (branches.length > 0 || branches.includes(ALL_BRANCHES_TOKEN));
      const isEligibilityFilled = existingNotification.eligibilityCriteria && 
        (typeof existingNotification.eligibilityCriteria === 'object' 
          ? (hasBranches || existingNotification.eligibilityCriteria.minCgpa || 
             existingNotification.eligibilityCriteria.minCGPA ||
             existingNotification.eligibilityCriteria.maxBacklogs !== null ||
             existingNotification.eligibilityCriteria.genderEligibility)
          : true); // Legacy string format
      
      return {
        company: existingNotification.company ? 'completed' : 'incomplete',
        driveCategory: existingNotification.driveCategory ? 'completed' : 'incomplete',
        jobRole: existingNotification.jobRole ? 'completed' : 'incomplete',
        jobDescription: existingNotification.jobDescription ? 'completed' : 'incomplete',
        jobType: existingNotification.jobType ? 'completed' : 'incomplete',
        requiredSkills: existingNotification.requiredSkills?.length > 0 ? 'completed' : 'incomplete',
        benefits: existingNotification.benefits?.length > 0 ? 'completed' : 'incomplete',
        eligibilityCriteria: isEligibilityFilled ? 'completed' : 'incomplete',
        requiredDocuments: (existingNotification.requiredDocuments && 
          ((typeof existingNotification.requiredDocuments === 'string' && existingNotification.requiredDocuments.trim()) ||
           (Array.isArray(existingNotification.requiredDocuments) && existingNotification.requiredDocuments.length > 0)))
          ? 'completed' : 'incomplete',
        selectionProcess: existingNotification.selectionProcess ? 'completed' : 'incomplete',
        salaryRange: existingNotification.salaryRange ? 'completed' : 'incomplete',
        applicationDeadline: existingNotification.applicationDeadline ? 'completed' : 'incomplete',
        location: existingNotification.location ? 'completed' : 'incomplete',
        contactCard: (existingNotification.contactName && existingNotification.contactEmail) ? 'completed' : 'incomplete'
      };
    }
    return {
      company: 'incomplete',
      driveCategory: 'completed',
      jobRole: 'incomplete',
      jobDescription: 'incomplete',
      jobType: 'incomplete',  // User must actively select job type
      requiredSkills: 'incomplete',
      benefits: 'incomplete',
      eligibilityCriteria: 'incomplete',
      requiredDocuments: 'incomplete',
      selectionProcess: 'incomplete',
      salaryRange: 'incomplete',
      applicationDeadline: 'incomplete',
      location: 'incomplete',
      contactCard: 'incomplete'
    };
  };

  const [sectionStatus, setSectionStatus] = useState(getInitialSectionStatus());

  const [expanded, setExpanded] = useState('company');
  const [customSkill, setCustomSkill] = useState('');
  const [customBenefit, setCustomBenefit] = useState('');
  const [customDocument, setCustomDocument] = useState('');
  const [customLocation, setCustomLocation] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [loadDraftDialogOpen, setLoadDraftDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Selection rounds state
  const [selectionRounds, setSelectionRounds] = useState([
    { id: 1, name: '', editable: false }
  ]);
  const [editingRoundId, setEditingRoundId] = useState(null);
  const [editingRoundName, setEditingRoundName] = useState('');

  // Placement team members for CDC member selection
  const { user } = useAuth();
  const jobsListPath = user?.role === 'cdc_director' ? '/director/drives' : '/cdc/jobs';
  const { data: placementMembersData, isLoading: placementMembersLoading } = useQuery({
    queryKey: ['placement-team-members'],
    queryFn: getPlacementTeamMembers,
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  });

  const { data: branchesData, isLoading: branchesLoading } = useQuery({
    queryKey: ['branches'],
    queryFn: getBranches,
    enabled: true,
    staleTime: 5 * 60 * 1000,
  });

  const availableBranchCodes = Array.isArray(branchesData?.branches)
    ? branchesData.branches.map((branch) => branch.code).filter(Boolean)
    : [];

  useEffect(() => {
    if (!availableBranchCodes.length) return;
    setFormData((prev) => {
      const branches = prev.eligibilityCriteria?.branches;
      if (!Array.isArray(branches) || !branches.length) return prev;

      if (branches.includes(ALL_BRANCHES_TOKEN)) {
        return {
          ...prev,
          eligibilityCriteria: {
            ...prev.eligibilityCriteria,
            branches: availableBranchCodes
          }
        };
      }

      const mapped = branches
        .map((b) => String(b || '').trim().toUpperCase())
        .filter((code) => availableBranchCodes.includes(code));

      // If mapping wiped everything but we had values, treat as all branches
      const nextBranches = mapped.length > 0 ? mapped : availableBranchCodes;
      const same =
        nextBranches.length === branches.length &&
        nextBranches.every((b, i) => b === branches[i]);
      if (same) return prev;

      return {
        ...prev,
        eligibilityCriteria: {
          ...prev.eligibilityCriteria,
          branches: nextBranches
        }
      };
    });
  }, [availableBranchCodes.join('|')]);

  useEffect(() => {
    if (!placementMembersData || !placementMembersData.members || formData.cdcMember) return;
    const norm = (s='') => String(s || '').trim().toLowerCase().replace(/^mr\.?\s+|^mrs\.?\s+|^ms\.?\s+|^dr\.?\s+|^prof\.?\s+/i, '');
    const found = placementMembersData.members.find(m => (m.email || '').toLowerCase() === (user?.email || '').toLowerCase());
    if (found) {
      setFormData(prev => ({ ...prev, cdcMember: found.email }));
    } else {
      const foundByName = placementMembersData.members.find(m => norm(m.name) === norm(user?.name));
      if (foundByName) setFormData(prev => ({ ...prev, cdcMember: foundByName.email }));
    }
  }, [placementMembersData, user]);

  // Default pointOfContact to logged-in member on CREATE only (never overwrite edit hydration)
  useEffect(() => {
    if (isEditMode) return;
    if (!placementMembersData || !placementMembersData.members) return;
    if (formData.pointOfContact) return;
    const userEmail = (user?.email || '').toLowerCase();
    const found = placementMembersData.members.find(m => (m.email || '').toLowerCase() === userEmail);
    if (found) {
      setFormData(prev => ({ ...prev, pointOfContact: found.email }));
      setSectionStatus(prev => ({ ...prev, contactCard: 'completed' }));
      return;
    }
    const norm = (s='') => String(s || '').trim().toLowerCase().replace(/^mr\.?\s+|^mrs\.?\s+|^ms\.?\s+|^dr\.?\s+|^prof\.?\s+/i, '');
    const foundByName = placementMembersData.members.find(m => norm(m.name) === norm(user?.name));
    if (foundByName) {
      setFormData(prev => ({ ...prev, pointOfContact: foundByName.email }));
      setSectionStatus(prev => ({ ...prev, contactCard: 'completed' }));
    }
  }, [isEditMode, placementMembersData, user, formData.pointOfContact]);

  // When Point of Contact is selected from the directory, sync contact card fields
  useEffect(() => {
    if (!formData.pointOfContact || !placementMembersData || !placementMembersData.members) return;
    const sel = placementMembersData.members.find(m =>
      (m.email || m.id) === formData.pointOfContact
      || m.id === formData.pointOfContact
      || (m.email || '').toLowerCase() === (formData.pointOfContact || '').toLowerCase()
    );
    if (!sel) return;

    const nameStr = (sel.name || '').toString().trim();
    const strippedName = nameStr.replace(/^((mr|mrs|ms|dr|prof)\.?\s+)/i, '').trim();

    setFormData(prev => ({
      ...prev,
      contactName: strippedName || prev.contactName,
      contactDesignation: sel.designation || prev.contactDesignation,
      contactEmail: sel.email || prev.contactEmail,
      contactPhone: sel.phone || prev.contactPhone,
    }));
    setSectionStatus(prev => ({ ...prev, contactCard: 'completed' }));
  }, [formData.pointOfContact, placementMembersData]);

  const DRAFT_KEY = 'cdc_job_notification_draft'; // legacy local-only blob
  const DRAFT_META_KEY = 'cdc_drive_draft_meta'; // { id, savedAt } server draft pointer
  const [serverDraftId, setServerDraftId] = useState(null);

  // Predefined skill options
  const predefinedSkills = [
    'JavaScript', 'Python', 'Java', 'React', 'Node.js', 
    'Angular', 'SQL', 'MongoDB', 'AWS', 'Docker',
    'Communication', 'Leadership', 'Problem Solving'
  ];

  // Predefined benefits
  const predefinedBenefits = [
    'Health Insurance', 'Work from Home', 'Flexible Hours',
    'Professional Development', 'Gym Membership', 'Free Meals',
    'Performance Bonus', 'Stock Options'
  ];

  // Predefined documents
  const predefinedDocuments = [
    'Resume', 'Cover Letter', 'Transcripts', 'ID Proof',
    'Passport Photo', 'Experience Certificate', 'Portfolio'
  ];

  // Predefined locations
  const predefinedLocations = [
    'Bangalore', 'Hyderabad', 'Mumbai', 'Delhi',
    'Pune', 'Kolkata', 'Chennai', 'Ahmedabad',
    'Remote', 'On-site', 'Hybrid'
  ];

  const handleAccordionChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));

    // Special handling for contact card fields
    if (['contactName', 'contactEmail', 'contactDesignation', 'contactPhone', 'contactOfficeHours', 'pointOfContact'].includes(field)) {
      const updatedFormData = { ...formData, [field]: value };
      const isContactCardComplete = Boolean(updatedFormData.pointOfContact) || (updatedFormData.contactName && updatedFormData.contactEmail);
      setSectionStatus(prev => ({
        ...prev,
        contactCard: isContactCardComplete ? 'completed' : 'incomplete'
      }));
      return;
    }

    // Objects / arrays: use structured fill check (avoid Object.toString() → "[object Object]")
    if (field === 'eligibilityCriteria') {
      const branches = value?.branches;
      const hasBranches = Array.isArray(branches) && branches.length > 0;
      const hasCgpa = value?.minCGPA != null || value?.minCgpa != null;
      const hasBacklogs = value?.maxBacklogs != null;
      const gender = value?.genderEligibility;
      const hasGender = Array.isArray(gender) ? gender.length > 0 : Boolean(gender && String(gender).toLowerCase() !== 'all');
      const hasYears = Array.isArray(value?.allowedYears) && value.allowedYears.length > 0;
      setSectionStatus(prev => ({
        ...prev,
        eligibilityCriteria: (hasBranches || hasCgpa || hasBacklogs || hasGender || hasYears) ? 'completed' : 'incomplete'
      }));
      return;
    }

    if (field === 'salaryRange') {
      setSectionStatus(prev => ({
        ...prev,
        salaryRange: (value?.minSalary && value?.maxSalary) ? 'completed' : 'incomplete'
      }));
      return;
    }

    if (field === 'selectionProcess') {
      // Rounds are tracked in selectionRounds state; do not store objects here
      return;
    }

    setSectionStatus(prev => ({
      ...prev,
      [field]: isSectionValueFilled(value) ? 'completed' : 'incomplete'
    }));
  };

  const syncSelectionRoundsStatus = (rounds) => {
    const filled = Array.isArray(rounds) && rounds.length > 0 && rounds.every((r) => r?.name?.trim());
    setSectionStatus(prev => ({
      ...prev,
      selectionProcess: filled ? 'completed' : 'incomplete'
    }));
  };

  const formatSalaryPayload = (salaryRange) => {
    const effective = normalizeSalaryRange(salaryRange);
    if (!effective.minSalary || !effective.maxSalary) return undefined;
    const currency = effective.currency || 'INR';
    const symbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '₹';
    return `${symbol}${effective.minSalary}-${effective.maxSalary} LPA`;
  };

  const handleSkillToggle = (skill) => {
    const currentSkills = formData.requiredSkills;
    const newSkills = currentSkills.includes(skill)
      ? currentSkills.filter(s => s !== skill)
      : [...currentSkills, skill];
    
    setFormData(prev => ({ ...prev, requiredSkills: newSkills }));
    setSectionStatus(prev => ({ 
      ...prev, 
      requiredSkills: newSkills.length > 0 ? 'completed' : 'incomplete' 
    }));
  };

  const handleAddCustomSkill = () => {
    if (customSkill.trim()) {
      const newSkills = [...formData.requiredSkills, customSkill.trim()];
      setFormData(prev => ({ ...prev, requiredSkills: newSkills }));
      setSectionStatus(prev => ({ ...prev, requiredSkills: 'completed' }));
      setCustomSkill('');
    }
  };

  const handleBenefitToggle = (benefit) => {
    const currentBenefits = formData.benefits;
    const newBenefits = currentBenefits.includes(benefit)
      ? currentBenefits.filter(b => b !== benefit)
      : [...currentBenefits, benefit];
    
    setFormData(prev => ({ ...prev, benefits: newBenefits }));
    setSectionStatus(prev => ({ 
      ...prev, 
      benefits: newBenefits.length > 0 ? 'completed' : 'incomplete' 
    }));
  };

  const handleAddCustomBenefit = () => {
    if (customBenefit.trim()) {
      const newBenefits = [...formData.benefits, customBenefit.trim()];
      setFormData(prev => ({ ...prev, benefits: newBenefits }));
      setSectionStatus(prev => ({ ...prev, benefits: 'completed' }));
      setCustomBenefit('');
    }
  };

  const handleDocumentToggle = (document) => {
    const currentDocuments = formData.requiredDocuments;
    const newDocuments = currentDocuments.includes(document)
      ? currentDocuments.filter(d => d !== document)
      : [...currentDocuments, document];
    
    setFormData(prev => ({ ...prev, requiredDocuments: newDocuments }));
    setSectionStatus(prev => ({ 
      ...prev, 
      requiredDocuments: newDocuments.length > 0 ? 'completed' : 'incomplete' 
    }));
  };

  const handleAddCustomDocument = () => {
    if (customDocument.trim()) {
      const newDocuments = [...formData.requiredDocuments, customDocument.trim()];
      setFormData(prev => ({ ...prev, requiredDocuments: newDocuments }));
      setSectionStatus(prev => ({ ...prev, requiredDocuments: 'completed' }));
      setCustomDocument('');
    }
  };

  const handleLocationToggle = (loc) => {
    const currentLocations = formData.location;
    const newLocations = currentLocations.includes(loc)
      ? currentLocations.filter(l => l !== loc)
      : [...currentLocations, loc];
    
    setFormData(prev => ({ ...prev, location: newLocations }));
    setSectionStatus(prev => ({ 
      ...prev, 
      location: newLocations.length > 0 ? 'completed' : 'incomplete' 
    }));
  };

  const handleAddCustomLocation = () => {
    const locationValue = customLocation.trim();
    if (!locationValue) return;

    const exists = formData.location.some((loc) => loc.toLowerCase() === locationValue.toLowerCase());
    if (!exists) {
      const newLocations = [...formData.location, locationValue];
      setFormData(prev => ({ ...prev, location: newLocations }));
      setSectionStatus(prev => ({ ...prev, location: 'completed' }));
    }
    setCustomLocation('');
  };

  const handleMarkAsNA = (section) => {
    setSectionStatus(prev => ({ ...prev, [section]: 'not-applicable' }));
  };

  const handleClearNA = (section) => {
    setSectionStatus(prev => ({ ...prev, [section]: 'incomplete' }));
  };

  // Selection rounds handlers
  const handleAddRound = () => {
    const newRound = {
      id: Date.now(),
      name: `Round ${selectionRounds.length + 1}`,
      editable: false
    };
    setSelectionRounds([...selectionRounds, newRound]);
    setSectionStatus(prev => ({ ...prev, selectionProcess: 'completed' }));
  };

  const handleRemoveRound = (id) => {
    if (selectionRounds.length > 1) {
      setSelectionRounds(selectionRounds.filter(round => round.id !== id));
      setSectionStatus(prev => ({ 
        ...prev, 
        selectionProcess: selectionRounds.length - 1 > 0 ? 'completed' : 'incomplete' 
      }));
    }
  };

  const handleEditRound = (id, name) => {
    setEditingRoundId(id);
    setEditingRoundName(name);
  };

  const handleSaveRoundName = () => {
    if (editingRoundName.trim()) {
      setSelectionRounds(selectionRounds.map(round =>
        round.id === editingRoundId 
          ? { ...round, name: editingRoundName.trim() }
          : round
      ));
    }
    setEditingRoundId(null);
    setEditingRoundName('');
  };

  const handleCancelEditRound = () => {
    setEditingRoundId(null);
    setEditingRoundName('');
  };

  const getStatusLabel = (status) => {
    if (status === 'completed') {
      return (
        <Chip 
          label="Completed" 
          size="small" 
          color="success" 
          sx={{ fontWeight: 500, mr: 1 }}
        />
      );
    } else if (status === 'not-applicable') {
      return (
        <Chip 
          label="Not Applicable" 
          size="small" 
          color="warning" 
          sx={{ fontWeight: 500, mr: 1 }}
        />
      );
    }
    return null;
  };

  const getLeftIcon = (sectionName) => {
    const isExpanded = expanded === sectionName;
    return isExpanded ? <RemoveIcon sx={{ mr: 1 }} /> : <AddIcon sx={{ mr: 1 }} />;
  };

  const handlePreview = () => {
    setPreviewOpen(true);
  };

  const handleClosePreview = () => {
    setPreviewOpen(false);
  };

  const buildDraftPayload = () => {
    const selectionProcessString = selectionRounds
      .filter((round) => round.name?.trim())
      .map((round, index) => `${index + 1}. ${round.name.trim()}`)
      .join(' → ');
    const salaryRangeString = formatSalaryPayload(formData.salaryRange);
    const locationCities = Array.isArray(formData.location) ? formData.location : [];

    const submissionData = {
      ...formData,
      selectionProcess: selectionProcessString || undefined,
      salaryRange: salaryRangeString,
      location: locationCities,
      // Only force Draft when creating or editing an existing draft — never demote Active
      status: (isEditMode && existingNotification?.status && existingNotification.status !== 'Draft')
        ? existingNotification.status
        : 'Draft',
      jobDescription: sanitizeWhatsAppMarkdown(formData.jobDescription),
    };

    if (submissionData.eligibilityCriteria && Array.isArray(submissionData.eligibilityCriteria.branches)) {
      const selectedBranches = submissionData.eligibilityCriteria.branches.filter((branch) => branch !== ALL_BRANCHES_TOKEN);
      const selectedSet = new Set(selectedBranches);
      const allSelected = availableBranchCodes.length > 0 && availableBranchCodes.every((branch) => selectedSet.has(branch));
      if (submissionData.eligibilityCriteria.branches.includes(ALL_BRANCHES_TOKEN) || allSelected) {
        submissionData.eligibilityCriteria.branches = [];
      } else {
        submissionData.eligibilityCriteria.branches = selectedBranches;
      }
      submissionData.eligibilityCriteria.minCGPA = submissionData.eligibilityCriteria.minCGPA ?? submissionData.eligibilityCriteria.minCgpa ?? null;
      delete submissionData.eligibilityCriteria.minCgpa;
      const years = normalizeYearsList(
        Array.isArray(submissionData.eligibilityCriteria.allowedYears)
          ? submissionData.eligibilityCriteria.allowedYears
          : (Array.isArray(submissionData.eligibilityCriteria.year) ? submissionData.eligibilityCriteria.year : [])
      );
      submissionData.eligibilityCriteria.allowedYears = years;
      submissionData.eligibilityCriteria.year = years;
      const gender = submissionData.eligibilityCriteria.genderEligibility;
      if (typeof gender === 'string') {
        submissionData.eligibilityCriteria.genderEligibility =
          (!gender.trim() || /^all$/i.test(gender.trim())) ? [] : [gender.trim()];
      }
    }

    delete submissionData.pointOfContact;
    return submissionData;
  };

  const handleSaveDraft = async () => {
    if (isEditMode && existingNotification?.status && existingNotification.status !== 'Draft') {
      toast.error('Cannot save an Active/submitted drive as Draft. Use Update & Resubmit for Approval instead.');
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = buildDraftPayload();
      let response;
      const existingDraftId = isEditMode ? id : serverDraftId;
      if (existingDraftId) {
        response = await updateNotification(existingDraftId, payload);
      } else {
        response = await createNotification(payload, { submitForApproval: false });
      }
      const savedId = response?.data?.id || response?.id || existingDraftId;
      if (savedId) {
        setServerDraftId(savedId);
        localStorage.setItem(DRAFT_META_KEY, JSON.stringify({
          id: savedId,
          savedAt: new Date().toISOString(),
        }));
      }
      localStorage.removeItem(DRAFT_KEY);
      toast.success('Drive draft saved to server', {
        icon: '💾',
        duration: 3000,
      });
      if (!isEditMode && savedId) {
        const editBase = user?.role === 'cdc_director' ? '/director' : '/cdc';
        navigate(`${editBase}/edit-job-notification/${savedId}`);
      }
    } catch (error) {
      toast.error(`Failed to save draft: ${error.message || 'Unknown error'}`);
      console.error('Draft save error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Load existing notification in edit mode
  useEffect(() => {
    const fetchNotification = async () => {
      if (isEditMode && id) {
        setIsLoadingNotification(true);
        try {
          const response = await getNotificationById(id);
          const data = response.data; // Extract data from {success, data} response
          setExistingNotification(data);
          
          // Handle eligibility criteria - support both old string and new structured format
          let eligibility = {
            branches: [],
            minCgpa: null,
            maxBacklogs: null,
            allowedYears: [],
            genderEligibility: []
          };
          
          if (data.eligibilityCriteria) {
            if (typeof data.eligibilityCriteria === 'object') {
              eligibility = { ...eligibility, ...data.eligibilityCriteria };
            }
          }
          const years = normalizeYearsList(
            Array.isArray(eligibility.allowedYears) && eligibility.allowedYears.length
              ? eligibility.allowedYears
              : (Array.isArray(eligibility.year) ? eligibility.year : [])
          );
          eligibility.allowedYears = years;
          eligibility.year = years;

          // Normalize gender to multi-select array (string "All" / "Male" → [])
          if (typeof eligibility.genderEligibility === 'string') {
            const g = eligibility.genderEligibility.trim();
            eligibility.genderEligibility = (!g || /^all$/i.test(g)) ? [] : [g];
          } else if (!Array.isArray(eligibility.genderEligibility)) {
            eligibility.genderEligibility = [];
          }

          // Keep CGPA keys in sync for the form inputs
          const cgpaVal = eligibility.minCGPA ?? eligibility.minCgpa ?? null;
          eligibility.minCGPA = cgpaVal;
          eligibility.minCgpa = cgpaVal;

          // Represent empty branches (meaning all branches) with full branch list / token for the UI
          if (Array.isArray(eligibility.branches) && eligibility.branches.length === 0) {
            eligibility.branches = availableBranchCodes.length > 0 ? availableBranchCodes : [ALL_BRANCHES_TOKEN];
          } else if (Array.isArray(eligibility.branches)) {
            // Keep known branch codes as-is (CSM and AIML are separate)
            eligibility.branches = eligibility.branches
              .map((b) => String(b || '').trim().toUpperCase())
              .filter((code) => {
                if (!availableBranchCodes.length) return Boolean(code);
                return availableBranchCodes.includes(code);
              });
            if (eligibility.branches.length === 0) {
              eligibility.branches = availableBranchCodes.length > 0 ? availableBranchCodes : [ALL_BRANCHES_TOKEN];
            }
          }

          const salaryRange = normalizeSalaryRange(data.salaryRange, {
            min: data.ctcMin,
            max: data.ctcMax ?? data.ctc,
            currency: data.ctcCurrency,
          });
          const locations = normalizeLocationsList(data);
          const requiredDocuments = normalizeDocumentsList(data.requiredDocuments);
          const contactEmail = data.contactEmail || '';
          
          // Update form data with fetched notification
          setFormData({
            dateCreated: data.createdAt || getCurrentDateTime(),
            cdcMember: data.cdcMember || '',
            pointOfContact: data.pointOfContact || contactEmail || '',
            company: data.company || '',
            jobRole: data.jobRole || '',
            jobDescription: data.jobDescription || '',
            driveCategory: normalizeDriveCategoryValue(data.driveCategory || data.driveType || 'On-Campus'),
            jobType: data.jobType || 'Full-time',
            requiredSkills: Array.isArray(data.requiredSkills) ? data.requiredSkills : [],
            benefits: Array.isArray(data.benefits) ? data.benefits : [],
            eligibilityCriteria: eligibility,
            requiredDocuments,
            selectionProcess: Array.isArray(data.selectionProcess)
              ? data.selectionProcess.map((r, i) => typeof r === 'string' ? r : (r?.name || `Round ${i + 1}`)).join(' → ')
              : (data.selectionProcess || ''),
            salaryRange,
            applicationDeadline: data.applicationDeadline
              ? data.applicationDeadline.split('T')[0]
              : '',
            location: locations,
            status: data.status || 'Active',
            contactName: data.contactName || '',
            contactDesignation: data.contactDesignation || '',
            contactEmail,
            contactPhone: data.contactPhone || '',
            contactOfficeHours: data.contactOfficeHours || '9:00 AM - 5:00 PM',
            applyType: data.applyType === 'EXTERNAL' ? 'EXTERNAL' : 'INTERNAL',
            externalApplyUrl: data.externalApplyUrl || '',
            externalInstructions: data.externalInstructions || '',
            requiresProof: Boolean(data.requiresProof),
          });

          // Parse selectionProcess into rounds array (string or string[])
          if (data.selectionProcess) {
            let roundsArray = [];
            if (Array.isArray(data.selectionProcess)) {
              roundsArray = data.selectionProcess.map((round, index) => ({
                id: index + 1,
                name: (typeof round === 'string' ? round : (round?.name || '')).trim().replace(/^\d+\.\s*/, ''),
                editable: false
              }));
            } else if (typeof data.selectionProcess === 'string') {
              roundsArray = data.selectionProcess
                .split('→')
                .map((round, index) => ({
                  id: index + 1,
                  name: round.trim().replace(/^\d+\.\s*/, ''),
                  editable: false
                }));
            }
            if (roundsArray.length) setSelectionRounds(roundsArray);
          }

          // Update section status based on loaded data
          const branchesLoaded = eligibility.branches;
          const hasBranchesLoaded = Array.isArray(branchesLoaded) && (branchesLoaded.length > 0 || branchesLoaded.includes(ALL_BRANCHES_TOKEN));
          const genderLoaded = eligibility.genderEligibility;
          const hasGenderLoaded = Array.isArray(genderLoaded) ? genderLoaded.length > 0 : Boolean(genderLoaded);
          const isEligibilityFilled = data.eligibilityCriteria &&
            (typeof data.eligibilityCriteria === 'object'
              ? (hasBranchesLoaded
                || eligibility.minCgpa != null
                || eligibility.minCGPA != null
                || eligibility.maxBacklogs != null
                || hasGenderLoaded
                || years.length > 0)
              : true);
          
          setSectionStatus({
            company: data.company ? 'completed' : 'incomplete',
            driveCategory: normalizeDriveCategoryValue(data.driveCategory || data.driveType) ? 'completed' : 'incomplete',
            jobRole: data.jobRole ? 'completed' : 'incomplete',
            jobDescription: data.jobDescription ? 'completed' : 'incomplete',
            jobType: data.jobType ? 'completed' : 'incomplete',
            requiredSkills: (Array.isArray(data.requiredSkills) && data.requiredSkills.length > 0) ? 'completed' : 'incomplete',
            benefits: (Array.isArray(data.benefits) && data.benefits.length > 0) ? 'completed' : 'incomplete',
            eligibilityCriteria: isEligibilityFilled ? 'completed' : 'incomplete',
            requiredDocuments: requiredDocuments.length > 0 ? 'completed' : 'incomplete',
            selectionProcess: data.selectionProcess ? 'completed' : 'incomplete',
            salaryRange: (salaryRange.minSalary && salaryRange.maxSalary) ? 'completed' : 'incomplete',
            applicationDeadline: data.applicationDeadline ? 'completed' : 'incomplete',
            location: locations.length > 0 ? 'completed' : 'incomplete',
            contactCard: (data.contactName && contactEmail) || contactEmail ? 'completed' : 'incomplete'
          });

        } catch (error) {
          toast.error(`Failed to load notification: ${error.message}`);
          navigate(jobsListPath);
        } finally {
          setIsLoadingNotification(false);
        }
      }
    };

    fetchNotification();
  }, [id, isEditMode, navigate]);

  // Offer to resume server draft on create
  useEffect(() => {
    if (!isEditMode) {
      try {
        const metaRaw = localStorage.getItem(DRAFT_META_KEY);
        if (metaRaw) {
          const meta = JSON.parse(metaRaw);
          if (meta?.id) {
            setServerDraftId(meta.id);
            setLoadDraftDialogOpen(true);
            return;
          }
        }
        // Legacy local draft still offered once
        const savedDraft = localStorage.getItem(DRAFT_KEY);
        if (savedDraft) {
          setLoadDraftDialogOpen(true);
        }
      } catch (error) {
        console.error('Error checking for draft:', error);
      }
    }
  }, [isEditMode]);

  const handleLoadDraft = async () => {
    try {
      const metaRaw = localStorage.getItem(DRAFT_META_KEY);
      const meta = metaRaw ? JSON.parse(metaRaw) : null;
      if (meta?.id) {
        setLoadDraftDialogOpen(false);
        const editBase = user?.role === 'cdc_director' ? '/director' : '/cdc';
        navigate(`${editBase}/edit-job-notification/${meta.id}`);
        return;
      }
      // Legacy localStorage draft
      const savedDraft = localStorage.getItem(DRAFT_KEY);
      if (savedDraft) {
        const draftData = JSON.parse(savedDraft);
        setFormData(draftData);
        setSectionStatus(draftData.sectionStatus || sectionStatus);
        toast.success('Local draft loaded. Save again to store it on the server.');
      }
    } catch (error) {
      console.error('Error loading draft:', error);
      toast.error('Failed to load draft');
    }
    setLoadDraftDialogOpen(false);
  };

  const handleDiscardDraft = () => {
    localStorage.removeItem(DRAFT_META_KEY);
    localStorage.removeItem(DRAFT_KEY);
    setServerDraftId(null);
    setLoadDraftDialogOpen(false);
  };

  const getNormalizedListLength = (value) => {
    if (Array.isArray(value)) return value.length;
    if (typeof value === 'string') {
      return value.split(',').map(v => v.trim()).filter(Boolean).length;
    }
    return 0;
  };

  const validateFormData = () => {
    if (!formData.cdcMember?.trim()) return 'Please select a CDC member.';
    if (!formData.company?.trim() || formData.company.trim().length < 2) return 'Company name must be at least 2 characters.';

    if (sectionStatus.jobRole !== 'not-applicable') {
      if (!formData.jobRole?.trim() || formData.jobRole.trim().length < 2) return 'Job role must be at least 2 characters.';
    }

    if (!formData.jobDescription?.trim() || formData.jobDescription.trim().length < 20) return 'Job description must be at least 20 characters.';
    if (!formData.jobType) return 'Please select a job type.';
    if (!formData.driveCategory) return 'Please select a Drive Type (On-Campus / Off-Campus).';

    if (sectionStatus.location !== 'not-applicable') {
      if (!formData.location || formData.location.length === 0) return 'Please select at least one job location or mark the section as N/A.';
    }

    if (sectionStatus.salaryRange !== 'not-applicable') {
      if (!formData.salaryRange?.minSalary || !formData.salaryRange?.maxSalary) return 'Please provide a salary range or mark the section as N/A.';
      if (Number(formData.salaryRange.minSalary) > Number(formData.salaryRange.maxSalary)) return 'Minimum salary cannot be greater than maximum salary.';
    }

    if (!formData.applicationDeadline) return 'Please set an application deadline.';
    if (formData.applyType === 'EXTERNAL') {
      const url = (formData.externalApplyUrl || '').trim();
      if (!url) return 'Please provide the company application URL for external drives.';
      if (!/^https?:\/\//i.test(url)) return 'Company application URL must start with http:// or https://';
      if (!(formData.externalInstructions || '').trim() || formData.externalInstructions.trim().length < 5) {
        return 'Please add short instructions for students applying on the company website.';
      }
    }

    const selectedDate = dayjs(formData.applicationDeadline);
    if (!selectedDate.isValid()) return 'Please set a valid application deadline.';
    // Allow past deadlines when editing an already-published drive (keep existing value)
    const originalDeadline = existingNotification?.applicationDeadline
      ? dayjs(existingNotification.applicationDeadline).format('YYYY-MM-DD')
      : null;
    const currentDeadline = selectedDate.format('YYYY-MM-DD');
    const isUnchangedExistingDeadline = isEditMode && originalDeadline && originalDeadline === currentDeadline;
    if (!isUnchangedExistingDeadline && selectedDate.isBefore(dayjs().startOf('day'))) {
      return 'Application deadline must be today or a future date.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.pointOfContact && !formData.contactName?.trim()) {
      return 'Please select a point of contact.';
    }
    if (!formData.contactEmail?.trim() || !emailRegex.test(formData.contactEmail.trim())) {
      return 'Please select a point of contact with a valid email address.';
    }

    if (formData.contactPhone?.trim()) {
      const phoneDigits = formData.contactPhone.replace(/\D/g, '');
      if (phoneDigits.length < 10 || phoneDigits.length > 12) {
        return 'Contact phone must contain 10 to 12 digits.';
      }
    }

    const minCgpa = formData.eligibilityCriteria?.minCGPA ?? formData.eligibilityCriteria?.minCgpa;
    if (minCgpa !== null && minCgpa !== undefined && (Number(minCgpa) < 0 || Number(minCgpa) > 10)) {
      return 'Minimum CGPA must be between 0 and 10.';
    }

    const maxBacklogs = formData.eligibilityCriteria?.maxBacklogs;
    if (maxBacklogs !== null && maxBacklogs !== undefined && (Number(maxBacklogs) < 0 || !Number.isInteger(Number(maxBacklogs)))) {
      return 'Max backlogs must be a non-negative integer.';
    }

    if (sectionStatus.requiredSkills !== 'not-applicable' && getNormalizedListLength(formData.requiredSkills) === 0) {
      return 'Please add at least one required skill or mark the section as N/A.';
    }

    if (sectionStatus.requiredDocuments !== 'not-applicable' && getNormalizedListLength(formData.requiredDocuments) === 0) {
      return 'Please add at least one required document or mark the section as N/A.';
    }

    if (sectionStatus.benefits !== 'not-applicable' && getNormalizedListLength(formData.benefits) === 0) {
      // Benefits optional if incomplete is still allowed? Mark N/A UI exists — require complete or N/A via sectionStatus check below
    }

    if (sectionStatus.selectionProcess !== 'not-applicable') {
      if (!selectionRounds.length || selectionRounds.some(round => !round.name?.trim())) {
        return 'Please complete the selection process rounds with valid names, or mark as N/A.';
      }
    }

    return null;
  };

  const getEditSubmitLabel = () => {
    const status = existingNotification?.status;
    if (status === 'Draft') return 'Submit for Approval';
    if (status === 'Rejected') return 'Update & Resubmit for Approval';
    if (['Active', 'Closed', 'Pending Approval'].includes(status)) return 'Update & Resubmit for Approval';
    return 'Update Drive';
  };

  const canSaveAsDraft = !isEditMode || existingNotification?.status === 'Draft';

  const handleSubmit = async () => {
    const validationError = validateFormData();
    if (validationError) {
      toast.error(validationError);
      return;
    }

    // Check for incomplete sections (not N/A and not completed)
    const incompleteSections = Object.entries(sectionStatus)
      .filter(([key, status]) => status === 'incomplete')
      .map(([key]) => key.replace(/([A-Z])/g, ' $1').trim());

    if (incompleteSections.length > 0) {
      toast.error(
        `Please complete or mark as N/A: ${incompleteSections.join(', ')}`,
        { duration: 5000 }
      );
      return;
    }

    // Convert selection rounds to string format
    const selectionProcessString = sectionStatus.selectionProcess === 'not-applicable'
      ? undefined
      : selectionRounds
          .filter((round) => round.name?.trim())
          .map((round, index) => `${index + 1}. ${round.name.trim()}`)
          .join(' → ');

    const salaryRangeString = sectionStatus.salaryRange === 'not-applicable'
      ? undefined
      : formatSalaryPayload(formData.salaryRange);

    // Keep locations as city array (D4)
    const locationCities = sectionStatus.location === 'not-applicable'
      ? []
      : (Array.isArray(formData.location) ? formData.location : []);

    const submissionData = {
      ...formData,
      selectionProcess: selectionProcessString,
      salaryRange: salaryRangeString,
      location: locationCities,
      requiredSkills: sectionStatus.requiredSkills === 'not-applicable' ? [] : formData.requiredSkills,
      requiredDocuments: sectionStatus.requiredDocuments === 'not-applicable' ? [] : formData.requiredDocuments,
      benefits: sectionStatus.benefits === 'not-applicable' ? [] : formData.benefits,
      applyType: formData.applyType === 'EXTERNAL' ? 'EXTERNAL' : 'INTERNAL',
      externalApplyUrl: formData.applyType === 'EXTERNAL' ? (formData.externalApplyUrl || '').trim() : '',
      externalInstructions: formData.applyType === 'EXTERNAL' ? (formData.externalInstructions || '').trim() : '',
      requiresProof: formData.applyType === 'EXTERNAL' ? Boolean(formData.requiresProof) : false,
    };
    delete submissionData.pointOfContact;

    setIsSubmitting(true);

    try {
      submissionData.jobDescription = sanitizeWhatsAppMarkdown(submissionData.jobDescription);

      // Convert special '__ALL__' token or full branch selection to empty array to indicate all-branches eligibility
      if (submissionData.eligibilityCriteria && Array.isArray(submissionData.eligibilityCriteria.branches)) {
        const selectedBranches = submissionData.eligibilityCriteria.branches.filter((branch) => branch !== ALL_BRANCHES_TOKEN);
        const selectedSet = new Set(selectedBranches);
        const allSelected = availableBranchCodes.length > 0 && availableBranchCodes.every((branch) => selectedSet.has(branch));
        if (submissionData.eligibilityCriteria.branches.includes(ALL_BRANCHES_TOKEN) || allSelected) {
          submissionData.eligibilityCriteria.branches = [];
        } else {
          submissionData.eligibilityCriteria.branches = selectedBranches;
        }
        submissionData.eligibilityCriteria.minCGPA = submissionData.eligibilityCriteria.minCGPA ?? submissionData.eligibilityCriteria.minCgpa ?? null;
        delete submissionData.eligibilityCriteria.minCgpa;
        // D5 — canonical year field
        const years = normalizeYearsList(
          Array.isArray(submissionData.eligibilityCriteria.allowedYears)
            ? submissionData.eligibilityCriteria.allowedYears
            : (Array.isArray(submissionData.eligibilityCriteria.year) ? submissionData.eligibilityCriteria.year : [])
        );
        submissionData.eligibilityCriteria.allowedYears = years;
        submissionData.eligibilityCriteria.year = years;
      }
      // Update or create based on mode
      if (isEditMode) {
        const isDraft = existingNotification?.status === 'Draft';
        const requiresApproval = ['Active', 'Rejected', 'Closed', 'Pending Approval'].includes(existingNotification?.status);

        // Draft → submit for director approval (create request)
        if (isDraft) {
          submissionData.status = 'Pending Approval';
          submissionData.pendingAction = 'create';
          await updateNotification(id, submissionData);
          toast.success('Drive submitted for approval!', {
            icon: '📝',
            duration: 4000
          });
        } else if (requiresApproval) {
          const isRejectedResubmit = existingNotification?.status === 'Rejected';
          submissionData.status = 'Pending Approval';
          submissionData.pendingAction = isRejectedResubmit ? 'create' : 'update';
          await updateNotification(id, submissionData);
          toast.success(isRejectedResubmit ? 'Drive resubmitted for approval!' : 'Drive updated and resubmitted for approval!', {
            icon: '📝',
            duration: 4000
          });
        } else {
          await updateNotification(id, submissionData);
          toast.success('Drive updated successfully!', {
            icon: '✅',
            duration: 4000
          });
        }
      } else {
        await createNotification(submissionData);
        toast.success('Drive submitted successfully!', {
          icon: '🎉',
          duration: 4000
        });
      }

      // Clear draft after successful submission
      localStorage.removeItem(DRAFT_KEY);
      localStorage.removeItem(DRAFT_META_KEY);
      setServerDraftId(null);
      
      // Navigate to view page after a delay
      setTimeout(() => {
        navigate(jobsListPath);
      }, 1500);
    } catch (error) {
      toast.error(`Failed to ${isEditMode ? 'update' : 'create'} notification: ${error.message}`, {
        duration: 5000
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitForApproval = async () => {
    const validationError = validateFormData();
    if (validationError) {
      toast.error(validationError);
      return;
    }

    // Check for incomplete sections (not N/A and not completed)
    const incompleteSections = Object.entries(sectionStatus)
      .filter(([key, status]) => status === 'incomplete')
      .map(([key]) => key.replace(/([A-Z])/g, ' $1').trim());

    if (incompleteSections.length > 0) {
      toast.error(
        `Please complete or mark as N/A: ${incompleteSections.join(', ')}`,
        { duration: 5000 }
      );
      return;
    }

    // Convert selection rounds to string format
    const selectionProcessString = sectionStatus.selectionProcess === 'not-applicable'
      ? undefined
      : selectionRounds
          .filter((round) => round.name?.trim())
          .map((round, index) => `${index + 1}. ${round.name.trim()}`)
          .join(' → ');

    const salaryRangeString = sectionStatus.salaryRange === 'not-applicable'
      ? undefined
      : formatSalaryPayload(formData.salaryRange);

    // Keep locations as city array (D4)
    const locationCities = sectionStatus.location === 'not-applicable'
      ? []
      : (Array.isArray(formData.location) ? formData.location : []);

    const submissionData = {
      ...formData,
      selectionProcess: selectionProcessString,
      salaryRange: salaryRangeString,
      location: locationCities,
      requiredSkills: sectionStatus.requiredSkills === 'not-applicable' ? [] : formData.requiredSkills,
      requiredDocuments: sectionStatus.requiredDocuments === 'not-applicable' ? [] : formData.requiredDocuments,
      benefits: sectionStatus.benefits === 'not-applicable' ? [] : formData.benefits,
      applyType: formData.applyType === 'EXTERNAL' ? 'EXTERNAL' : 'INTERNAL',
      externalApplyUrl: formData.applyType === 'EXTERNAL' ? (formData.externalApplyUrl || '').trim() : '',
      externalInstructions: formData.applyType === 'EXTERNAL' ? (formData.externalInstructions || '').trim() : '',
      requiresProof: formData.applyType === 'EXTERNAL' ? Boolean(formData.requiresProof) : false,
    };
    delete submissionData.pointOfContact;

    setIsSubmitting(true);

    try {
      submissionData.jobDescription = sanitizeWhatsAppMarkdown(submissionData.jobDescription);

      // Convert special '__ALL__' token or full branch selection to empty array to indicate all-branches eligibility
      if (submissionData.eligibilityCriteria && Array.isArray(submissionData.eligibilityCriteria.branches)) {
        const selectedBranches = submissionData.eligibilityCriteria.branches.filter((branch) => branch !== ALL_BRANCHES_TOKEN);
        const selectedSet = new Set(selectedBranches);
        const allSelected = availableBranchCodes.length > 0 && availableBranchCodes.every((branch) => selectedSet.has(branch));
        if (submissionData.eligibilityCriteria.branches.includes(ALL_BRANCHES_TOKEN) || allSelected) {
          submissionData.eligibilityCriteria.branches = [];
        } else {
          submissionData.eligibilityCriteria.branches = selectedBranches;
        }
        submissionData.eligibilityCriteria.minCGPA = submissionData.eligibilityCriteria.minCGPA ?? submissionData.eligibilityCriteria.minCgpa ?? null;
        delete submissionData.eligibilityCriteria.minCgpa;
        // D5 — canonical year field
        const years = normalizeYearsList(
          Array.isArray(submissionData.eligibilityCriteria.allowedYears)
            ? submissionData.eligibilityCriteria.allowedYears
            : (Array.isArray(submissionData.eligibilityCriteria.year) ? submissionData.eligibilityCriteria.year : [])
        );
        submissionData.eligibilityCriteria.allowedYears = years;
        submissionData.eligibilityCriteria.year = years;
      }
      // Create notification with submit_for_approval flag
      submissionData.pendingAction = 'create';
      await createNotification(submissionData, { submitForApproval: true });
      toast.success('Drive submitted for approval successfully!', {
        icon: '📝',
        duration: 4000
      });

      // Clear draft after successful submission
      localStorage.removeItem(DRAFT_KEY);
      localStorage.removeItem(DRAFT_META_KEY);
      setServerDraftId(null);
      
      // Navigate to view page after a delay
      setTimeout(() => {
        navigate(jobsListPath);
      }, 1500);
    } catch (error) {
      toast.error(`Failed to submit for approval: ${error.message}`, {
        duration: 5000
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calculate progress
  const completedSections = Object.values(sectionStatus).filter(status => 
    status === 'completed' || status === 'not-applicable'
  ).length;
  const totalSections = Object.keys(sectionStatus).length;
  const progressPercentage = Math.round((completedSections / totalSections) * 100);

  const heroHeaderSx = {
    ...heroSectionStyle(theme),
    p: 4,
    mb: 3
  };

  const headerPaperSx = {
    ...elevatedSurfaceStyle(theme),
    p: 3,
    mb: 3
  };

  // Show loading state while fetching notification in edit mode
  if (isLoadingNotification) {
    return (
      <Box sx={{ ...pageBackgroundStyle(theme), ...pageShellSx, py: 4, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <Box sx={{ textAlign: 'center' }}>
            <CircularProgress size={60} />
            <Typography variant="h6" sx={{ mt: 2 }}>
              Loading notification...
            </Typography>
          </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ ...pageBackgroundStyle(theme), ...pageShellSx, py: 4 }}>
      {/* Gradient Hero Section */}
      <Box
        sx={{
          ...heroHeaderSx,
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: (theme) => theme.palette.mode === 'dark'
              ? 'radial-gradient(circle at 50% 50%, rgba(96, 165, 250, 0.1) 0%, transparent 50%)'
              : 'radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.1) 0%, transparent 50%)',
            pointerEvents: 'none'
          }
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: (theme) => theme.palette.mode === 'dark'
                ? 'rgba(96, 165, 250, 0.2)'
                : 'rgba(255, 255, 255, 0.25)',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: (theme) => theme.palette.mode === 'dark'
                ? '2px solid rgba(96, 165, 250, 0.3)'
                : '2px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
            }}
          >
            <AddIcon sx={{ fontSize: 40, color: '#fff' }} />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#fff', mb: 0.5 }}>
              {isEditMode ? 'Edit Drive' : 'Create Drive'}
            </Typography>
            <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
              {isEditMode ? 'Update placement drive details and notify students' : 'Fill in the details below to create a new placement drive'}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Header Section */}
      <Paper elevation={0} sx={headerPaperSx}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Current Timestamp (Live)"
              value={currentTime.toLocaleString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: true
              })}
              InputProps={{ readOnly: true }}
              variant="outlined"
              size="small"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth variant="outlined" size="small" sx={{ width: '100%', minWidth: 200 }}>
              <InputLabel sx={{ width: '100%' }}>CDC Member</InputLabel>
              <Select
                value={formData.cdcMember}
                onChange={(e) => handleInputChange('cdcMember', e.target.value)}
                label="CDC Member"
              >
                {placementMembersLoading ? (
                  <MenuItem value=""><em>Loading...</em></MenuItem>
                ) : (!placementMembersData || !placementMembersData.members || placementMembersData.members.length === 0) ? (
                  <MenuItem value=""><em>No members found</em></MenuItem>
                ) : (
                  placementMembersData.members.map((m) => {
                    const titlePrefix = (m.title || '').toString().trim();
                    const nameStr = (m.name || '').toString().trim();
                    const strippedName = nameStr.replace(/^((mr|mrs|ms|dr|prof)\.?\s+)/i, '').trim();
                    const displayName = titlePrefix ? `${titlePrefix} ${strippedName}` : nameStr;
                    return (
                      <MenuItem key={m.email || m.id} value={m.email}>
                        {displayName}{m.designation ? ` — ${m.designation}` : ''}
                      </MenuItem>
                    );
                  })
                )}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, height: '100%' }}>
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" color="primary" sx={{ fontWeight: 600, mb: 0.5 }}>
                  Progress: {completedSections}/{totalSections} ({progressPercentage}%)
                </Typography>
                <Box 
                  sx={{ 
                    width: '100%', 
                    height: 10, 
                    bgcolor: 'action.hover', 
                    borderRadius: 1,
                    overflow: 'hidden',
                    boxShadow: `inset 0 2px 4px rgba(0,0,0,0.1)`
                  }}
                >
                  <Box 
                    sx={{ 
                      height: '100%', 
                      width: `${progressPercentage}%`, 
                      background: `linear-gradient(90deg, #2196F3 0%, #1976D2 100%)`,
                      transition: 'width 0.3s ease',
                      borderRadius: 1
                    }} 
                  />
                </Box>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Approval Workflow Info Banner */}
      {!isEditMode && (
        <Alert 
          severity="info" 
          icon={<ThumbUpIcon />}
          sx={{ mb: 3 }}
        >
          <AlertTitle sx={{ fontWeight: 600 }}>Approval Workflow</AlertTitle>
          New drive concepts require <strong>CDC Director approval</strong> before becoming active. Use the <strong>"Submit for Approval"</strong> button to send your drive for review. Directors can approve or reject submissions from their dashboard.
        </Alert>
      )}

      {/* Rejection Reason Banner — show whenever director left a reason (create reject OR edit/close reject while Active) */}
      {isEditMode && existingNotification?.rejectionReason && (
        <Alert 
          severity="error" 
          icon={<WarningIcon />}
          sx={{ mb: 3 }}
        >
          <AlertTitle sx={{ fontWeight: 600 }}>
            {existingNotification.status === 'Rejected'
              ? 'Drive Rejected by CDC Director'
              : 'Director rejected your latest request'}
          </AlertTitle>
          <Typography variant="body2" sx={{ mb: 1 }}>
            <strong>Reason:</strong> {existingNotification.rejectionReason}
          </Typography>
          {existingNotification.rejectionContext && existingNotification.rejectionContext !== 'create' && (
            <Typography variant="body2" sx={{ mb: 1 }} color="text.secondary">
              Context: {existingNotification.rejectionContext === 'update' ? 'Edit request' : existingNotification.rejectionContext === 'close' ? 'Close request' : existingNotification.rejectionContext}
              {existingNotification.status === 'Active' ? ' — live drive remains Active with previous content.' : ''}
            </Typography>
          )}
          <Typography variant="body2">
            Please update the drive based on this feedback and use <strong>{getEditSubmitLabel()}</strong> to send it for approval again.
          </Typography>
        </Alert>
      )}

      {isEditMode && existingNotification?.pendingAction === 'update' && (
        <Alert severity="info" sx={{ mb: 3 }}>
          <AlertTitle sx={{ fontWeight: 600 }}>Edit pending director approval</AlertTitle>
          <Typography variant="body2">
            Your latest changes (including eligibility) are held for approval. The form below shows the <strong>currently published</strong> drive until the director approves.
          </Typography>
        </Alert>
      )}

      {/* Accordion Sections */}
      <Box sx={{ mb: 3 }}>
        {/* Company Name */}
        <Accordion expanded={expanded === 'company'} onChange={handleAccordionChange('company')}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              {getLeftIcon('company')}
              <Typography sx={{ fontWeight: 500, flexGrow: 1 }}>Company Name *</Typography>
              {getStatusLabel(sectionStatus.company)}
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <TextField
              fullWidth
              label="Company Name"
              value={formData.company}
              onChange={(e) => handleInputChange('company', e.target.value)}
              placeholder="e.g., Tech Corp India, Infosys, TCS"
              required
              helperText="Required field - Company name must be provided"
            />
          </AccordionDetails>
        </Accordion>

        {/* Job Role */}
        <Accordion expanded={expanded === 'jobRole'} onChange={handleAccordionChange('jobRole')}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              {getLeftIcon('jobRole')}
              <Typography sx={{ fontWeight: 500, flexGrow: 1 }}>Job Role *</Typography>
              {getStatusLabel(sectionStatus.jobRole)}
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <TextField
              fullWidth
              label="Job Role / Position Title"
              value={formData.jobRole}
              onChange={(e) => handleInputChange('jobRole', e.target.value)}
              placeholder="e.g., Software Engineer, Data Analyst"
              required
            />
            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
              {sectionStatus.jobRole === 'not-applicable' ? (
                <Button
                  size="small"
                  variant="outlined"
                  color="info"
                  onClick={() => handleClearNA('jobRole')}
                >
                  Clear N/A
                </Button>
              ) : (
                <Button
                  size="small"
                  variant="outlined"
                  color="warning"
                  onClick={() => handleMarkAsNA('jobRole')}
                >
                  Mark as N/A
                </Button>
              )}
            </Box>
          </AccordionDetails>
        </Accordion>

        {/* Job Description */}
        <Accordion expanded={expanded === 'jobDescription'} onChange={handleAccordionChange('jobDescription')}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              {getLeftIcon('jobDescription')}
              <Typography sx={{ fontWeight: 500, flexGrow: 1 }}>Job Description *</Typography>
              {getStatusLabel(sectionStatus.jobDescription)}
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <TextField
              fullWidth
              multiline
              rows={6}
              label="Job Description"
              value={formData.jobDescription}
              onChange={(e) => handleInputChange('jobDescription', e.target.value)}
              placeholder="Describe the role, responsibilities, and expectations..."
              required
              helperText="Required field - Provide a detailed job description"
            />
          </AccordionDetails>
        </Accordion>

        {/* Job Type */}
        <Accordion expanded={expanded === 'jobType'} onChange={handleAccordionChange('jobType')}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              {getLeftIcon('jobType')}
              <Typography sx={{ fontWeight: 500, flexGrow: 1 }}>Job Type *</Typography>
              {getStatusLabel(sectionStatus.jobType)}
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <FormControl fullWidth>
              <InputLabel>Job Type *</InputLabel>
              <Select
                value={formData.jobType}
                onChange={(e) => handleInputChange('jobType', e.target.value)}
                label="Job Type *"
                required
              >
                <MenuItem value="">
                  <em>-- Select a Job Type --</em>
                </MenuItem>
                <MenuItem value="Full-time">Full-time</MenuItem>
                <MenuItem value="Part-time">Part-time</MenuItem>
                <MenuItem value="Internship">Internship</MenuItem>
                <MenuItem value="Contract">Contract</MenuItem>
              </Select>
            </FormControl>
          </AccordionDetails>
        </Accordion>

        <Accordion expanded={expanded === 'driveCategory'} onChange={handleAccordionChange('driveCategory')}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              {getLeftIcon('driveCategory')}
              <Typography sx={{ fontWeight: 500, flexGrow: 1 }}>Drive Category</Typography>
              {getStatusLabel(sectionStatus.driveCategory || (formData.driveCategory ? 'completed' : 'incomplete'))}
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <FormControl fullWidth>
              <InputLabel>Drive Category</InputLabel>
              <Select
                value={formData.driveCategory}
                label="Drive Category"
                onChange={(e) => handleInputChange('driveCategory', e.target.value)}
              >
                {DRIVE_CATEGORY_OPTIONS.map((option) => (
                  <MenuItem key={option} value={option}>{option}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </AccordionDetails>
        </Accordion>

        {/* Application channel: Internal HireHub vs External company site */}
        <Accordion expanded={expanded === 'applyType'} onChange={handleAccordionChange('applyType')}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              {getLeftIcon('driveCategory')}
              <Typography sx={{ fontWeight: 500, flexGrow: 1 }}>Application Channel *</Typography>
              <Chip
                size="small"
                label={formData.applyType === 'EXTERNAL' ? 'External' : 'Internal'}
                color={formData.applyType === 'EXTERNAL' ? 'warning' : 'success'}
                sx={{ mr: 1 }}
              />
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Stack spacing={2}>
              <FormControl fullWidth>
                <InputLabel>Where do students apply?</InputLabel>
                <Select
                  value={formData.applyType || 'INTERNAL'}
                  label="Where do students apply?"
                  onChange={(e) => handleInputChange('applyType', e.target.value)}
                >
                  <MenuItem value="INTERNAL">Inside HireHub (current apply form)</MenuItem>
                  <MenuItem value="EXTERNAL">On company career / application website</MenuItem>
                </Select>
              </FormControl>
              {formData.applyType === 'EXTERNAL' && (
                <>
                  <Alert severity="info">
                    Students will open the company site from HireHub, then confirm they applied.
                    A link click alone will not count as Applied.
                  </Alert>
                  <TextField
                    fullWidth
                    required
                    label="Company application URL"
                    placeholder="https://careers.example.com/apply/..."
                    value={formData.externalApplyUrl || ''}
                    onChange={(e) => handleInputChange('externalApplyUrl', e.target.value)}
                    helperText="Must start with http:// or https://"
                  />
                  <TextField
                    fullWidth
                    required
                    multiline
                    minRows={3}
                    label="Instructions for students"
                    placeholder="Register with your personal email, complete the form, then return to HireHub and confirm."
                    value={formData.externalInstructions || ''}
                    onChange={(e) => handleInputChange('externalInstructions', e.target.value)}
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={Boolean(formData.requiresProof)}
                        onChange={(e) => handleInputChange('requiresProof', e.target.checked)}
                      />
                    }
                    label="Require email confirmation screenshot when student confirms"
                  />
                </>
              )}
            </Stack>
          </AccordionDetails>
        </Accordion>

        {/* Application Deadline */}
        <Accordion expanded={expanded === 'applicationDeadline'} onChange={handleAccordionChange('applicationDeadline')}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              {getLeftIcon('applicationDeadline')}
              <Typography sx={{ fontWeight: 500, flexGrow: 1 }}>Application Deadline *</Typography>
              {getStatusLabel(sectionStatus.applicationDeadline)}
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                label="Application Deadline"
                value={formData.applicationDeadline ? dayjs(formData.applicationDeadline) : null}
                onChange={(newValue) => {
                  // Format as ISO datetime string to include time (end of day)
                  const formattedDate = newValue ? newValue.endOf('day').toISOString() : '';
                  handleInputChange('applicationDeadline', formattedDate);
                }}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    placeholder: 'Select deadline date',
                    helperText: 'Students must apply before this date'
                  }
                }}
                format="DD/MM/YYYY"
                minDate={
                  isEditMode && formData.applicationDeadline && dayjs(formData.applicationDeadline).isBefore(dayjs(), 'day')
                    ? dayjs(formData.applicationDeadline)
                    : dayjs()
                }
              />
            </LocalizationProvider>
          </AccordionDetails>
        </Accordion>

        {/* Skill Requirements */}
        <Accordion expanded={expanded === 'requiredSkills'} onChange={handleAccordionChange('requiredSkills')}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              {getLeftIcon('requiredSkills')}
              <Typography sx={{ fontWeight: 500, flexGrow: 1 }}>Skill Requirements</Typography>
              {getStatusLabel(sectionStatus.requiredSkills)}
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Select required skills or add custom ones
            </Typography>
            <FormGroup>
              <Grid container spacing={1}>
                {predefinedSkills.map((skill) => (
                  <Grid item xs={12} sm={6} md={4} key={skill}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.requiredSkills.includes(skill)}
                          onChange={() => handleSkillToggle(skill)}
                        />
                      }
                      label={skill}
                    />
                  </Grid>
                ))}
              </Grid>
            </FormGroup>

            <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
              <TextField
                size="small"
                label="Add Custom Skill"
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddCustomSkill()}
              />
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={handleAddCustomSkill}
              >
                Add
              </Button>
            </Box>

            {formData.requiredSkills.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" gutterBottom>Selected Skills:</Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
                  {formData.requiredSkills.map((skill, index) => (
                    <Chip
                      key={index}
                      label={skill}
                      onDelete={() => handleSkillToggle(skill)}
                      color="primary"
                      variant="outlined"
                    />
                  ))}
                </Stack>
              </Box>
            )}

            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                size="small"
                variant="outlined"
                color="warning"
                onClick={() => handleMarkAsNA('requiredSkills')}
              >
                Mark as N/A
              </Button>
            </Box>
          </AccordionDetails>
        </Accordion>

        {/* Benefits */}
        <Accordion expanded={expanded === 'benefits'} onChange={handleAccordionChange('benefits')}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              {getLeftIcon('benefits')}
              <Typography sx={{ fontWeight: 500, flexGrow: 1 }}>Benefits</Typography>
              {getStatusLabel(sectionStatus.benefits)}
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Select benefits offered or add custom ones
            </Typography>
            <FormGroup>
              <Grid container spacing={1}>
                {predefinedBenefits.map((benefit) => (
                  <Grid item xs={12} sm={6} md={4} key={benefit}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.benefits.includes(benefit)}
                          onChange={() => handleBenefitToggle(benefit)}
                        />
                      }
                      label={benefit}
                    />
                  </Grid>
                ))}
              </Grid>
            </FormGroup>

            <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
              <TextField
                size="small"
                label="Add Custom Benefit"
                value={customBenefit}
                onChange={(e) => setCustomBenefit(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddCustomBenefit()}
              />
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={handleAddCustomBenefit}
              >
                Add
              </Button>
            </Box>

            {formData.benefits.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" gutterBottom>Selected Benefits:</Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
                  {formData.benefits.map((benefit, index) => (
                    <Chip
                      key={index}
                      label={benefit}
                      onDelete={() => handleBenefitToggle(benefit)}
                      color="secondary"
                      variant="outlined"
                    />
                  ))}
                </Stack>
              </Box>
            )}

            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                size="small"
                variant="outlined"
                color="warning"
                onClick={() => handleMarkAsNA('benefits')}
              >
                Mark as N/A
              </Button>
            </Box>
          </AccordionDetails>
        </Accordion>

        {/* Eligibility Criteria */}
        <Accordion expanded={expanded === 'eligibilityCriteria'} onChange={handleAccordionChange('eligibilityCriteria')}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              {getLeftIcon('eligibilityCriteria')}
              <Typography sx={{ fontWeight: 500, flexGrow: 1 }}>Eligibility Criteria</Typography>
              {getStatusLabel(sectionStatus.eligibilityCriteria)}
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Grid container spacing={3}>
              {/* Eligible Branches */}
              <Grid item xs={12}>
                <FormControl fullWidth sx={{ width: '100%', minWidth: 250 }}>
                  <InputLabel>Eligible Branches (Select Multiple)</InputLabel>
                  <Select
                    multiple
                    fullWidth
                    value={formData.eligibilityCriteria.branches || []}
                    onChange={(e) => {
                      const value = Array.isArray(e.target.value) ? e.target.value : [];
                      const newBranches = value.includes(ALL_BRANCHES_TOKEN)
                        ? [...availableBranchCodes]
                        : value.filter((branch) => branch !== ALL_BRANCHES_TOKEN);
                      handleInputChange('eligibilityCriteria', { 
                        ...formData.eligibilityCriteria, 
                        branches: newBranches
                      });
                    }}
                    renderValue={(selected) => {
                      const selectedList = Array.isArray(selected) ? selected : [];
                      return (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {selectedList.map((value) => (
                            <Chip 
                              key={value} 
                              label={value} 
                              size="small"
                              icon={<Box sx={{ mr: 0.5 }}>✓</Box>}
                              onDelete={() => {
                                const newBranches = selectedList.filter((branch) => branch !== value);
                                handleInputChange('eligibilityCriteria', { 
                                  ...formData.eligibilityCriteria, 
                                  branches: newBranches
                                });
                              }}
                            />
                          ))}
                        </Box>
                      );
                    }}
                  >
                    {branchesLoading ? (
                      <MenuItem value=""><em>Loading...</em></MenuItem>
                    ) : (!branchesData || !branchesData.branches || branchesData.branches.length === 0) ? (
                      <MenuItem value=""><em>No branches configured</em></MenuItem>
                    ) : (
                      branchesData.branches.map((b) => (
                        <MenuItem key={b.code} value={b.code}>{b.name} ({b.code})</MenuItem>
                      ))
                    )}
                    <MenuItem value="__ALL__">All Branches</MenuItem>
                  </Select>
                </FormControl>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                  💡 Tip: You can select multiple branches. Click on each branch name to select/deselect, or click the ✓ icon on selected chips to remove them.
                </Typography>
              </Grid>

              {/* Minimum CGPA */}
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Minimum CGPA"
                  value={
                    formData.eligibilityCriteria.minCGPA ??
                    formData.eligibilityCriteria.minCgpa ??
                    ''
                  }
                  onChange={(e) => {
                    const raw = e.target.value;
                    const parsed = raw === '' ? null : parseFloat(raw);
                    handleInputChange('eligibilityCriteria', {
                      ...formData.eligibilityCriteria,
                      minCGPA: Number.isFinite(parsed) ? parsed : null,
                      minCgpa: Number.isFinite(parsed) ? parsed : null,
                    });
                  }}
                  placeholder="e.g., 7.5"
                  inputProps={{ step: 0.1, min: 0, max: 10 }}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Gender Eligibility (none = All)</InputLabel>
                  <Select
                    multiple
                    value={Array.isArray(formData.eligibilityCriteria.genderEligibility) ? formData.eligibilityCriteria.genderEligibility : []}
                    label="Gender Eligibility (none = All)"
                    onChange={(e) => {
                      const val = Array.isArray(e.target.value) ? e.target.value : [];
                      handleInputChange('eligibilityCriteria', {
                        ...formData.eligibilityCriteria,
                        genderEligibility: val
                      });
                    }}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {(selected || []).map((v) => (
                          <Chip key={v} label={v} size="small" />
                        ))}
                        {(selected || []).length === 0 && <em>All</em>}
                      </Box>
                    )}
                  >
                    {GENDER_ELIGIBILITY_OPTIONS.map((option) => (
                      <MenuItem key={option} value={option}>{option}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              {/* Maximum Backlogs */}
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="Max Backlogs Allowed"
                  value={
                    formData.eligibilityCriteria.maxBacklogs !== null
                    && formData.eligibilityCriteria.maxBacklogs !== undefined
                      ? formData.eligibilityCriteria.maxBacklogs
                      : ''
                  }
                  onChange={(e) => {
                    const raw = e.target.value;
                    const parsed = raw === '' ? null : parseInt(raw, 10);
                    handleInputChange('eligibilityCriteria', {
                      ...formData.eligibilityCriteria,
                      maxBacklogs: Number.isInteger(parsed) ? parsed : null,
                    });
                  }}
                  placeholder="e.g., 0"
                  inputProps={{ min: 0 }}
                />
              </Grid>

              {/* Allowed Years (D5) */}
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Eligible Years (Select Multiple)</InputLabel>
                  <Select
                    multiple
                    value={normalizeYearsList(formData.eligibilityCriteria.allowedYears || formData.eligibilityCriteria.year || [])}
                    label="Eligible Years (Select Multiple)"
                    onChange={(e) => {
                      const value = normalizeYearsList(Array.isArray(e.target.value) ? e.target.value : []);
                      handleInputChange('eligibilityCriteria', {
                        ...formData.eligibilityCriteria,
                        allowedYears: value,
                        year: value,
                      });
                    }}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {(selected || []).length === 0 ? <em>All years</em> : (selected || []).map((v) => (
                          <Chip key={v} label={v} size="small" />
                        ))}
                      </Box>
                    )}
                  >
                    {Object.values(ACADEMIC_YEARS).map((year) => (
                      <MenuItem key={year} value={year}>{year}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                size="small"
                variant="outlined"
                color="warning"
                onClick={() => handleMarkAsNA('eligibilityCriteria')}
              >
                Mark as N/A
              </Button>
            </Box>
          </AccordionDetails>
        </Accordion>

        {/* Required Documents */}
        <Accordion expanded={expanded === 'requiredDocuments'} onChange={handleAccordionChange('requiredDocuments')}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              {getLeftIcon('requiredDocuments')}
              <Typography sx={{ fontWeight: 500, flexGrow: 1 }}>Required Documents</Typography>
              {getStatusLabel(sectionStatus.requiredDocuments)}
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Select required documents or add custom ones
            </Typography>
            <FormGroup>
              <Grid container spacing={1}>
                {predefinedDocuments.map((doc) => (
                  <Grid item xs={12} sm={6} md={4} key={doc}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.requiredDocuments.includes(doc)}
                          onChange={() => handleDocumentToggle(doc)}
                        />
                      }
                      label={doc}
                    />
                  </Grid>
                ))}
              </Grid>
            </FormGroup>

            <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
              <TextField
                size="small"
                label="Add Custom Document"
                value={customDocument}
                onChange={(e) => setCustomDocument(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddCustomDocument()}
              />
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={handleAddCustomDocument}
              >
                Add
              </Button>
            </Box>

            {formData.requiredDocuments.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" gutterBottom>Selected Documents:</Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
                  {formData.requiredDocuments.map((doc, index) => (
                    <Chip
                      key={index}
                      label={doc}
                      onDelete={() => {
                        const newDocs = formData.requiredDocuments.filter((_, i) => i !== index);
                        setFormData(prev => ({ ...prev, requiredDocuments: newDocs }));
                        setSectionStatus(prev => ({
                          ...prev,
                          requiredDocuments: newDocs.length > 0 ? 'completed' : 'incomplete'
                        }));
                      }}
                      color="primary"
                      variant="outlined"
                    />
                  ))}
                </Stack>
              </Box>
            )}
            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                size="small"
                variant="outlined"
                color="warning"
                onClick={() => handleMarkAsNA('requiredDocuments')}
              >
                Mark as N/A
              </Button>
            </Box>
          </AccordionDetails>
        </Accordion>

        {/* Selection Process */}
        <Accordion expanded={expanded === 'selectionProcess'} onChange={handleAccordionChange('selectionProcess')}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              {getLeftIcon('selectionProcess')}
              <Typography sx={{ fontWeight: 500, flexGrow: 1 }}>Selection Process</Typography>
              {getStatusLabel(sectionStatus.selectionProcess)}
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Define the hiring rounds for this drive. Enter round names in order (one per field). Use arrow buttons to reorder.
              </Typography>
            </Box>

            <Stack spacing={2}>
              {selectionRounds.map((round, index) => (
                <Box key={round.id} sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                  <TextField
                    fullWidth
                    size="small"
                    value={round.name}
                    onChange={(e) => {
                      const updated = [...selectionRounds];
                      updated[index] = { ...updated[index], name: e.target.value };
                      setSelectionRounds(updated);
                      syncSelectionRoundsStatus(updated);
                    }}
                    label={`Round ${index + 1}`}
                    placeholder={`e.g., ${['Online Assessment', 'Technical Interview', 'HR Interview', 'Final Round'][index % 4]}`}
                  />
                  {selectionRounds.length > 1 && (
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => {
                        const filtered = selectionRounds.filter((_, i) => i !== index);
                        setSelectionRounds(filtered);
                        syncSelectionRoundsStatus(filtered);
                      }}
                      sx={{ mt: 0.5 }}
                      title="Delete round"
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  )}
                </Box>
              ))}
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => {
                  const newRounds = [...selectionRounds, { id: Math.max(...selectionRounds.map(r => r.id), 0) + 1, name: '' }];
                  setSelectionRounds(newRounds);
                  syncSelectionRoundsStatus(newRounds);
                }}
                size="small"
                sx={{ alignSelf: 'flex-start' }}
              >
                Add Round
              </Button>
            </Stack>

            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                size="small"
                variant="outlined"
                color="warning"
                onClick={() => handleMarkAsNA('selectionProcess')}
              >
                Mark as N/A
              </Button>
            </Box>
          </AccordionDetails>
        </Accordion>

        {/* Salary */}
        <Accordion expanded={expanded === 'salaryRange'} onChange={handleAccordionChange('salaryRange')}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              {getLeftIcon('salaryRange')}
              <Typography sx={{ fontWeight: 500, flexGrow: 1 }}>Salary Range</Typography>
              {getStatusLabel(sectionStatus.salaryRange)}
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Box sx={{ px: 2, pt: 2 }}>
              <Typography variant="subtitle2" gutterBottom color="text.secondary">
                Enter Salary Range (in LPA - Lakhs Per Annum)
              </Typography>
              
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12} sm={5}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Minimum Salary"
                    value={formData.salaryRange.minSalary}
                    onChange={(e) => handleInputChange('salaryRange', { 
                      ...formData.salaryRange, 
                      minSalary: e.target.value 
                    })}
                    placeholder="e.g., 3"
                    inputProps={{ min: 0, step: 0.5 }}
                  />
                </Grid>
                <Grid item xs={12} sm={5}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Maximum Salary"
                    value={formData.salaryRange.maxSalary}
                    onChange={(e) => handleInputChange('salaryRange', { 
                      ...formData.salaryRange, 
                      maxSalary: e.target.value 
                    })}
                    placeholder="e.g., 10"
                    inputProps={{ min: 0, step: 0.5 }}
                  />
                </Grid>
                <Grid item xs={12} sm={2}>
                  <FormControl fullWidth>
                    <InputLabel>Currency</InputLabel>
                    <Select
                      value={formData.salaryRange.currency}
                      onChange={(e) => handleInputChange('salaryRange', { 
                        ...formData.salaryRange, 
                        currency: e.target.value 
                      })}
                      label="Currency"
                    >
                      <MenuItem value="INR">₹ INR (LPA)</MenuItem>
                      <MenuItem value="USD">$ USD</MenuItem>
                      <MenuItem value="EUR">€ EUR</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Box sx={{ mt: 3, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Selected Range:
                </Typography>
                <Typography variant="h6" color="primary" sx={{ fontWeight: 600 }}>
                  {formData.salaryRange.minSalary && formData.salaryRange.maxSalary 
                    ? `${formData.salaryRange.currency === 'INR' ? '₹' : formData.salaryRange.currency === 'USD' ? '$' : '€'}${formData.salaryRange.minSalary}-${formData.salaryRange.maxSalary}` 
                    : 'Not set'}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                size="small"
                variant="outlined"
                color="warning"
                onClick={() => handleMarkAsNA('salaryRange')}
              >
                Mark as N/A
              </Button>
            </Box>
          </AccordionDetails>
        </Accordion>

        {/* Location */}
        <Accordion expanded={expanded === 'location'} onChange={handleAccordionChange('location')}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              {getLeftIcon('location')}
              <Typography sx={{ fontWeight: 500, flexGrow: 1 }}>Location</Typography>
              {getStatusLabel(sectionStatus.location)}
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Select one or more job locations
            </Typography>
            <FormGroup>
              <Grid container spacing={1}>
                {predefinedLocations.map((loc) => (
                  <Grid item xs={12} sm={6} md={4} key={loc}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={formData.location.includes(loc)}
                          onChange={() => handleLocationToggle(loc)}
                        />
                      }
                      label={loc}
                    />
                  </Grid>
                ))}
              </Grid>
            </FormGroup>

            <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <TextField
                size="small"
                fullWidth
                label="Other Location"
                placeholder="Enter a new location"
                value={customLocation}
                onChange={(e) => setCustomLocation(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomLocation();
                  }
                }}
                sx={{ flex: 1, minWidth: 240 }}
              />
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={handleAddCustomLocation}
                sx={{ whiteSpace: 'nowrap' }}
              >
                Add Other
              </Button>
            </Box>

            {formData.location.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" gutterBottom>Selected Locations:</Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
                  {formData.location.map((loc, index) => (
                    <Chip
                      key={index}
                      label={loc}
                      onDelete={() => {
                        const newLocs = formData.location.filter((_, i) => i !== index);
                        setFormData(prev => ({ ...prev, location: newLocs }));
                        setSectionStatus(prev => ({
                          ...prev,
                          location: newLocs.length > 0 ? 'completed' : 'incomplete'
                        }));
                      }}
                      color="primary"
                      variant="outlined"
                    />
                  ))}
                </Stack>
              </Box>
            )}
            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                size="small"
                variant="outlined"
                color="warning"
                onClick={() => handleMarkAsNA('location')}
              >
                Mark as N/A
              </Button>
            </Box>
          </AccordionDetails>
        </Accordion>

        {/* Contact Card */}
        <Accordion expanded={expanded === 'contactCard'} onChange={handleAccordionChange('contactCard')}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              {getLeftIcon('contactCard')}
              <Typography sx={{ fontWeight: 500, flexGrow: 1 }}>Point of Contact</Typography>
              {getStatusLabel(sectionStatus.contactCard)}
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Point of Contact</InputLabel>
                  <Select
                    value={formData.pointOfContact || ''}
                    label="Point of Contact"
                    onChange={(e) => handleInputChange('pointOfContact', e.target.value)}
                    required
                  >
                    {placementMembersLoading ? (
                      <MenuItem value=""><em>Loading...</em></MenuItem>
                    ) : (!placementMembersData || !placementMembersData.members || placementMembersData.members.length === 0) ? (
                      <MenuItem value=""><em>No members found</em></MenuItem>
                    ) : (
                      [
                        // Preserve saved contact even if not in current directory
                        ...(formData.pointOfContact
                          && !(placementMembersData.members || []).some(
                            (m) => (m.email || '').toLowerCase() === String(formData.pointOfContact).toLowerCase()
                          )
                          ? [(
                            <MenuItem key={`saved-${formData.pointOfContact}`} value={formData.pointOfContact}>
                              {formData.contactName
                                ? `${formData.contactName} (saved)`
                                : formData.pointOfContact}
                            </MenuItem>
                          )]
                          : []),
                        ...(placementMembersData.members || []).map((m) => {
                          const titlePrefix = (m.title || '').toString().trim();
                          const nameStr = (m.name || '').toString().trim();
                          const strippedName = nameStr.replace(/^((mr|mrs|ms|dr|prof)\.?\s+)/i, '').trim();
                          const displayName = titlePrefix ? `${titlePrefix} ${strippedName}` : nameStr;
                          return (
                            <MenuItem key={m.email || m.id} value={m.email}>
                              {displayName}{m.designation ? ` — ${m.designation}` : ''}
                            </MenuItem>
                          );
                        }),
                      ]
                    )}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Contact Name"
                  value={formData.contactName}
                  InputProps={{ readOnly: true }}
                  placeholder="Filled from point of contact"
                  required
                  helperText="Auto-filled when you select a point of contact"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Designation"
                  value={formData.contactDesignation}
                  onChange={(e) => handleInputChange('contactDesignation', e.target.value)}
                  InputProps={{ readOnly: true }}
                  placeholder="e.g., Training & Placement Officer"
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  type="email"
                  label="Email Address"
                  value={formData.contactEmail}
                  onChange={(e) => handleInputChange('contactEmail', e.target.value)}
                  InputProps={{ readOnly: true }}
                  placeholder="e.g., placement@vvit.edu.in"
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  value={formData.contactPhone}
                  onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                  InputProps={{ readOnly: true }}
                  placeholder="e.g., +91 98765 43210"
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Office Hours</InputLabel>
                  <Select
                    value={formData.contactOfficeHours}
                    onChange={(e) => handleInputChange('contactOfficeHours', e.target.value)}
                    label="Office Hours"
                  >
                    <MenuItem value="9:00 AM - 5:00 PM">9:00 AM - 5:00 PM</MenuItem>
                    <MenuItem value="10:00 AM - 6:00 PM">10:00 AM - 6:00 PM</MenuItem>
                    <MenuItem value="9:00 AM - 6:00 PM">9:00 AM - 6:00 PM</MenuItem>
                    <MenuItem value="8:00 AM - 4:00 PM">8:00 AM - 4:00 PM</MenuItem>
                    <MenuItem value="Flexible">Flexible</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </AccordionDetails>
        </Accordion>
      </Box>

      {/* Action Buttons - Inside Container */}
      <Box sx={{ my: 4, display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Button
          variant="outlined"
          startIcon={<VisibilityIcon />}
          onClick={handlePreview}
          size="large"
        >
          View Preview
        </Button>
        {canSaveAsDraft && (
          <Button
            variant="outlined"
            startIcon={<SaveIcon />}
            onClick={handleSaveDraft}
            disabled={isSubmitting}
            size="large"
          >
            Save as Draft
          </Button>
        )}
        {!isEditMode && (
          <Button
            variant="contained"
            color="warning"
            startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : <ThumbUpIcon />}
            onClick={handleSubmitForApproval}
            disabled={isSubmitting}
            size="large"
          >
            {isSubmitting ? 'Submitting...' : 'Submit for Approval'}
          </Button>
        )}
        {isEditMode && (
          <Button
            variant="contained"
            startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
            onClick={handleSubmit}
            disabled={isSubmitting}
            size="large"
          >
            {isSubmitting ? 'Submitting...' : getEditSubmitLabel()}
          </Button>
        )}
      </Box>

      {/* Preview Dialog */}
      <Dialog
        open={previewOpen}
        onClose={handleClosePreview}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            maxHeight: '90vh'
          }
        }}
      >
        <DialogTitle>
          <Typography variant="h5" fontWeight="bold">Drive Preview</Typography>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={3}>
            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>Company Name</Typography>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>{formData.company || '-'}</Typography>
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>Drive Type</Typography>
              <Typography variant="body1">{formatDriveCategoryLabel(formData.driveCategory)}</Typography>
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>Job Role</Typography>
              <Typography variant="body1">{formData.jobRole || '-'}</Typography>
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>Job Description</Typography>
              <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                {sanitizeWhatsAppMarkdown(formData.jobDescription) || '-'}
              </Typography>
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>Eligibility Criteria</Typography>
              {typeof formData.eligibilityCriteria === 'object' && formData.eligibilityCriteria !== null ? (
                <Box>
                  {Array.isArray(formData.eligibilityCriteria.branches) && formData.eligibilityCriteria.branches.includes(ALL_BRANCHES_TOKEN) ? (
                    <Typography variant="body2" sx={{ mb: 0.5 }}>
                      <strong>Branches:</strong> {Object.values(BRANCHES).join(', ')}
                    </Typography>
                  ) : (formData.eligibilityCriteria.branches?.length > 0 && (
                    <Typography variant="body2" sx={{ mb: 0.5 }}>
                      <strong>Branches:</strong> {formData.eligibilityCriteria.branches.join(', ')}
                    </Typography>
                  ))}
                  {(formData.eligibilityCriteria.minCGPA || formData.eligibilityCriteria.minCgpa) && (
                    <Typography variant="body2" sx={{ mb: 0.5 }}>
                      <strong>Min CGPA:</strong> {formData.eligibilityCriteria.minCGPA ?? formData.eligibilityCriteria.minCgpa}
                    </Typography>
                  )}
                  {Array.isArray(formData.eligibilityCriteria.genderEligibility) ? (
                    formData.eligibilityCriteria.genderEligibility.length > 0 ? (
                      <Typography variant="body2" sx={{ mb: 0.5 }}>
                        <strong>Gender Eligibility:</strong> {formatGenderLabel(formData.eligibilityCriteria.genderEligibility)}
                      </Typography>
                    ) : (
                      <Typography variant="body2" sx={{ mb: 0.5 }}>
                        <strong>Gender Eligibility:</strong> All Genders
                      </Typography>
                    )
                  ) : (
                    formData.eligibilityCriteria.genderEligibility ? (
                      <Typography variant="body2" sx={{ mb: 0.5 }}>
                        <strong>Gender Eligibility:</strong> {formatGenderLabel(formData.eligibilityCriteria.genderEligibility)}
                      </Typography>
                    ) : null
                  )}
                  {formData.eligibilityCriteria.maxBacklogs !== null && formData.eligibilityCriteria.maxBacklogs !== undefined && (
                    <Typography variant="body2" sx={{ mb: 0.5 }}>
                      <strong>Max Backlogs:</strong> {formData.eligibilityCriteria.maxBacklogs}
                    </Typography>
                  )}
                  {Array.isArray(formData.eligibilityCriteria.allowedYears) && formData.eligibilityCriteria.allowedYears.length > 0 && (
                    <Typography variant="body2" sx={{ mb: 0.5 }}>
                      <strong>Allowed Years:</strong> {formData.eligibilityCriteria.allowedYears.join(', ')}
                    </Typography>
                  )}
                </Box>
              ) : (
                <Typography variant="body1">{formData.eligibilityCriteria || '-'}</Typography>
              )}
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>Required Skills</Typography>
              {formData.requiredSkills && formData.requiredSkills.length > 0 ? (
                <Stack direction="row" flexWrap="wrap" gap={1}>
                  {formData.requiredSkills.map((skill, index) => (
                    <Chip key={index} label={skill} size="small" color="primary" variant="outlined" />
                  ))}
                </Stack>
              ) : (
                <Typography variant="body1">-</Typography>
              )}
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>Job Type</Typography>
              <Typography variant="body1">{formData.jobType || '-'}</Typography>
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>Salary Range</Typography>
              <Typography variant="body1">
                {formData.salaryRange?.minSalary && formData.salaryRange?.maxSalary 
                  ? `₹${formData.salaryRange.minSalary}-${formData.salaryRange.maxSalary} LPA (${formData.salaryRange.currency || 'INR'})` 
                  : '-'}
              </Typography>
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>Application Deadline</Typography>
              <Typography variant="body1">
                {formData.applicationDeadline 
                  ? new Date(formData.applicationDeadline).toLocaleDateString()
                  : '-'}
              </Typography>
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>Benefits & Perks</Typography>
              {formData.benefits && formData.benefits.length > 0 ? (
                <Stack direction="row" flexWrap="wrap" gap={1}>
                  {formData.benefits.map((benefit, index) => (
                    <Chip key={index} label={benefit} size="small" color="success" variant="outlined" />
                  ))}
                </Stack>
              ) : (
                <Typography variant="body1">-</Typography>
              )}
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>Job Location</Typography>
              <Typography variant="body1">
                {Array.isArray(formData.location) && formData.location.length > 0
                  ? formData.location.join(', ')
                  : (sectionStatus.location === 'not-applicable' ? 'N/A' : '-')}
              </Typography>
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>Required Documents</Typography>
              {Array.isArray(formData.requiredDocuments) && formData.requiredDocuments.length > 0 ? (
                <Stack direction="row" flexWrap="wrap" gap={1}>
                  {formData.requiredDocuments.map((doc, index) => (
                    <Chip key={index} label={doc} size="small" variant="outlined" />
                  ))}
                </Stack>
              ) : (
                <Typography variant="body1">{sectionStatus.requiredDocuments === 'not-applicable' ? 'N/A' : '-'}</Typography>
              )}
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>Selection Process</Typography>
              <Typography variant="body1">
                {selectionRounds.filter((r) => r.name?.trim()).map((r) => r.name.trim()).join(' → ')
                  || (sectionStatus.selectionProcess === 'not-applicable' ? 'N/A' : '-')}
              </Typography>
            </Box>

            <Box>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>Point of Contact</Typography>
              <Typography variant="body1">
                {formData.contactName || '-'}
                {formData.contactDesignation && ` (${formData.contactDesignation})`}
              </Typography>
              {formData.contactEmail && (
                <Typography variant="body2" color="text.secondary">
                  Email: {formData.contactEmail}
                </Typography>
              )}
              {formData.contactPhone && (
                <Typography variant="body2" color="text.secondary">
                  Phone: {formData.contactPhone}
                </Typography>
              )}
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClosePreview} disabled={isSubmitting}>Close</Button>
          {!isEditMode && (
            <Button 
              onClick={handleSubmitForApproval}
              variant="contained"
              color="warning"
              startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : <ThumbUpIcon />}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit for Approval'}
            </Button>
          )}
          {isEditMode && (
            <Button 
              onClick={handleSubmit} 
              variant="contained" 
              startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : <SendIcon />}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : getEditSubmitLabel()}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Load Draft Confirmation Dialog */}
      <Dialog
        open={loadDraftDialogOpen}
        onClose={handleDiscardDraft}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Load Saved Drive Draft?</DialogTitle>
        <DialogContent>
          <Typography>
            A saved drive draft was found on the server. Would you like to continue editing it?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDiscardDraft} color="inherit">
            Start Fresh
          </Button>
          <Button onClick={handleLoadDraft} variant="contained" autoFocus>
            Load Draft
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CreateJobNotification;
