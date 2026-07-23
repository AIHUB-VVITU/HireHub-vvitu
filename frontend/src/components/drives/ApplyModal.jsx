import { useState, useRef, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Checkbox,
  Alert,
  Divider,
  useMediaQuery,
  useTheme,
  IconButton,
  Link,
  Paper,
  Chip,
  CircularProgress,
  Stack,
  TextField,
  Tooltip
} from '@mui/material';
import Grid from '@mui/material/Grid';
import { CheckCircle, Warning, Upload as UploadIcon, Description } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentService } from '../../services/documentService';
import { studentService } from '../../services/studentService';
import toast from 'react-hot-toast';

const normalizeList = (value) => {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === 'string') {
    if (value.includes('→')) {
      return value.split('→').map((v) => v.trim()).filter(Boolean);
    }
    if (value.includes(',')) {
      return value.split(',').map((v) => v.trim()).filter(Boolean);
    }
    if (value.includes('\n')) {
      return value.split('\n').map((v) => v.trim()).filter(Boolean);
    }
    return value.trim() ? [value.trim()] : [];
  }
  return [];
};

const ApplyModal = ({ open, onClose, drive, onApply, isLoading }) => {
  const queryClient = useQueryClient();
  const fileInputsRef = useRef({});
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [uploadingDocs, setUploadingDocs] = useState({});
  const [selectedSourceByDoc, setSelectedSourceByDoc] = useState({});
  
  // Handle inert attribute properly when dialog opens/closes
  useEffect(() => {
    const root = document.getElementById('root');
    if (open && root) {
      root.setAttribute('inert', '');
    } else if (root) {
      root.removeAttribute('inert');
    }
    return () => {
      if (root) {
        root.removeAttribute('inert');
      }
    };
  }, [open]);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [educationForm, setEducationForm] = useState({
    tenthBoard: '',
    tenthSchool: '',
    tenthYear: '',
    tenthPercentage: '',
    twelfthBoard: '',
    twelfthSchool: '',
    twelfthYear: '',
    twelfthPercentage: '',
    twelfthStream: '',
    graduationCollege: '',
    graduationBranch: '',
    graduationStartYear: '',
    graduationExpectedYear: '',
    graduationCgpa: ''
  });

  const roleLabel = drive?.role || drive?.jobRole || 'Role Not Specified';
  const salaryLabel = drive?.salaryRange || (drive?.ctc ? `Rs.${drive.ctc} LPA` : 'Not specified');
  const normalizedLocations = normalizeList(drive?.location);
  const normalizedRequiredSkills = normalizeList(drive?.requiredSkills);
  const normalizedRequiredDocuments = normalizeList(drive?.requiredDocuments);
  const normalizedSelectionProcess = normalizeList(drive?.selectionProcess).map((step) =>
    step.replace(/^\d+\.\s*/, '').trim()
  );
  const descriptionLabel = drive?.description || drive?.jobDescription || 'No description provided.';

  const { data: profile } = useQuery({
    queryKey: ['student-profile-for-apply-modal'],
    queryFn: studentService.getProfile,
    enabled: open,
  });

  useEffect(() => {
    if (!open || !profile) return;

    setEducationForm({
      tenthBoard: profile?.education?.tenth?.board || '',
      tenthSchool: profile?.education?.tenth?.school || '',
      tenthYear: profile?.education?.tenth?.year || '',
      tenthPercentage: profile?.education?.tenth?.percentage || '',
      twelfthBoard: profile?.education?.twelfth?.board || '',
      twelfthSchool: profile?.education?.twelfth?.school || '',
      twelfthYear: profile?.education?.twelfth?.year || '',
      twelfthPercentage: profile?.education?.twelfth?.percentage || '',
      twelfthStream: profile?.education?.twelfth?.stream || '',
      graduationCollege: profile?.education?.graduation?.college || '',
      graduationBranch: profile?.education?.graduation?.branch || '',
      graduationStartYear: profile?.education?.graduation?.startYear || '',
      graduationExpectedYear: profile?.education?.graduation?.expectedGraduation || '',
      graduationCgpa: profile?.education?.graduation?.currentCgpa || ''
    });
  }, [open, profile]);

  // Drive-specific documents
  const { data: driveDocuments = [] } = useQuery({
    queryKey: ['driveDocuments', drive?.id],
    queryFn: () => drive?.id ? documentService.getDocumentsForDrive(drive.id) : Promise.resolve([]),
    enabled: open && !!drive?.id
  });

  // Profile-level reusable documents
  const { data: allMyDocuments = [] } = useQuery({
    queryKey: ['documents'],
    queryFn: documentService.getMyDocuments,
    enabled: open
  });

  const profileDocuments = Array.isArray(allMyDocuments)
    ? allMyDocuments.filter((doc) => !doc.driveId)
    : [];

  const uploadMutation = useMutation({
    mutationFn: ({ file, documentType, driveId }) => 
      documentService.uploadDocumentForDrive(file, documentType, driveId),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries(['driveDocuments', drive?.id]);
      queryClient.invalidateQueries(['documents']);
      setSelectedSourceByDoc((prev) => ({ ...prev, [variables.documentType]: 'drive' }));
      toast.success(`${variables.documentType} uploaded successfully`);
      setUploadingDocs(prev => ({ ...prev, [variables.documentType]: false }));
    },
    onError: (error, variables) => {
      toast.error(`Failed to upload ${variables.documentType}`);
      setUploadingDocs(prev => ({ ...prev, [variables.documentType]: false }));
      console.error('Upload error:', error);
    }
  });

  const matchDocument = (list, requiredDoc) => {
    if (!Array.isArray(list)) return null;
    const reqDoc = String(requiredDoc || '').toLowerCase().trim();
    return list.find((doc) => {
      const docType = String(doc.documentType || '').toLowerCase().trim();
      return docType === reqDoc || docType.includes(reqDoc) || reqDoc.includes(docType);
    }) || null;
  };

  const documentStatus = normalizedRequiredDocuments.map((requiredDoc) => {
    const driveDoc = matchDocument(driveDocuments, requiredDoc);
    const profileDoc = matchDocument(profileDocuments, requiredDoc);

    return {
      name: requiredDoc,
      driveDoc,
      profileDoc,
      hasDriveDoc: !!driveDoc,
      hasProfileDoc: !!profileDoc
    };
  });

  useEffect(() => {
    if (!open) return;
    setSelectedSourceByDoc((prev) => {
      const next = { ...prev };
      documentStatus.forEach((doc) => {
        if (next[doc.name]) return;
        if (doc.hasDriveDoc) {
          next[doc.name] = 'drive';
        } else if (doc.hasProfileDoc) {
          next[doc.name] = 'profile';
        }
      });
      return next;
    });
  }, [open, JSON.stringify(documentStatus.map((d) => ({ n: d.name, d: d.hasDriveDoc, p: d.hasProfileDoc }))) ]);

  // ✅ NEW: Handle file selection and upload
  const handleFileSelect = async (documentType, event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingDocs(prev => ({ ...prev, [documentType]: true }));
    
    uploadMutation.mutate({
      file,
      documentType,
      driveId: drive.id
    });
  };

  const allDocumentsReady = documentStatus.every((doc) => {
    const source = selectedSourceByDoc[doc.name];
    if (source === 'drive') return doc.hasDriveDoc;
    if (source === 'profile') return doc.hasProfileDoc;
    return false;
  });

  const missingDocuments = documentStatus.filter((doc) => {
    const source = selectedSourceByDoc[doc.name];
    if (source === 'drive') return !doc.hasDriveDoc;
    if (source === 'profile') return !doc.hasProfileDoc;
    return true;
  });

  const handleApply = () => {
    onApply({
      driveId: drive?.id,
      documents: documentStatus.map((d) => ({
        name: d.name,
        source: selectedSourceByDoc[d.name] || null
      })),
      agreedToTerms,
      selectedDocumentSources: selectedSourceByDoc
    });
  };

  // ✅ REMOVED: No longer need to navigate to Documents page
  // const handleUploadClick = () => {
  //   onClose();
  //   navigate('/student/documents');
  // };

  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="sm" 
      fullWidth
      fullScreen={fullScreen}
      disableEnforceFocus
      aria-labelledby="apply-dialog-title"
      aria-describedby="apply-dialog-description"
    >
      <DialogTitle id="apply-dialog-title">
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
            Apply to {drive?.company}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.4 }}>
            {roleLabel}
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        <Box sx={{ mb: 3 }}>
          {/* Education details removed from confirmation dialog — system uses profile data */}
          <Alert severity="info" sx={{ my: 2 }}>
            No mandatory documents were configured for this drive. You can proceed once terms are accepted.
          </Alert>
        </Box>

        <List dense>
          {documentStatus.map((doc, index) => {
            const source = selectedSourceByDoc[doc.name] || '';
            const currentDoc = source === 'drive' ? doc.driveDoc : source === 'profile' ? doc.profileDoc : null;
            const isVerified = currentDoc?.verificationStatus === 'Verified';

            return (
              <ListItem 
                key={`doc-status-${doc.name}`}
                sx={{ 
                  py: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
                secondaryAction={
                  <Stack direction="row" spacing={1} alignItems="center" useFlexGap flexWrap="wrap">
                    <Tooltip 
                      title={doc.hasProfileDoc ? 'Use reusable profile document' : 'No profile document found for this type'}
                      disableInteractive={!doc.hasProfileDoc}
                      slotProps={{
                        popper: {
                          modifiers: [
                            {
                              name: 'offset',
                              options: {
                                offset: [0, -8],
                              },
                            },
                          ],
                        },
                      }}
                    >
                      <span>
                        <Button
                          variant={source === 'profile' ? 'contained' : 'outlined'}
                          size="small"
                          onClick={() => setSelectedSourceByDoc((prev) => ({ ...prev, [doc.name]: 'profile' }))}
                          disabled={!doc.hasProfileDoc}
                          sx={{ textTransform: 'none' }}
                        >
                          Use Profile
                        </Button>
                      </span>
                    </Tooltip>

                    <input
                      ref={el => fileInputsRef.current[doc.name] = el}
                      type="file"
                      hidden
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                      onChange={(e) => handleFileSelect(doc.name, e)}
                    />
                    <Button
                      variant={source === 'drive' ? 'contained' : 'outlined'}
                      size="small"
                      startIcon={uploadingDocs[doc.name] ? <CircularProgress size={16} color="inherit" /> : <UploadIcon />}
                      onClick={() => {
                        setSelectedSourceByDoc((prev) => ({ ...prev, [doc.name]: 'drive' }));
                        fileInputsRef.current[doc.name]?.click();
                      }}
                      disabled={uploadingDocs[doc.name]}
                      sx={{ textTransform: 'none' }}
                    >
                      {uploadingDocs[doc.name] ? 'Uploading...' : doc.hasDriveDoc ? 'Replace Drive Doc' : 'Upload Drive Doc'}
                    </Button>

                    {source && currentDoc && (
                      <Chip
                        label={isVerified ? 'Verified' : 'Uploaded'}
                        color={isVerified ? 'success' : 'warning'}
                        size="small"
                      />
                    )}
                  </Stack>
                }
              >
                <ListItemIcon>
                  {source && currentDoc ? (
                    <CheckCircle color={isVerified ? 'success' : 'warning'} />
                  ) : (
                    <Warning color="error" />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={doc.name}
                  secondary={source && currentDoc
                    ? `${source === 'profile' ? 'Using profile document' : 'Using drive-specific document'}${isVerified ? ' (Verified)' : ' (Pending Verification)'}`
                    : 'Choose Profile or upload Drive-specific document'}
                  sx={{
                    '& .MuiListItemText-primary': {
                      fontWeight: 500,
                      color: 'text.primary'
                    },
                    '& .MuiListItemText-secondary': {
                      color: 'text.secondary',
                      fontSize: '0.875rem',
                      lineHeight: 1.4
                    }
                  }}
                />
              </ListItem>
            );
          })}
        </List>

        <Divider sx={{ my: 2 }} />

        <ListItem sx={{ px: 0, alignItems: 'flex-start' }}>
          <Checkbox
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(e.target.checked)}
            sx={{ mt: 0.5 }}
          />
          <ListItemText
            primary={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap' }}>
                <span>I agree to the </span>
                <Link
                  component="button"
                  variant="body2"
                  onClick={(e) => {
                    e.preventDefault();
                    setShowTermsModal(true);
                  }}
                  sx={{ textDecoration: 'underline' }}
                >
                  terms and conditions
                </Link>
              </Box>
            }
            secondary="I confirm that all information is correct."
            sx={{
              '& .MuiListItemText-primary': {
                lineHeight: 1.5,
                display: 'flex',
                alignItems: 'center'
              },
              '& .MuiListItemText-secondary': {
                mt: 0.5,
                lineHeight: 1.4
              }
            }}
          />
        </ListItem>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleApply}
          disabled={
            !agreedToTerms || 
            !allDocumentsReady ||
            isLoading
          }
        >
          {isLoading ? 'Submitting...' : 'Confirm Application'}
        </Button>
      </DialogActions>

      {/* Terms and Conditions Modal */}
      <Dialog
        open={showTermsModal}
        onClose={() => setShowTermsModal(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Terms and Conditions</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" paragraph>
            By applying to this placement drive, you agree to the following terms:
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText 
                primary="1. All provided information is accurate and truthful"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="2. Uploaded documents are authentic and belong to you"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="3. You meet all eligibility criteria for this drive"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="4. You will attend all scheduled rounds if shortlisted"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="5. You accept the company's hiring policies and procedures"
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="6. Violation of these terms may result in disqualification"
              />
            </ListItem>
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowTermsModal(false)}>Close</Button>
        </DialogActions>
      </Dialog>

    </Dialog>
  );
};

export default ApplyModal;
