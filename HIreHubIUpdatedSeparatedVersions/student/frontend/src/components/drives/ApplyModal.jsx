import { useState } from 'react';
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
  Chip
} from '@mui/material';
import { CheckCircle, Warning, Upload as UploadIcon, OpenInNew, Description } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { documentService } from '../../services/documentService';
import { useNavigate } from 'react-router-dom';
import ResumeUploadDialog from '../applications/ResumeUploadDialog';
import toast from 'react-hot-toast';

const ApplyModal = ({ open, onClose, drive, onApply, isLoading }) => {
  const navigate = useNavigate();
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [resumeDialogOpen, setResumeDialogOpen] = useState(false);
  const [selectedResume, setSelectedResume] = useState(null);
  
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

  const { data: documents = [] } = useQuery({
    queryKey: ['myDocuments'],
    queryFn: documentService.getMyDocuments,
    enabled: open
  });

  const documentStatus = drive?.requiredDocuments?.map(requiredDoc => {
    const uploaded = documents.find(doc => {
      const docType = (doc.documentType || '').toLowerCase().trim();
      const reqDoc = requiredDoc.toLowerCase().trim();
      
      // Enhanced fuzzy matching
      // Check for exact match first
      if (docType === reqDoc) return true;
      
      // Check if either contains the other
      if (docType.includes(reqDoc) || reqDoc.includes(docType)) return true;
      
      // Special handling for Resume/CV
      if ((docType.includes('resume') || docType.includes('cv')) && 
          (reqDoc.includes('resume') || reqDoc.includes('cv'))) {
        return true;
      }
      
      // Special handling for marksheets
      if (docType.includes('marksheet') && reqDoc.includes('marksheet')) {
        if (docType.includes('10') && reqDoc.includes('10')) return true;
        if (docType.includes('12') && reqDoc.includes('12')) return true;
        if (docType.includes('graduation') && reqDoc.includes('graduation')) return true;
      }
      
      // Special handling for Aadhar/Aadhaar variations
      if ((docType.includes('aadhar') || docType.includes('aadhaar')) && 
          (reqDoc.includes('aadhar') || reqDoc.includes('aadhaar'))) {
        return true;
      }
      
      return false;
    });

    return {
      name: requiredDoc,
      uploaded: !!uploaded,
      verified: uploaded?.verificationStatus === 'Verified'
    };
  }) || [];

  const allDocumentsUploaded = documentStatus.every(doc => doc.uploaded);
  const missingDocuments = documentStatus.filter(doc => !doc.uploaded);

  // Check if resume is required
  const resumeRequired = drive?.requiredDocuments?.some(doc => 
    ['resume', 'cv'].some(type => doc.toLowerCase().includes(type))
  );

  // Find profile resume
  const profileResume = documents.find(doc => 
    ['resume', 'cv'].some(type => 
      (doc.documentType || '').toLowerCase().includes(type.toLowerCase())
    )
  );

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

  const handleUploadClick = () => {
    onClose();
    navigate('/student/documents');
  };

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
            {drive?.role}
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" color="text.secondary">
            Package
          </Typography>
          <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>
            ₹{drive?.ctc} LPA
          </Typography>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
          Required Documents
        </Typography>

        {!allDocumentsUploaded && (
          <Alert 
            severity="warning" 
            sx={{ my: 2 }}
            action={
              <Button 
                color="inherit" 
                size="small" 
                startIcon={<UploadIcon />}
                onClick={handleUploadClick}
              >
                Upload
              </Button>
            }
          >
            {missingDocuments.length} document{missingDocuments.length > 1 ? 's' : ''} missing. Upload them to apply.
          </Alert>
        )}

        <List dense>
          {documentStatus.map((doc, index) => (
            <ListItem 
              key={`doc-status-${doc.name}`}
              secondaryAction={
                !doc.uploaded && (
                  <IconButton 
                    edge="end" 
                    size="small"
                    onClick={handleUploadClick}
                    sx={{ 
                      bgcolor: 'primary.main', 
                      color: 'white',
                      '&:hover': { bgcolor: 'primary.dark' },
                      width: 32,
                      height: 32
                    }}
                  >
                    <UploadIcon sx={{ fontSize: 18 }} />
                  </IconButton>
                )
              }
            >
              <ListItemIcon>
                {doc.uploaded ? (
                  <CheckCircle color={doc.verified ? 'success' : 'warning'} />
                ) : (
                  <Warning color="error" />
                )}
              </ListItemIcon>
              <ListItemText
                primary={doc.name}
                secondary={
                  doc.uploaded
                    ? doc.verified
                      ? 'Uploaded and Verified'
                      : 'Uploaded (Pending Verification)'
                    : 'Not Uploaded'
                }
              />
            </ListItem>
          ))}
        </List>

        <Divider sx={{ my: 2 }} />

        {/* Resume Selection Section */}
        {resumeRequired && (
          <>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
              Resume Selection
            </Typography>
            
            {selectedResume ? (
              <Paper 
                variant="outlined" 
                sx={{ 
                  p: 2,
                  bgcolor: theme.palette.mode === 'dark' ? 'rgba(52, 211, 153, 0.08)' : 'rgba(76, 175, 80, 0.05)',
                  borderColor: 'success.main',
                  borderWidth: 2
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Description color="success" />
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {selectedResume.option === 'profile' ? 'Profile Resume' : 
                         selectedResume.option === 'drive-specific' ? 'Existing Drive Resume' : 
                         selectedResume.file?.name}
                      </Typography>
                      <Chip 
                        label={selectedResume.option === 'new' ? 'New Upload' : 'Existing'}
                        size="small"
                        color="success"
                        sx={{ mt: 0.5 }}
                      />
                    </Box>
                  </Box>
                  <Button 
                    size="small" 
                    onClick={() => setResumeDialogOpen(true)}
                    sx={{ textTransform: 'none' }}
                  >
                    Change
                  </Button>
                </Box>
              </Paper>
            ) : (
              <Alert 
                severity="warning" 
                sx={{ my: 2 }}
                action={
                  <Button 
                    color="inherit" 
                    size="small" 
                    startIcon={<Description />}
                    onClick={() => setResumeDialogOpen(true)}
                  >
                    Select
                  </Button>
                }
              >
                Please select a resume for this application
              </Alert>
            )}

            <Divider sx={{ my: 2 }} />
          </>
        )}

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
            !allDocumentsUploaded || 
            (resumeRequired && !selectedResume) ||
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
