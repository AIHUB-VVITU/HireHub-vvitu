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
  useTheme
} from '@mui/material';
import { CheckCircle, Warning } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { documentService } from '../../services/documentService';

const ApplyModal = ({ open, onClose, drive, onApply, isLoading }) => {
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

  const handleApply = () => {
    onApply({
      driveId: drive?.id,
      documents: documentStatus.filter(d => d.uploaded).map(d => d.name),
      agreedToTerms
    });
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

        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          Required Documents
        </Typography>

        {!allDocumentsUploaded && (
          <Alert severity="warning" sx={{ my: 2 }}>
            Some required documents are missing.
          </Alert>
        )}

        <List dense>
          {documentStatus.map((doc, index) => (
            <ListItem key={`doc-status-${doc.name}`}>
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

        <ListItem sx={{ px: 0 }}>
          <Checkbox
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(e.target.checked)}
          />
          <ListItemText
            primary="I agree to the terms and conditions"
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
          disabled={!agreedToTerms || !allDocumentsUploaded || isLoading}
        >
          {isLoading ? 'Submitting...' : 'Confirm Application'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ApplyModal;
