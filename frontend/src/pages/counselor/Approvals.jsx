import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Container,
  Stack,
  Tab,
  Tabs,
  Typography,
  Grid,
  Paper,
  useTheme,
} from '@mui/material';
import {
  AssignmentTurnedIn as AssignmentTurnedInIcon,
  Person as PersonIcon,
  PrintOutlined as PrintOutlinedIcon,
  VisibilityOutlined as VisibilityOutlinedIcon,
  VerifiedOutlined as VerifiedOutlinedIcon,
  HourglassBottomOutlined as HourglassBottomOutlinedIcon,
  BadgeOutlined as BadgeOutlinedIcon,
  SchoolOutlined as SchoolOutlinedIcon,
  ArticleOutlined as ArticleOutlinedIcon,
  ContactMailOutlined as ContactMailOutlinedIcon,
  FolderOutlined as FolderOutlinedIcon,
} from '@mui/icons-material';
import { counselorApprovalsService } from '../../services/counselorApprovalsService';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, TextField } from '@mui/material';
import { pageBackgroundStyle, heroSectionStyle, elevatedSurfaceStyle } from '../../theme/designSystem';

const humanizeKey = (key = '') => String(key)
  .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
  .replace(/[_-]+/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()
  .replace(/^./, (char) => char.toUpperCase());

const isDataUrl = (value) => typeof value === 'string' && value.startsWith('data:');

const summarizeObjectItem = (item) => {
  if (!isPlainObject(item)) return renderSimpleText(item);

  const title = item.title || item.name || item.company || item.platform || item.organization || item.role || item.degree || item.school || item.college || item.label || 'Item';
  const subtitle = item.description || item.summary || item.location || item.branch || '';
  const details = [];

  const pushDetail = (label, value) => {
    if (value === null || value === undefined || value === '') return;
    details.push(`${label}: ${renderSimpleText(value)}`);
  };

  pushDetail('Dates', [item.startDate, item.endDate].filter(Boolean).join(' to '));
  pushDetail('Tech stack', item.techStack);
  pushDetail('Achievements', item.achievements);
  pushDetail('Role', item.role);
  pushDetail('Platform', item.platform);
  pushDetail('Organization', item.organization);
  pushDetail('Credential ID', item.credentialId);
  pushDetail('Credential URL', item.credentialUrl);
  pushDetail('Level', item.level);

  const fallbackEntries = Object.entries(item)
    .filter(([key, value]) => !['title', 'name', 'company', 'platform', 'organization', 'role', 'degree', 'description', 'summary', 'location', 'branch', 'startDate', 'endDate', 'techStack', 'achievements', 'credentialId', 'credentialUrl', 'level'].includes(key) && value !== null && value !== undefined && value !== '');

  fallbackEntries.slice(0, 4).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      details.push(`${humanizeKey(key)}: ${value.map((entry) => renderSimpleText(entry)).join(', ')}`);
      return;
    }

    if (isPlainObject(value)) {
      details.push(`${humanizeKey(key)}: ${Object.entries(value)
        .filter(([, nestedValue]) => nestedValue !== null && nestedValue !== undefined && nestedValue !== '')
        .map(([nestedKey, nestedValue]) => `${humanizeKey(nestedKey)} ${renderSimpleText(nestedValue)}`)
        .join(' | ')}`);
      return;
    }

    details.push(`${humanizeKey(key)}: ${renderSimpleText(value)}`);
  });

  return [title, subtitle, ...details].filter(Boolean).join(' • ');
};

const summarizeStructuredValue = (value, depth = 0) => {
  if (value === null || value === undefined || value === '') return 'Not provided';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'number') return String(value);
  if (value instanceof Date) return value.toLocaleString();
  if (typeof value === 'string') {
    if (isDataUrl(value)) return 'Uploaded';
    if (value.length > 160 && /^https?:\/\//i.test(value)) return value;
    return value;
  }

  if (Array.isArray(value)) {
    if (!value.length) return 'Not provided';
    return value
      .slice(0, 8)
      .map((item, index) => {
        const prefix = value.length > 1 ? `${index + 1}. ` : '';
        return `${prefix}${summarizeObjectItem(item)}`;
      })
      .join('\n');
  }

  if (isPlainObject(value)) {
    const keys = Object.keys(value).filter((key) => value[key] !== null && value[key] !== undefined && value[key] !== '');
    if (!keys.length) return 'Not provided';

    if (depth > 2) return 'See section below';

    if ('tenth' in value || 'twelfth' in value || 'graduation' in value) {
      return [
        value.tenth ? `10th: ${summarizeStructuredValue(value.tenth, depth + 1)}` : null,
        value.twelfth ? `12th: ${summarizeStructuredValue(value.twelfth, depth + 1)}` : null,
        value.graduation ? `Graduation: ${summarizeStructuredValue(value.graduation, depth + 1)}` : null,
      ].filter(Boolean).join('\n');
    }

    return keys
      .slice(0, 12)
      .map((key) => {
        const itemValue = value[key];
        if (Array.isArray(itemValue)) {
          return `${humanizeKey(key)}: ${itemValue.map((entry) => summarizeStructuredValue(entry, depth + 1)).join(', ')}`;
        }
        if (isPlainObject(itemValue)) {
          return `${humanizeKey(key)}: ${summarizeStructuredValue(itemValue, depth + 1)}`;
        }
        if (key === 'profilePhoto' || key === 'resumeUrl' || key === 'imageUrl' || key === 'offerLetter') {
          return `${humanizeKey(key)}: ${isDataUrl(itemValue) ? 'Uploaded' : summarizeStructuredValue(itemValue, depth + 1)}`;
        }
        return `${humanizeKey(key)}: ${summarizeStructuredValue(itemValue, depth + 1)}`;
      })
      .join('\n');
  }

  return String(value);
};

