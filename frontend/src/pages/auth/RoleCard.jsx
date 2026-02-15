import {
    Card,
    CardActionArea,
    Box,
    Typography,
    Chip,
    alpha,
} from '@mui/material';

const RoleCard = ({ role, isDark, onClick, compact = false }) => {
    const IconComponent = role.icon;

    return (
        <Card
            sx={{
                height: '100%',
                borderRadius: 3,
                border: '2px solid',
                borderColor: isDark
                    ? `${role.accent} 0.25)`
                    : role.solidColor,
                bgcolor: isDark
                    ? `${role.accent} 0.06)`
                    : alpha(role.solidColor, 0.04),
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: isDark
                        ? `0 12px 40px ${role.accent} 0.2)`
                        : `0 12px 40px ${role.accent} 0.15)`,
                },
            }}
        >
            <CardActionArea onClick={onClick} sx={{ p: compact ? 2.5 : 3.5, height: '100%' }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 1.5 }}>
                    {/* Icon circle */}
                    <Box
                        sx={{
                            width: compact ? 56 : 68,
                            height: compact ? 56 : 68,
                            borderRadius: '50%',
                            background: `linear-gradient(135deg, ${role.gradient[0]} 0%, ${role.gradient[1]} 100%)`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: `0 4px 20px ${role.accent} 0.3)`,
                            flexShrink: 0,
                        }}
                    >
                        <IconComponent sx={{ fontSize: compact ? 28 : 34, color: '#fff' }} />
                    </Box>

                    {/* Title */}
                    <Typography variant={compact ? 'subtitle1' : 'h6'} sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                        {role.label}
                    </Typography>

                    {/* Chip tag */}
                    <Chip
                        label={role.chip}
                        size="small"
                        sx={{
                            bgcolor: isDark
                                ? `${role.accent} 0.15)`
                                : alpha(role.solidColor, 0.12),
                            color: isDark
                                ? role.solidColor
                                : role.gradient[1],
                            fontWeight: 600,
                            fontSize: '0.7rem',
                        }}
                    />

                    {/* Description */}
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.5, fontSize: compact ? '0.8rem' : '0.85rem' }}>
                        {role.description}
                    </Typography>
                </Box>
            </CardActionArea>
        </Card>
    );
};

export default RoleCard;
