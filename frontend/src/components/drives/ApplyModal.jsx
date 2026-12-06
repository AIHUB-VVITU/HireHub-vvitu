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
  ListItemText,
  Checkbox,
  Alert,
  Divider,
  useMediaQuery,
  useTheme,
  Link,
  Paper,
  Chip,
  CircularProgress,
  Stack,
  Tooltip
} from '@mui/material';
import { CheckCircle, Warning, Upload as UploadIcon } from '@mui/icons-material';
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
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  useEffect(() => {
    const root = document.getElementById('root');
    if (open && root) {
      root.setAttribute('inert', '');
    } else if (root) {
      root.removeAttribute('inert');
    }
    return () => {
      if (root) root.removeAttribute('inert');
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      setAgreedToTerms(false);
      setSelectedSourceByDoc({});
      setUploadingDocs({});
    }
  }, [open]);

  const roleLabel = drive?.role || drive?.jobRole || 'Role Not Specified';
  const normalizedRequiredDocuments = normalizeList(drive?.requiredDocuments);

  const { data: profile } = useQuery({
    queryKey: ['student-profile-for-apply-modal'],
    queryFn: studentService.getProfile,
    enabled: open,
  });

  const { data: driveDocuments = [] } = useQuery({
    queryKey: ['driveDocuments', drive?.id],
    queryFn: () => (drive?.id ? documentService.getDocumentsForDrive(drive.id) : Promise.resolve([])),
    enabled: open && !!drive?.id
  });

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
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries(['driveDocuments', drive?.id]);
      queryClient.invalidateQueries(['documents']);
      setSelectedSourceByDoc((prev) => ({ ...prev, [variables.documentType]: 'drive' }));
      toast.success(`${variables.documentType} uploaded successfully`);
      setUploadingDocs((prev) => ({ ...prev, [variables.documentType]: false }));
    },
    onError: (error, variables) => {
      toast.error(`Failed to upload ${variables.documentType}`);
      setUploadingDocs((prev) => ({ ...prev, [variables.documentType]: false }));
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
        if (doc.hasDriveDoc) next[doc.name] = 'drive';
        else if (doc.hasProfileDoc) next[doc.name] = 'profile';
      });
      return next;
    });
  }, [open, JSON.stringify(documentStatus.map((d) => ({ n: d.name, d: d.hasDriveDoc, p: d.hasProfileDoc })))]);

  const handleFileSelect = async (documentType, event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingDocs((prev) => ({ ...prev, [documentType]: true }));
    uploadMutation.mutate({
      file,
      documentType,
      driveId: drive.id
    });
    // allow re-selecting the same file later
    event.target.value = '';
  };

  const requiresDocuments = documentStatus.length > 0;

  const allDocumentsReady = !requiresDocuments || documentStatus.every((doc) => {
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
      selectedDocumentSources: selectedSourceByDoc,
      profileSnapshot: profile || null
    });
  };

  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      fullScreen={fullScreen}
      disableEnforceFocus
      aria-labelledby="apply-dialog-title"
      aria-describedby="apply-dialog-description"
      PaperProps={{
        sx: {
          width: '100%',
          maxWidth: { xs: '100%', sm: 720 },
          m: { xs: 1, sm: 2 }
        }
      }}
    >
      <DialogTitle id="apply-dialog-title" sx={{ pb: 1 }}>
        <Typography variant="h6" component="div" sx={{ fontWeight: 700 }}>
          Apply to {drive?.company}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {roleLabel}
        </Typography>
      </DialogTitle>

      <DialogContent dividers id="apply-dialog-description" sx={{ px: { xs: 2, sm: 3 } }}>
        {!requiresDocuments ? (
          <Alert severity="info" sx={{ mb: 2 }}>
            No mandatory documents were configured for this drive. You can proceed once terms are accepted.
          </Alert>
        ) : missingDocuments.length > 0 ? (
          <Alert severity="warning" sx={{ mb: 2 }}>
            Attach the required documents below (use a profile document or upload a drive-specific file) before confirming.
          </Alert>
        ) : (
          <Alert severity="success" sx={{ mb: 2 }}>
            All required documents are ready. Accept terms to confirm your application.
          </Alert>
        )}

        {requiresDocuments && (
          <Stack spacing={1.5} sx={{ mb: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              Required Documents
            </Typography>

            {documentStatus.map((doc) => {
              const source = selectedSourceByDoc[doc.name] || '';
              const currentDoc = source === 'drive' ? doc.driveDoc : source === 'profile' ? doc.profileDoc : null;
              const isVerified = currentDoc?.verificationStatus === 'Verified';
              const isReady = Boolean(source && currentDoc);
              const statusLabel = !isReady
                ? 'Action needed'
                : isVerified
                  ? 'Verified'
                  : 'Uploaded';

              return (
                <Paper
                  key={`doc-status-${doc.name}`}
                  variant="outlined"
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    borderColor: isReady ? 'success.light' : 'divider',
                    bgcolor: (t) => (t.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(248,250,252,0.9)')
                  }}
                >
                  <Stack spacing={1.25}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: 1,
                        flexWrap: 'wrap'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, minWidth: 0, flex: '1 1 220px' }}>
                        {isReady ? (
                          <CheckCircle color={isVerified ? 'success' : 'warning'} sx={{ mt: 0.2 }} />
                        ) : (
                          <Warning color="error" sx={{ mt: 0.2 }} />
                        )}
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            {doc.name}
                          </Typography>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mt: 0.25, overflowWrap: 'anywhere', wordBreak: 'break-word' }}
                          >
                            {isReady
                              ? `${source === 'profile' ? 'Using profile document' : 'Using drive-specific document'}${isVerified ? ' (Verified)' : ' (Pending Verification)'}`
                              : 'Choose a profile document or upload a drive-specific file'}
                          </Typography>
                        </Box>
                      </Box>

                      <Chip
                        label={statusLabel}
                        color={isReady ? (isVerified ? 'success' : 'warning') : 'default'}
                        size="small"
                        sx={{ fontWeight: 700 }}
                      />
                    </Box>

                    <Stack
                      direction="row"
                      spacing={1}
                      useFlexGap
                      flexWrap="wrap"
                      sx={{ pl: { xs: 0, sm: 4 } }}
                    >
                      <Tooltip
                        title={doc.hasProfileDoc ? 'Use reusable profile document' : 'No profile document found for this type'}
                      >
                        <span>
                          <Button
                            variant={source === 'profile' ? 'contained' : 'outlined'}
                            size="small"
                            onClick={() => setSelectedSourceByDoc((prev) => ({ ...prev, [doc.name]: 'profile' }))}
                            disabled={!doc.hasProfileDoc}
                            sx={{ textTransform: 'none', whiteSpace: 'nowrap' }}
                          >
                            Use Profile
                          </Button>
                        </span>
                      </Tooltip>

                      <input
                        ref={(el) => { fileInputsRef.current[doc.name] = el; }}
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
                        sx={{ textTransform: 'none', whiteSpace: 'nowrap' }}
                      >
                        {uploadingDocs[doc.name]
                          ? 'Uploading...'
                          : doc.hasDriveDoc
                            ? 'Replace Drive Doc'
                            : 'Upload Drive Doc'}
                      </Button>
                    </Stack>
                  </Stack>
                </Paper>
              );
            })}
          </Stack>
        )}

        <Divider sx={{ my: 2 }} />

        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5 }}>
          <Checkbox
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(e.target.checked)}
            sx={{ mt: 0.25 }}
          />
          <Box sx={{ pt: 0.75 }}>
            <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
              I agree to the{' '}
              <Link
                component="button"
                type="button"
                variant="body2"
                onClick={(e) => {
                  e.preventDefault();
                  setShowTermsModal(true);
                }}
                sx={{ textDecoration: 'underline', verticalAlign: 'baseline' }}
              >
                terms and conditions
              </Link>
              .
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
              I confirm that all information is correct.
            </Typography>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, gap: 1, flexWrap: 'wrap' }}>
        <Button onClick={onClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleApply}
          disabled={!agreedToTerms || !allDocumentsReady || isLoading}
        >
          {isLoading ? 'Submitting...' : 'Confirm Application'}
        </Button>
      </DialogActions>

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
              <ListItemText primary="1. All provided information is accurate and truthful" />
            </ListItem>
            <ListItem>
              <ListItemText primary="2. Uploaded documents are authentic and belong to you" />
            </ListItem>
            <ListItem>
              <ListItemText primary="3. You meet all eligibility criteria for this drive" />
            </ListItem>
            <ListItem>
              <ListItemText primary="4. You will attend all scheduled rounds if shortlisted" />
            </ListItem>
            <ListItem>
              <ListItemText primary="5. You accept the company's hiring policies and procedures" />
            </ListItem>
            <ListItem>
              <ListItemText primary="6. Violation of these terms may result in disqualification" />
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