const prettyValue = (value) => summarizeStructuredValue(value);

const normalizeStudentProfile = (profile = {}) => {
  const emailMeta = profile.studentEmailMeta || {};
  const graduation = profile.graduation || {};
  const parentDetails = profile.parentDetails || {};
  const counselorDetails = profile.counselorDetails || {};

  return {
    ...profile,
    admissionYear: profile.admissionYear ?? emailMeta.admissionYear ?? null,
    passoutYear: profile.passoutYear ?? emailMeta.passoutYear ?? graduation.expectedGraduation ?? null,
    studentType: profile.studentType ?? emailMeta.studentType ?? null,
    studentTypeCode: profile.studentTypeCode ?? emailMeta.studentTypeCode ?? null,
    collegeCode: profile.collegeCode ?? emailMeta.collegeCode ?? null,
    collegeName: profile.collegeName ?? emailMeta.collegeName ?? null,
    branchNumericCode: profile.branchNumericCode ?? emailMeta.branchNumericCode ?? null,
    programCode: profile.programCode ?? emailMeta.programCode ?? profile.branch ?? null,
    branchName: profile.branchName ?? emailMeta.branchName ?? profile.branch ?? null,
    rollSequence: profile.rollSequence ?? emailMeta.rollSequence ?? null,
    currentCgpa: profile.currentCgpa ?? graduation.currentCgpa ?? profile.cgpa ?? null,
    activeBacklogs: profile.activeBacklogs ?? graduation.activeBacklogs ?? profile.backlogs ?? null,
    totalBacklogs: profile.totalBacklogs ?? graduation.totalBacklogs ?? null,
    clearedBacklogs: profile.clearedBacklogs ?? graduation.clearedBacklogs ?? null,
    currentYear: profile.currentYear ?? profile.year ?? null,
    rollNumber: profile.rollNumber ?? profile.rollno ?? null,
    resumeUrl: profile.resumeUrl ?? profile.resume ?? null,
    parentDetails,
    counselorDetails,
    graduation,
    emailMeta,
  };
};

const formatDateTime = (value) => {
  if (!value) return 'Not provided';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
};

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const isPlainObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

const renderSimpleText = (value) => summarizeStructuredValue(value);

const renderChipGroup = (items) => {
  const list = Array.isArray(items) ? items.filter(Boolean) : [];
  if (!list.length) return '<div class="empty">Not provided</div>';
  return `<div class="chipGroup">${list.map((item) => `<span class="chip">${escapeHtml(renderSimpleText(item))}</span>`).join('')}</div>`;
};

const renderArrayCards = (items, mapItem) => {
  const list = Array.isArray(items) ? items.filter(Boolean) : [];
  if (!list.length) return '<div class="empty">Not provided</div>';
  return `<div class="arrayCards">${list.map((item, index) => {
    const mapped = mapItem(item, index) || {};
    const title = mapped.title ? `<div class="arrayCardTitle">${escapeHtml(mapped.title)}</div>` : '';
    const subtitle = mapped.subtitle ? `<div class="arrayCardSubtitle">${escapeHtml(mapped.subtitle)}</div>` : '';
    const lines = Array.isArray(mapped.lines) ? mapped.lines.filter(Boolean) : [];
    return `
      <div class="arrayCard">
        ${title}
        ${subtitle}
        ${lines.length ? `<div class="arrayCardLines">${lines.map((line) => `<div class="arrayCardLine">${escapeHtml(line)}</div>`).join('')}</div>` : ''}
      </div>
    `;
  }).join('')}</div>`;
};

const renderNestedObjectGrid = (value, fields = []) => {
  const source = isPlainObject(value) ? value : {};
  const rows = fields.filter((field) => field.key).map((field) => ({
    label: field.label,
    value: source[field.key],
  })).filter((item) => item.value !== null && item.value !== undefined && item.value !== '');

  if (!rows.length) return '<div class="empty">Not provided</div>';

  return `<div class="nestedGrid">${rows.map((row) => `
    <div class="nestedItem">
      <div class="nestedLabel">${escapeHtml(row.label)}</div>
      <div class="nestedValue">${escapeHtml(renderSimpleText(row.value)).replace(/\n/g, '<br/>')}</div>
    </div>
  `).join('')}</div>`;
};

