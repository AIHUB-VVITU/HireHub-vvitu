import { useState } from 'react';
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
 */
const ExternalConfirmModal = ({
  open,
  onClose,
  drive,
  requiresProof = false,
  onConfirm,
  isSubmitting = false,
}) => {
  const [refId, setRefId] = useState('');
  const [proofNote, setProofNote] = useState('');

  const company = drive?.company || 'Company';
  const role = drive?.role || drive?.jobRole || 'Role';

  const submit = (choice) => {
    onConfirm?.({
      choice,
      applicationRefId: refId.trim() || undefined,
      proofNote: proofNote.trim() || undefined,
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
            Opening the company website only means you started. Confirm here after you
            finish the company application. This is not a duplicate form.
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
          <TextField
            label={requiresProof ? 'Application Ref ID *' : 'Application Ref ID (optional)'}
            value={refId}
            onChange={(e) => setRefId(e.target.value)}
            fullWidth
            size="small"
            helperText="If the company portal showed a reference / application ID"
          />
          <TextField
            label="Note (optional)"
            value={proofNote}
            onChange={(e) => setProofNote(e.target.value)}
            fullWidth
            size="small"
            multiline
            minRows={2}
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
          onClick={() => {
            if (requiresProof && !refId.trim()) return;
            submit('applied');
          }}
          disabled={isSubmitting || (requiresProof && !refId.trim())}
          variant="contained"
        >
          Yes, I applied
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ExternalConfirmModal;
