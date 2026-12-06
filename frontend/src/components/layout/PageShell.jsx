import { Box } from '@mui/material';
import { pageShellSx } from '../../theme/designSystem';

/**
 * Shared authenticated page column.
 * Hero + body must both be direct children (or nested without a second maxWidth)
 * so left/right edges stay locked across zoom and viewport sizes.
 */
export default function PageShell({ children, sx, ...rest }) {
  return (
    <Box sx={{ ...pageShellSx, ...sx }} {...rest}>
      {children}
    </Box>
  );
}