const renderPrintableField = ({ label, value, type = 'text' }) => {
  let content = '<div class="empty">Not provided</div>';

  if (type === 'chips') {
    content = renderChipGroup(value);
  } else if (type === 'cards') {
    content = renderArrayCards(value, (item) => {
      if (!isPlainObject(item)) {
        return { title: renderSimpleText(item) };
      }

      const title = item.title || item.name || item.company || item.platform || item.organization || item.role || item.degree || 'Item';
      const subtitle = item.description || item.summary || item.location || item.branch || '';
      const lines = Object.entries(item)
        .filter(([key, val]) => !['title', 'name', 'company', 'platform', 'organization', 'role', 'degree', 'description', 'summary', 'location', 'branch'].includes(key) && val !== null && val !== undefined && val !== '')
        .flatMap(([key, val]) => {
          if (Array.isArray(val)) {
            return [`${key}: ${val.map((entry) => renderSimpleText(entry)).join(', ')}`];
          }
          if (isPlainObject(val)) {
            return [`${key}: ${Object.entries(val).map(([nestedKey, nestedVal]) => `${nestedKey} ${renderSimpleText(nestedVal)}`).join(' | ')}`];
          }
          return [`${key}: ${renderSimpleText(val)}`];
        });
      return { title, subtitle, lines };
    });
  } else if (type === 'nested') {
    content = renderNestedObjectGrid(value, [
      { key: 'line1', label: 'Line 1' },
      { key: 'line2', label: 'Line 2' },
      { key: 'landmark', label: 'Landmark' },
      { key: 'city', label: 'City' },
      { key: 'district', label: 'District' },
      { key: 'state', label: 'State' },
      { key: 'pincode', label: 'PIN Code' },
      { key: 'country', label: 'Country' },
      { key: 'phone', label: 'Phone' },
      { key: 'email', label: 'Email' },
      { key: 'relation', label: 'Relation' },
      { key: 'profileVisible', label: 'Profile Visible' },
      { key: 'showContact', label: 'Show Contact' },
      { key: 'board', label: 'Board' },
      { key: 'school', label: 'School' },
      { key: 'year', label: 'Year' },
      { key: 'percentage', label: 'Percentage' },
      { key: 'stream', label: 'Stream' },
      { key: 'college', label: 'College' },
      { key: 'branch', label: 'Branch' },
      { key: 'startYear', label: 'Start Year' },
      { key: 'expectedGraduation', label: 'Expected Graduation' },
      { key: 'currentCgpa', label: 'Current CGPA' },
      { key: 'activeBacklogs', label: 'Active Backlogs' },
      { key: 'clearedBacklogs', label: 'Cleared Backlogs' },
      { key: 'totalBacklogs', label: 'Total Backlogs' },
      { key: 'linkedin', label: 'LinkedIn' },
      { key: 'github', label: 'GitHub' },
      { key: 'portfolio', label: 'Portfolio' },
      { key: 'twitter', label: 'Twitter/X' },
      { key: 'leetcode', label: 'LeetCode' },
      { key: 'youtube', label: 'YouTube' },
      { key: 'id', label: 'ID' },
      { key: 'name', label: 'Name' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Phone' },
      { key: 'department', label: 'Department' },
      { key: 'title', label: 'Title' },
    ]);
  } else if (type === 'object') {
    content = renderNestedObjectGrid(value);
  } else {
    content = `<div class="textValue">${escapeHtml(renderSimpleText(value)).replace(/\n/g, '<br/>')}</div>`;
  }

  return `
    <div class="fieldCard ${type === 'cards' ? 'fieldCardWide' : ''}">
      <div class="fieldLabel">${escapeHtml(label)}</div>
      <div class="fieldValue">${content}</div>
    </div>
  `;
};

const normalizePrintDocument = (selectedRecord, selectedProfile, selectedParent, selectedCounselor) => {
  if (!selectedRecord) return '';

  const lines = [];
  const addSection = (title, rows) => {
    lines.push(`
      <section class="section">
        <h2>${title}</h2>
        <div class="rows">
          ${rows.map((row) => renderPrintableField(row)).join('')}
        </div>
      </section>
    `);
  };

  addSection('Student Identity', [
    { label: 'Full name', value: selectedRecord.name },
    { label: 'Email', value: selectedRecord.email },
    { label: 'Roll number / Admission', value: selectedRecord.rollNumber },
    { label: 'Branch / Program', value: selectedRecord.branch || selectedProfile.branch || selectedProfile.programCode },
    { label: 'Admission year', value: selectedProfile.admissionYear || selectedRecord.admissionYear || selectedProfile.emailMeta?.admissionYear },
    { label: 'Passout year', value: selectedProfile.passoutYear || selectedProfile.emailMeta?.passoutYear || selectedProfile.graduation?.expectedGraduation },
    { label: 'Student type', value: selectedProfile.studentType || selectedProfile.emailMeta?.studentType },
    { label: 'Student type code', value: selectedProfile.studentTypeCode || selectedProfile.emailMeta?.studentTypeCode },
    { label: 'College code', value: selectedProfile.collegeCode || selectedProfile.emailMeta?.collegeCode },
    { label: 'College name', value: selectedProfile.collegeName || selectedProfile.emailMeta?.collegeName },
    { label: 'Branch numeric code', value: selectedProfile.branchNumericCode || selectedProfile.emailMeta?.branchNumericCode },
    { label: 'Program code', value: selectedProfile.programCode || selectedProfile.emailMeta?.programCode },
    { label: 'Branch name', value: selectedProfile.branchName || selectedProfile.emailMeta?.branchName },
    { label: 'Roll sequence', value: selectedProfile.rollSequence || selectedProfile.emailMeta?.rollSequence },
    { label: 'Phone', value: selectedProfile.phone },
    { label: 'Date of birth', value: selectedProfile.dateOfBirth },
    { label: 'Gender', value: selectedProfile.gender },
    { label: 'Current year', value: selectedProfile.currentYear || selectedProfile.year },
    { label: 'Placement status', value: selectedProfile.placementStatus },
  ]);

  addSection('Academic & Documents', [
    { label: 'CGPA', value: selectedProfile.cgpa ?? selectedProfile.currentCgpa ?? selectedProfile.graduation?.currentCgpa },
    { label: 'Active backlogs', value: selectedProfile.activeBacklogs ?? selectedProfile.backlogs ?? selectedProfile.graduation?.activeBacklogs },
    { label: 'Total backlogs', value: selectedProfile.totalBacklogs ?? selectedProfile.graduation?.totalBacklogs },
    { label: 'Cleared backlogs', value: selectedProfile.clearedBacklogs ?? selectedProfile.graduation?.clearedBacklogs },
    { label: 'Resume', value: selectedProfile.resume || selectedProfile.resumeUrl || selectedProfile.documents?.resume },
    { label: 'Profile photo', value: selectedProfile.profilePhoto ? 'Uploaded' : 'Not provided' },
    { label: 'Education', value: selectedProfile.education, type: 'nested' },
    { label: 'Skills', value: selectedProfile.skills, type: 'chips' },
    { label: 'Projects', value: selectedProfile.projects, type: 'cards' },
    { label: 'Experience', value: selectedProfile.experience, type: 'cards' },
    { label: 'Achievements', value: selectedProfile.achievements, type: 'cards' },
    { label: 'Certifications', value: selectedProfile.certifications, type: 'cards' },
    { label: 'Social links', value: selectedProfile.socialLinks, type: 'nested' },
    { label: 'Address', value: selectedProfile.address, type: 'nested' },
    { label: 'Settings', value: selectedProfile.settings, type: 'nested' },
  ]);

  addSection('Counselor & Parent Summary', [
    { label: 'Counselor ID', value: selectedProfile.counselorId || selectedCounselor.id },
    { label: 'Counselor email', value: selectedProfile.counselorEmail || selectedCounselor.email },
    { label: 'Counselor name', value: selectedCounselor.name },
    { label: 'Counselor phone', value: selectedCounselor.phone },
    { label: 'Parent name', value: selectedParent.name },
    { label: 'Parent email', value: selectedParent.email },
    { label: 'Parent phone', value: selectedParent.phone },
    { label: 'Parent relation', value: selectedParent.relation },
  ]);

  if (selectedRecord.mode === 'verification') {
    addSection('Verification Gaps', [
      { label: 'Missing fields', value: selectedRecord.missingFields, type: 'chips' },
    ]);
  }

  return `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Student Summary - ${selectedRecord.name || 'Student'}</title>
        <style>
          @page { size: A4; margin: 14mm; }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            font-family: Arial, Helvetica, sans-serif;
            color: #0f172a;
            background: #f3f6fb;
          }
          .page {
            max-width: 210mm;
            margin: 0 auto;
            padding: 20px;
            background: linear-gradient(180deg, #f8fbff 0%, #ffffff 100%);
          }
          .header {
            background: linear-gradient(135deg, #1b365d 0%, #2c5f8d 100%);
            color: white;
            padding: 22px 24px;
            border-radius: 18px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            box-shadow: 0 16px 40px rgba(27, 54, 93, 0.18);
          }
          .header h1 { margin: 0; font-size: 24px; line-height: 1.1; }
          .header p { margin: 6px 0 0; opacity: 0.92; font-size: 13px; }
          .badge {
            background: rgba(255,255,255,0.14);
            border: 1px solid rgba(255,255,255,0.18);
            padding: 8px 12px;
            border-radius: 999px;
            font-size: 12px;
            font-weight: 700;
            white-space: nowrap;
          }
          .meta {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 12px;
            margin: 16px 0 22px;
          }
          .metaCard {
            background: white;
            border: 1px solid #dbe5f0;
            border-radius: 14px;
            padding: 14px 16px;
          }
          .metaLabel { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.08em; font-weight: 700; }
          .metaValue { margin-top: 6px; font-size: 13px; font-weight: 700; color: #0f172a; }
          .section {
            background: white;
            border: 1px solid #dbe5f0;
            border-radius: 16px;
            padding: 16px 18px;
            margin-bottom: 14px;
            box-shadow: 0 10px 24px rgba(15, 23, 42, 0.04);
            break-inside: avoid;
          }
          .section h2 {
            margin: 0 0 12px;
            font-size: 15px;
            color: #1b365d;
            letter-spacing: 0.02em;
          }
          .rows {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }
          .fieldCard {
            border: 1px solid #edf2f7;
            border-radius: 12px;
            padding: 10px 12px;
            background: #fbfdff;
            break-inside: avoid;
          }
          .fieldCardWide { grid-column: 1 / -1; }
          .fieldLabel {
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.06em;
            color: #64748b;
            font-weight: 700;
            margin-bottom: 6px;
          }
          .fieldValue {
            white-space: pre-wrap;
            word-break: break-word;
            font-size: 13px;
            line-height: 1.55;
            color: #0f172a;
          }
          .textValue { white-space: pre-wrap; }
          .empty {
            color: #94a3b8;
            font-style: italic;
          }
          .chipGroup {
            display: flex;
            gap: 8px;
            flex-wrap: wrap;
          }
          .chip {
            display: inline-flex;
            align-items: center;
            padding: 6px 10px;
            border-radius: 999px;
            background: #eaf2ff;
            border: 1px solid #cfe0ff;
            color: #1b365d;
            font-size: 12px;
            font-weight: 700;
          }
          .nestedGrid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
          }
          .nestedItem {
            padding: 10px 12px;
            background: #fff;
            border: 1px solid #edf2f7;
            border-radius: 10px;
          }
          .nestedLabel {
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.06em;
            color: #64748b;
            font-weight: 700;
            margin-bottom: 5px;
          }
          .nestedValue {
            font-size: 13px;
            line-height: 1.55;
            color: #0f172a;
          }
          .arrayCards {
            display: grid;
            gap: 10px;
          }
          .arrayCard {
            border: 1px solid #dbe5f0;
            border-radius: 12px;
            padding: 12px 14px;
            background: #fff;
          }
          .arrayCardTitle {
            font-size: 13px;
            font-weight: 800;
            color: #0f172a;
          }
          .arrayCardSubtitle {
            font-size: 12px;
            color: #475569;
            margin-top: 4px;
          }
          .arrayCardLines {
            margin-top: 8px;
            display: grid;
            gap: 4px;
          }
          .arrayCardLine {
            font-size: 12px;
            color: #334155;
            line-height: 1.45;
          }
          .footer {
            margin-top: 18px;
            padding-top: 12px;
            border-top: 1px solid #dbe5f0;
            font-size: 11px;
            color: #64748b;
            display: flex;
            justify-content: space-between;
            gap: 16px;
          }
          @media print {
            body { background: white; }
            .page { padding: 0; background: white; }
            .header, .section, .metaCard { box-shadow: none; }
          }
          @media (max-width: 900px) {
            .meta, .rows { grid-template-columns: 1fr; }
          }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="header">
            <div>
              <h1>${selectedRecord.mode === 'verification' ? 'Personal Data Verification Summary' : 'Student Login Summary'}</h1>
              <p>Review the full student profile in a print-friendly A4 layout before taking action.</p>
            </div>
            <div class="badge">${selectedRecord.mode === 'verification' ? 'Verification review' : 'Login review'}</div>
          </div>

          <div class="meta">
            <div class="metaCard"><div class="metaLabel">Student</div><div class="metaValue">${selectedRecord.name || 'N/A'}</div></div>
            <div class="metaCard"><div class="metaLabel">Email</div><div class="metaValue">${selectedRecord.email || 'N/A'}</div></div>
            <div class="metaCard"><div class="metaLabel">Status</div><div class="metaValue">${selectedRecord.latestApplicationStatus || 'N/A'}</div></div>
          </div>

          ${lines.join('')}

          <div class="footer">
            <span>Generated by HireHub counselor approvals</span>
            <span>${new Date().toLocaleString()}</span>
          </div>
        </div>
      </body>
    </html>
  `;
};

const openPrintPreview = (selectedRecord, selectedProfile, selectedParent, selectedCounselor) => {
  if (!selectedRecord) return;

  const previewWindow = window.open('', '_blank', 'width=1100,height=900');
  if (!previewWindow) return;

  previewWindow.document.open();
  previewWindow.document.write(normalizePrintDocument(selectedRecord, selectedProfile, selectedParent, selectedCounselor));
  previewWindow.document.close();
  previewWindow.focus();
};

const DetailRow = ({ label, value }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 0.6, borderBottom: '1px solid', borderColor: 'divider' }}>
    <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.secondary', minWidth: 160 }}>
      {label}
    </Typography>
    <Typography variant="body2" sx={{ textAlign: 'right', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
      {prettyValue(value)}
    </Typography>
  </Box>
);

const getMissingPersonalDataFields = (student, parent) => {
  const missing = [];

  if (!student?.phone) missing.push('Phone');
  if (!student?.branch) missing.push('Branch');
  if (student?.cgpa === null || student?.cgpa === undefined || student?.cgpa === '') missing.push('CGPA');
  if (!student?.resume && !student?.resumeUrl) missing.push('Resume');
  if (!student?.education || Object.keys(student.education || {}).length === 0) missing.push('Education');
  if (!student?.skills || (Array.isArray(student.skills) && student.skills.length === 0)) missing.push('Skills');
  if (!parent?.email && !parent?.phone) missing.push('Parent contact');

  return missing;
};

const ApprovalCard = ({ record, mode, onViewDetails }) => {
  const isLoginMode = mode === 'login';

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, overflow: 'hidden' }}>
      <CardContent>
        <Stack spacing={1.25}>
          <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="space-between" flexWrap="wrap">
            <Stack direction="row" spacing={1.25} alignItems="center">
              <Box sx={{ width: 42, height: 42, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'primary.main', color: '#fff' }}>
                <PersonIcon sx={{ fontSize: 22 }} />
              </Box>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  {record.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {record.rollNumber || 'N/A'} {record.branch ? `• ${record.branch}` : ''}
                </Typography>
              </Box>
            </Stack>

            <Chip
              size="small"
              color={isLoginMode ? 'warning' : (record.missingFields.length > 0 ? 'warning' : 'success')}
              label={isLoginMode ? 'Pending login approval' : `${record.missingFields.length} fields pending`}
            />
          </Stack>

          {isLoginMode ? (
            <>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                {record.applicationChips.length > 0 ? (
                  record.applicationChips.map((item) => (
                    <Chip key={item} label={item} size="small" variant="outlined" />
                  ))
                ) : (
                  <Chip label="Awaiting first approval" size="small" variant="outlined" />
                )}
              </Stack>
            </>
          ) : (
            <>
              <Typography variant="body2" color="text.secondary">
                Missing personal data fields that need verification.
              </Typography>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                {record.missingFields.length > 0 ? (
                  record.missingFields.map((item) => (
                    <Chip key={item} label={item} size="small" color="warning" variant="outlined" />
                  ))
                ) : (
                  <Chip label="All required data present" size="small" color="success" variant="outlined" />
                )}
              </Stack>
            </>
          )}

          <Button
            variant="text"
            color="inherit"
            onClick={onViewDetails}
            sx={{ alignSelf: 'flex-start', px: 0, minWidth: 'unset', fontWeight: 700 }}
          >
            View full summary
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
};

