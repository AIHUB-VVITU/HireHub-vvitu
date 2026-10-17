import { useMemo, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  TextField,
  Stack,
  Alert,
  Box,
} from '@mui/material';

/**
 * Post-redirect confirmation for external company applications.
 * Link click alone must never equal "Applied".
 * Preferred proof: screenshot/image from the company confirmation email.
 */
const ExternalConfirmModal = ({
  open,
  onClose,
  drive,
  requiresProof = false,
  onConfirm,
  isSubmitting = false,
}) => {
  const [proofNote, setProofNote] = useState('');
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState('');
  const [proofError, setProofError] = useState('');

  const company = drive?.company || 'Company';
  const role = drive?.role || drive?.jobRole || 'Role';

  const hasProofImage = Boolean(proofPreview);

  const appliedDisabled = useMemo(() => {
    if (isSubmitting) return true;
    if (requiresProof && !hasProofImage) return true;
    return false;
  }, [hasProofImage, isSubmitting, requiresProof]);

  const readFileAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read image'));
      reader.readAsDataURL(file);
    });

  const handleProofChange = async (event) => {
    const file = event.target.files?.[0];
    setProofError('');
    setProofFile(null);
    setProofPreview('');
    if (!file) return;

    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) {
      setProofError('Please upload a JPG, PNG, WEBP, or GIF image from your email confirmation.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setProofError('Image must be under 4 MB.');
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setProofFile(file);
      setProofPreview(dataUrl);
    } catch (err) {
      setProofError(err.message || 'Could not read that image.');
    }
  };

  const submit = (choice) => {
    onConfirm?.({
      choice,
      proofNote: proofNote.trim() || undefined,
      proofImage: choice === 'applied' ? proofPreview || undefined : undefined,
      proofFileName: choice === 'applied' ? proofFile?.name || undefined : undefined,
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>
        Confirm external application
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 0.5 }}>
          <Typography variant="body1" sx={{ fontWeight: 600 }}>
            {company} — {role}
          </Typography>
          <Alert severity="info" sx={{ fontSize: '0.85rem' }}>
            Opening the company website only means you started. After you finish on the company
            site, confirm here and upload the confirmation screenshot from your email if you have it.
          </Alert>
          {(drive?.externalInstructions || '').trim() ? (
            <Box
              sx={{
                p: 1.5,
                borderRadius: 1,
                bgcolor: 'action.hover',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                Company instructions
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: 'pre-wrap' }}>
                {drive.externalInstructions}
              </Typography>
            </Box>
          ) : null}
          <Typography variant="body2">
            Did you complete the application on the company website?
          </Typography>

          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.75 }}>
              {requiresProof ? 'Email confirmation screenshot *' : 'Email confirmation screenshot (recommended)'}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
              Upload the image/screenshot from the confirmation email the company sent you (not an application ID).
            </Typography>
            <Button variant="outlined" component="label" size="small" sx={{ textTransform: 'none' }}>
              {proofFile ? 'Change image' : 'Upload proof image'}
              <input hidden accept="image/png,image/jpeg,image/webp,image/gif" type="file" onChange={handleProofChange} />
            </Button>
            {proofError ? (
              <Typography variant="caption" color="error" sx={{ display: 'block', mt: 0.75 }}>
                {proofError}
              </Typography>
            ) : null}
            {proofPreview ? (
              <Box
                component="img"
                src={proofPreview}
                alt="Proof preview"
                sx={{
                  mt: 1.25,
                  width: '100%',
                  maxHeight: 220,
                  objectFit: 'contain',
                  borderRadius: 1,
                  border: '1px solid',
                  borderColor: 'divider',
                  bgcolor: 'background.default',
                }}
              />
            ) : null}
          </Box>

          <TextField
            label="Note (optional)"
            value={proofNote}
            onChange={(e) => setProofNote(e.target.value)}
            fullWidth
            size="small"
            multiline
            minRows={2}
            helperText="Optional note for CDS (e.g. applied via career portal on company site)"
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, flexWrap: 'wrap', gap: 1 }}>
        <Button onClick={() => submit('wont_apply')} disabled={isSubmitting} color="inherit">
          I won&apos;t apply
        </Button>
        <Button onClick={() => submit('not_yet')} disabled={isSubmitting} variant="outlined">
          Not yet
        </Button>
        <Button
          onClick={() => submit('applied')}
          disabled={appliedDisabled}
          variant="contained"
        >
          Yes, I applied
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ExternalConfirmModal;
