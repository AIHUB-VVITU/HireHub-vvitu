import { useState, useRef } from 'react';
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
  Stack
} from '@mui/material';
import { CheckCircle, Warning, Upload as UploadIcon, OpenInNew, Description } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { documentService } from '../../services/documentService';
import { useNavigate } from 'react-router-dom';
import ResumeUploadDialog from '../applications/ResumeUploadDialog';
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
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileInputsRef = useRef({});
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [resumeDialogOpen, setResumeDialogOpen] = useState(false);
  const [selectedResume, setSelectedResume] = useState(null);
  const [uploadingDocs, setUploadingDocs] = useState({});
  const [hasAutoSelectedResume, setHasAutoSelectedResume] = useState(false); // Track uploading state per document
  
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

  const roleLabel = drive?.role || drive?.jobRole || 'Role Not Specified';
  const salaryLabel = drive?.salaryRange || (drive?.ctc ? `Rs.${drive.ctc} LPA` : 'Not specified');
  const normalizedLocations = normalizeList(drive?.location);
  const normalizedRequiredSkills = normalizeList(drive?.requiredSkills);
  const normalizedRequiredDocuments = normalizeList(drive?.requiredDocuments);
  const normalizedSelectionProcess = normalizeList(drive?.selectionProcess).map((step) =>
    step.replace(/^\d+\.\s*/, '').trim()
  );
  const descriptionLabel = drive?.description || drive?.jobDescription || 'No description provided.';

  // ✅ NEW: Query drive-specific documents instead of all documents
  const { data: documents = [], isLoading: documentsLoading } = useQuery({
    queryKey: ['driveDocuments', drive?.id],
    queryFn: () => drive?.id ? documentService.getDocumentsForDrive(drive.id) : Promise.resolve([]),
    enabled: open && !!drive?.id
  });

  // ✅ NEW: Mutation for uploading documents with driveId
  const uploadMutation = useMutation({
    mutationFn: ({ file, documentType, driveId }) => 
      documentService.uploadDocumentForDrive(file, documentType, driveId),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries(['driveDocuments', drive?.id]);
      toast.success(`${variables.documentType} uploaded successfully`);
      setUploadingDocs(prev => ({ ...prev, [variables.documentType]: false }));
    },
    onError: (error, variables) => {
      toast.error(`Failed to upload ${variables.documentType}`);
      setUploadingDocs(prev => ({ ...prev, [variables.documentType]: false }));
      console.error('Upload error:', error);
    }
  });

  // ✅ IMPROVED: Match documents by exact type for this drive
  const documentStatus = normalizedRequiredDocuments.map(requiredDoc => {
    const uploaded = documents.find(doc => {
      const docType = (doc.documentType || '').toLowerCase().trim();
      const reqDoc = requiredDoc.toLowerCase().trim();
      return docType === reqDoc || docType.includes(reqDoc) || reqDoc.includes(docType);
    });

    return {
      name: requiredDoc,
      uploaded: !!uploaded,
      verified: uploaded?.verificationStatus === 'Verified',
      document: uploaded
    };
  }) || [];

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

  // Check if resume is required
  const resumeRequired = normalizedRequiredDocuments.some(doc => 
    ['resume', 'cv'].some(type => doc.toLowerCase().includes(type))
  );

  // Calculate if all documents are ready (uploaded OR selected for resume)
  const allDocumentsReady = documentStatus.every(doc => {
    const isResume = ['resume', 'cv'].some(type => 
      doc.name.toLowerCase().includes(type.toLowerCase())
    );
    return isResume ? !!selectedResume : doc.uploaded;
  });

  const missingDocuments = documentStatus.filter(doc => {
    const isResume = ['resume', 'cv'].some(type => 
      doc.name.toLowerCase().includes(type.toLowerCase())
    );
    return isResume ? !selectedResume : !doc.uploaded;
  });

  // Find profile resume
  const profileResume = documents.find(doc => 
    ['resume', 'cv'].some(type => 
      (doc.documentType || '').toLowerCase().includes(type.toLowerCase())
    )
  );

  // Auto-select existing resume when modal opens (only once)
  useEffect(() => {
    if (open && !hasAutoSelectedResume && profileResume) {
      setSelectedResume({
        option: 'drive-specific',
        document: profileResume,
        driveId: drive?.id
      });
      setHasAutoSelectedResume(true);
    }
  }, [open, profileResume, drive?.id, hasAutoSelectedResume]);

  // Reset auto-selection flag when modal closes
  useEffect(() => {
    if (!open) {
      setHasAutoSelectedResume(false);
    }
  }, [open]);

  // Handle resume selection
  const handleResumeSubmit = (resumeData) => {
    setSelectedResume(resumeData);
    setResumeDialogOpen(false);
    toast.success('Resume selected successfully');
  };

  const handleApply = () => {
    // Validate resume selection if required
    if (resumeRequired && !selectedResume) {
      toast.error('Please select a resume to continue');
      setResumeDialogOpen(true);
      return;
    }

    onApply({
      driveId: drive?.id,
      documents: documentStatus.filter(d => d.uploaded).map(d => d.name),
      agreedToTerms,
      resume: selectedResume // Include resume data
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
        <Box>
          <Typography variant="h6" component="div">Apply to {drive?.company}</Typography>
          <Typography variant="body2" color="text.secondary">
            {roleLabel}
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
            Drive Summary
          </Typography>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Stack spacing={1.5}>
              <Box>
                <Typography variant="caption" color="text.secondary">Role</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{roleLabel}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Salary</Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>{salaryLabel}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Locations</Typography>
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 0.5 }}>
                  {normalizedLocations.length > 0 ? normalizedLocations.map((loc) => (
                    <Chip key={loc} label={loc} size="small" variant="outlined" />
                  )) : <Typography variant="body2">Not specified</Typography>}
                </Stack>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Required Skills</Typography>
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 0.5 }}>
                  {normalizedRequiredSkills.length > 0 ? normalizedRequiredSkills.map((skill) => (
                    <Chip key={skill} label={skill} size="small" color="info" variant="outlined" />
                  )) : <Typography variant="body2">Not specified</Typography>}
                </Stack>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Selection Process</Typography>
                <List dense sx={{ py: 0 }}>
                  {normalizedSelectionProcess.length > 0 ? normalizedSelectionProcess.map((step, index) => (
                    <ListItem key={`${step}-${index}`} sx={{ px: 0, py: 0.25 }}>
                      <ListItemIcon sx={{ minWidth: 28 }}>
                        <Chip label={index + 1} size="small" color="primary" />
                      </ListItemIcon>
                      <ListItemText primary={step} />
                    </ListItem>
                  )) : (
                    <ListItem sx={{ px: 0, py: 0.25 }}>
                      <ListItemText primary="Selection process not specified" />
                    </ListItem>
                  )}
                </List>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Job Description</Typography>
                <Typography variant="body2" sx={{ mt: 0.5 }}>
                  {descriptionLabel.length > 240 ? `${descriptionLabel.slice(0, 240)}...` : descriptionLabel}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
          Required Documents
        </Typography>

        {!allDocumentsReady && (
          <Alert severity="warning" sx={{ my: 2 }}>
            {missingDocuments.length} document{missingDocuments.length > 1 ? 's' : ''} missing. {resumeRequired ? 'Upload or select' : 'Upload'} them below to apply.
          </Alert>
        )}

        {normalizedRequiredDocuments.length === 0 && (
          <Alert severity="info" sx={{ my: 2 }}>
            No mandatory documents were configured for this drive. You can proceed once terms are accepted.
          </Alert>
        )}

        <List dense>
          {documentStatus.map((doc, index) => {
            // Check if this is a Resume document
            const isResume = ['resume', 'cv'].some(type => 
              doc.name.toLowerCase().includes(type.toLowerCase())
            );

            return (
              <ListItem 
                key={`doc-status-${doc.name}`}
                sx={{ py: 1.5 }}
                secondaryAction={
                  isResume ? (
                    // Resume: Show Select button instead of Upload
                    selectedResume ? (
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Chip 
                          label="Selected" 
                          color="success"
                          size="small"
                        />
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => setResumeDialogOpen(true)}
                          sx={{ textTransform: 'none' }}
                        >
                          Change
                        </Button>
                      </Stack>
                    ) : (
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<Description />}
                        onClick={() => setResumeDialogOpen(true)}
                        sx={{ textTransform: 'none' }}
                      >
                        Select
                      </Button>
                    )
                  ) : (
                    // Other documents: Show Upload button
                    !doc.uploaded ? (
                      <>
                        <input
                          ref={el => fileInputsRef.current[doc.name] = el}
                          type="file"
                          hidden
                          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                          onChange={(e) => handleFileSelect(doc.name, e)}
                        />
                        <Button
                          variant="contained"
                          size="small"
                          startIcon={uploadingDocs[doc.name] ? <CircularProgress size={16} color="inherit" /> : <UploadIcon />}
                          onClick={() => fileInputsRef.current[doc.name]?.click()}
                          disabled={uploadingDocs[doc.name]}
                          sx={{ textTransform: 'none' }}
                        >
                          {uploadingDocs[doc.name] ? 'Uploading...' : 'Upload'}
                        </Button>
                      </>
                    ) : (
                      <Chip 
                        label={doc.verified ? 'Verified' : 'Uploaded'} 
                        color={doc.verified ? 'success' : 'warning'}
                        size="small"
                      />
                    )
                  )
                }
              >
                <ListItemIcon>
                  {isResume ? (
                    selectedResume ? (
                      <CheckCircle color="success" />
                    ) : (
                      <Warning color="error" />
                    )
                  ) : (
                    doc.uploaded ? (
                      <CheckCircle color={doc.verified ? 'success' : 'warning'} />
                    ) : (
                      <Warning color="error" />
                    )
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={doc.name}
                  secondary={
                    isResume ? (
                      selectedResume ? (
                        selectedResume.option === 'profile' ? 'Profile Resume Selected' : 
                        selectedResume.option === 'drive-specific' ? 'Existing Resume Selected' : 
                        `Selected: ${selectedResume.file?.name || 'Resume'}`
                      ) : (
                        'Not Uploaded - Click Select button'
                      )
                    ) : (
                      doc.uploaded
                        ? doc.verified
                          ? 'Uploaded and Verified'
                          : 'Uploaded (Pending Verification)'
                        : 'Not Uploaded - Click Upload button'
                    )
                  }
                />
              </ListItem>
            );
          })}
        </List>

        <Divider sx={{ my: 2 }} />

        <ListItem sx={{ px: 0 }}>
          <Checkbox
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(e.target.checked)}
          />
          <ListItemText
            primary={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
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

      {/* Resume Upload Dialog */}
      <ResumeUploadDialog
        open={resumeDialogOpen}
        onClose={() => setResumeDialogOpen(false)}
        onSubmit={handleResumeSubmit}
        drive={drive}
        isLoading={false}
        allowUpdate={true}
      />
    </Dialog>
  );
};

export default ApplyModal;