const SectionTitle = ({ icon: Icon, title, subtitle }) => (
  <Stack direction="row" spacing={1.25} alignItems="flex-start" sx={{ mb: 1.25 }}>
    <Box sx={{ width: 36, height: 36, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'primary.main', color: '#fff', flexShrink: 0 }}>
      <Icon sx={{ fontSize: 20 }} />
    </Box>
    <Box>
      <Typography variant="subtitle1" sx={{ fontWeight: 900, lineHeight: 1.2 }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="caption" color="text.secondary">
          {subtitle}
        </Typography>
      )}
    </Box>
  </Stack>
);

const Approvals = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [records, setRecords] = useState([]);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [actionPayload, setActionPayload] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [summaryDialogOpen, setSummaryDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [loginResponse, personalResponse] = await Promise.all([
          counselorApprovalsService.listLoginApprovals(),
          counselorApprovalsService.listPersonalDataApprovals(),
        ]);

        const loginItems = Array.isArray(loginResponse) ? loginResponse : [];
        const personalItems = Array.isArray(personalResponse) ? personalResponse : [];

        const loginRecords = loginItems.map((student) => ({
          id: student.email,
          mode: 'login',
          name: student.name || student.email || 'Student',
          email: student.email,
          rollNumber: student.admissionYear ? `${student.admissionYear}` : 'N/A',
          branch: student.programCode || '',
          admissionYear: student.admissionYear,
          programCode: student.programCode,
          onboardingStatus: student.onboardingStatus,
          pendingApplicationCount: 1,
          latestApplicationStatus: student.onboardingStatus || 'pending_login_approval',
          applicationChips: [
            student.admissionYear ? `Admission Year: ${student.admissionYear}` : null,
            student.programCode ? `Program: ${student.programCode}` : null,
          ].filter(Boolean),
          missingFields: [],
        }));

        const verificationRecords = personalItems.map((student) => {
          const profile = normalizeStudentProfile(student.profile || {});
          const parentDetails = profile.parentDetails || {};
          const missingFields = getMissingPersonalDataFields(profile, parentDetails);

          return {
            id: student.email,
            mode: 'verification',
            name: student.name || profile.firstName || student.email || 'Student',
            email: student.email,
            profile,
            rollNumber: profile.rollNumber || profile.rollno || 'N/A',
            branch: profile.branch || '',
            pendingApplicationCount: 0,
            latestApplicationStatus: student.onboardingStatus || 'pending_profile_verification',
            applicationChips: [],
            missingFields,
          };
        });

        setRecords([...loginRecords, ...verificationRecords]);
      } catch (err) {
        setError(err?.message || 'Failed to load approvals');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const totalStudentApprovals = records.length;
  const pendingApprovals = records.filter((item) => item.mode === 'login').length;
  const pendingPersonalVerifications = records.filter((item) => item.mode === 'verification').length;

  const loginApprovalItems = useMemo(
    () => records.filter((item) => item.mode === 'login'),
    [records]
  );

  const personalVerificationItems = useMemo(
    () => records.filter((item) => item.mode === 'verification'),
    [records]
  );

  const activeRecords = activeTab === 0 ? loginApprovalItems : personalVerificationItems;

  const openSummaryDialog = (record) => {
    setSelectedRecord(record);
    setRejectionReason('');
    setSummaryDialogOpen(true);
  };

  const closeSummaryDialog = () => {
    setSummaryDialogOpen(false);
    setSelectedRecord(null);
    setRejectionReason('');
  };

  const openActionDialog = (mode, email) => {
    setActionPayload({ mode, email });
    setActionDialogOpen(true);
  };

  const closeActionDialog = () => {
    setActionDialogOpen(false);
    setActionPayload(null);
  };

  const selectedProfile = selectedRecord?.profile || {};
  const selectedParent = selectedProfile?.parentDetails || {};
  const selectedCounselor = selectedProfile?.counselorDetails || {};
  const selectedMissingFields = selectedRecord?.missingFields || [];
  const summaryPreviewHtml = selectedRecord
    ? normalizePrintDocument(selectedRecord, selectedProfile, selectedParent, selectedCounselor)
    : '';

  const performAction = async (action, reason) => {
    if (!actionPayload) return;
    setActionLoading(true);
    try {
      const payload = { studentEmail: actionPayload.email, action, rejectionReason: reason };
      if (actionPayload.mode === 'login') {
        await counselorApprovalsService.handleLoginApproval(payload);
      } else {
        await counselorApprovalsService.handlePersonalDataApproval(payload);
      }
      // Refresh list by reloading page data
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert(err.message || 'Action failed');
    } finally {
      setActionLoading(false);
      closeActionDialog();
    }
  };

  return (
    <Box sx={pageBackgroundStyle(theme)}>
      <Container maxWidth="xl" sx={{ py: { xs: 2, md: 3 } }}>
        <Box sx={{ ...heroSectionStyle(theme), mb: 2.5 }}>
          <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
            <Box sx={{ width: 72, height: 72, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: 'rgba(255,255,255,0.16)' }}>
              <AssignmentTurnedInIcon sx={{ fontSize: 38, color: '#fff' }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" sx={{ color: '#fff', fontWeight: 800 }}>My Approvals</Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                Review student login approvals and personal data verification from one place.
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap' }}>
                <Chip label={`Total Student Approvals: ${totalStudentApprovals}`} sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} size="small" />
                <Chip label={`Pending Approvals: ${pendingApprovals}`} sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} size="small" />
                <Chip label={`Pending Personal Data Verifications: ${pendingPersonalVerifications}`} sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff' }} size="small" />
              </Stack>
            </Box>
          </Stack>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Tabs
            value={activeTab}
            onChange={(_, value) => setActiveTab(value)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              '& .MuiTab-root': { fontWeight: 700, textTransform: 'none' },
              '& .MuiTabs-indicator': { height: 3, borderRadius: 999 },
            }}
          >
            <Tab label={`Student Login Approvals (${loginApprovalItems.length})`} />
            <Tab label={`Personal Data Verification (${personalVerificationItems.length})`} />
          </Tabs>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : activeRecords.length === 0 ? (
          <Alert severity="info">
            {activeTab === 0
              ? 'No student login approvals are pending.'
              : 'No personal data verification items are pending.'}
          </Alert>
        ) : (
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' } }}>
            {activeRecords.map((record) => (
              <div key={record.id}>
                <ApprovalCard
                  record={record}
                  mode={activeTab === 0 ? 'login' : 'verification'}
                  onViewDetails={() => openSummaryDialog(record)}
                />
                <Box sx={{ display: 'flex', gap: 1, mt: 1, mb: 2 }}>
                  <Button variant="contained" color="success" onClick={() => openSummaryDialog(record)}>Review & Approve</Button>
                  <Button variant="outlined" color="error" onClick={() => openSummaryDialog(record)}>Review & Reject</Button>
                </Box>
              </div>
            ))}
          </Box>
        )}
      </Container>

      {summaryDialogOpen && selectedRecord && (
        <Box
          sx={{
            position: 'fixed',
            inset: 0,
            zIndex: theme.zIndex.modal,
            bgcolor: 'rgba(2, 6, 23, 0.84)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'stretch',
            p: { xs: 1.5, md: 2.5 },
          }}
        >
          <Box
            sx={{
              width: '100%',
              maxWidth: 1220,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: 1.5,
              overflow: 'hidden',
            }}
          >
            <Paper
              elevation={0}
              sx={{
                px: { xs: 2, md: 2.5 },
                py: 1.5,
                borderRadius: 3,
                width: '100%',
                bgcolor: 'rgba(15, 23, 42, 0.96)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
                flexWrap: 'wrap',
              }}
            >
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 900, lineHeight: 1.1 }}>
                  {selectedRecord.mode === 'verification' ? 'Personal Data Verification Summary' : 'Student Login Summary'}
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.82)', mt: 0.5 }}>
                  Direct print-preview view for counselor review before approval or rejection.
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                <Chip label={`Status: ${selectedRecord.latestApplicationStatus || 'N/A'}`} size="small" color="primary" variant="outlined" sx={{ bgcolor: 'rgba(255,255,255,0.05)', color: '#fff', borderColor: 'rgba(255,255,255,0.18)' }} />
                {selectedRecord.mode === 'verification' ? (
                  <Chip label={`${selectedMissingFields.length} fields pending`} size="small" color="warning" variant="outlined" sx={{ bgcolor: 'rgba(255,255,255,0.05)', color: '#fff', borderColor: 'rgba(255,255,255,0.18)' }} />
                ) : (
                  <Chip label="Login approval" size="small" color="warning" variant="outlined" sx={{ bgcolor: 'rgba(255,255,255,0.05)', color: '#fff', borderColor: 'rgba(255,255,255,0.18)' }} />
                )}
              </Stack>
            </Paper>

            <Box
              sx={{
                flex: 1,
                minHeight: 0,
                overflowY: 'auto',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-start',
                width: '100%',
              }}
            >
              <Paper
                variant="outlined"
                sx={{
                  width: '100%',
                  maxWidth: 1180,
                  bgcolor: '#fff',
                  borderRadius: 4,
                  overflow: 'hidden',
                  boxShadow: '0 22px 60px rgba(0,0,0,0.28)',
                  borderColor: 'rgba(148,163,184,0.38)',
                }}
              >
                <Box sx={{ width: '100%', height: { xs: '72vh', md: '74vh' }, bgcolor: '#fff' }}>
                  <Box
                    component="iframe"
                    title="Student summary preview"
                    srcDoc={summaryPreviewHtml}
                    sx={{ width: '100%', height: '100%', border: 0, bgcolor: '#fff' }}
                  />
                </Box>
              </Paper>
            </Box>

            <Paper
              variant="outlined"
              sx={{
                p: { xs: 1.75, md: 2 },
                borderRadius: 3,
                width: '100%',
                bgcolor: 'background.paper',
                borderColor: 'divider',
                display: 'grid',
                gap: 2,
              }}
            >
              <Box>
                <SectionTitle icon={ArticleOutlinedIcon} title="Action Note" subtitle="Use this only when rejecting the request" />
                <TextField
                  label="Rejection reason"
                  placeholder="Explain the issue clearly so the student can fix and resubmit"
                  fullWidth
                  multiline
                  minRows={4}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  sx={{ bgcolor: '#fff' }}
                />
              </Box>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} justifyContent="flex-end" sx={{ width: '100%' }}>
                <Button onClick={closeSummaryDialog} disabled={actionLoading} variant="outlined">
                  Close
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  disabled={!selectedRecord || actionLoading}
                  onClick={async () => {
                    if (!selectedRecord) return;
                    if (!rejectionReason?.trim()) {
                      alert('Please enter a rejection reason before rejecting.');
                      return;
                    }
                    setActionLoading(true);
                    try {
                      const payload = { studentEmail: selectedRecord.email || selectedRecord.id, action: 'reject', rejectionReason };
                      if (selectedRecord.mode === 'login') {
                        await counselorApprovalsService.handleLoginApproval(payload);
                      } else {
                        await counselorApprovalsService.handlePersonalDataApproval(payload);
                      }
                      window.location.reload();
                    } catch (err) {
                      console.error(err);
                      alert(err.message || 'Action failed');
                    } finally {
                      setActionLoading(false);
                      closeSummaryDialog();
                    }
                  }}
                >
                  Reject
                </Button>
                <Button
                  variant="contained"
                  color="success"
                  disabled={!selectedRecord || actionLoading}
                  onClick={async () => {
                    if (!selectedRecord) return;
                    setActionLoading(true);
                    try {
                      const payload = { studentEmail: selectedRecord.email || selectedRecord.id, action: 'approve' };
                      if (selectedRecord.mode === 'login') {
                        await counselorApprovalsService.handleLoginApproval(payload);
                      } else {
                        await counselorApprovalsService.handlePersonalDataApproval(payload);
                      }
                      window.location.reload();
                    } catch (err) {
                      console.error(err);
                      alert(err.message || 'Action failed');
                    } finally {
                      setActionLoading(false);
                      closeSummaryDialog();
                    }
                  }}
                >
                  Approve
                </Button>
              </Stack>
            </Paper>
          </Box>
        </Box>
      )}

      <Dialog open={actionDialogOpen} onClose={closeActionDialog} fullWidth>
        <DialogTitle>Approval action</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Please confirm your action. If rejecting, provide a mandatory rejection reason.
          </DialogContentText>
          <TextField
            autoFocus
            margin="dense"
            id="reason"
            label="Rejection reason (required for reject)"
            type="text"
            fullWidth
            variant="standard"
            onChange={(e) => setActionPayload((p) => ({ ...p, reason: e.target.value }))}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeActionDialog} disabled={actionLoading}>Cancel</Button>
          <Button onClick={() => performAction('approve', actionPayload?.reason)} disabled={actionLoading}>Approve</Button>
          <Button color="error" onClick={() => performAction('reject', actionPayload?.reason)} disabled={actionLoading}>Reject</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Approvals;
