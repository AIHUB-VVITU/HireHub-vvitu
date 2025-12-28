import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  Button,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Divider,
  TextField,
  InputAdornment,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Stack,
  Alert,
  IconButton,
  Collapse,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  Phone,
  Email,
  Schedule,
  Person,
  Business,
  ContactSupport,
  TrendingUp,
  Search,
  WhatsApp,
  HelpOutline,
  ExpandMore,
  Close,
  ViewModule,
  ViewList,
  TableRows
} from '@mui/icons-material';
import { supportService } from '../services/supportService';
import { Loading } from '../components/common/Loading';

const SupportDirectory = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIssue, setSelectedIssue] = useState('all');
  const [showHierarchy, setShowHierarchy] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // grid, list, table

  const { data: contacts = [], isLoading: contactsLoading } = useQuery({
    queryKey: ['supportContacts'],
    queryFn: supportService.getContacts
  });

  const { data: hierarchy, isLoading: hierarchyLoading } = useQuery({
    queryKey: ['placementHierarchy'],
    queryFn: supportService.getHierarchy
  });

  if (contactsLoading || hierarchyLoading) return <Loading />;

  // Issue-based quick filters with contact mapping
  const issueFilters = [
    { label: 'All', value: 'all', icon: '📋', roles: [] },
    { label: 'Drive Registration', value: 'drive', icon: '📝', roles: ['Placement Coordinator'] },
    { label: 'Eligibility Issues', value: 'eligibility', icon: '✅', roles: ['Training & Placement Officer', 'HOD'] },
    { label: 'Document Help', value: 'documents', icon: '📄', roles: ['Placement Coordinator'] },
    { label: 'Interview Prep', value: 'interview', icon: '💼', roles: ['Student Coordinator'] },
    { label: 'Technical Issues', value: 'technical', icon: '💻', roles: ['Student Coordinator'] },
    { label: 'General Query', value: 'general', icon: '❓', roles: ['Student Coordinator', 'Placement Coordinator'] }
  ];

  // FAQs
  const faqs = [
    {
      question: "Who do I contact for eligibility and backlog issues?",
      answer: "Contact the Training & Placement Officer (TPO) or your Department HOD for eligibility criteria and backlog-related queries."
    },
    {
      question: "How do I register for a placement drive?",
      answer: "Contact the Placement Coordinator. They manage drive scheduling and student registrations."
    },
    {
      question: "I need help with resume preparation. Who can help?",
      answer: "Student Coordinators provide peer guidance for resumes, interview prep, and general doubts."
    },
    {
      question: "What's the escalation path if my issue isn't resolved?",
      answer: "Follow this path: Student Coordinator → Placement Coordinator → HOD → TPO"
    },
    {
      question: "Can I get interview experiences from previous students?",
      answer: "Yes! Contact Student Coordinators who manage experience sharing and resource distribution."
    }
  ];

  const getRoleColor = (role) => {
    if (role.includes('Officer')) return 'error';
    if (role.includes('Coordinator')) return 'primary';
    if (role.includes('HOD')) return 'warning';
    return 'info';
  };

  const getRoleIcon = (role) => {
    if (role.includes('Officer')) return '👔';
    if (role.includes('Coordinator') && !role.includes('Student')) return '📋';
    if (role.includes('HOD')) return '🎓';
    if (role.includes('Student')) return '👤';
    return '👤';
  };

  // Filter contacts based on search and issue type
  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = searchQuery === '' || 
      contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.responsibilities.some(r => r.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesIssue = selectedIssue === 'all' || 
      issueFilters.find(f => f.value === selectedIssue)?.roles.some(role => 
        contact.role.includes(role)
      );

    return matchesSearch && matchesIssue;
  });

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          💬 Need Help?
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Find the right person to help with your placement queries
        </Typography>
      </Box>

      {/* Quick Help Alert */}
      <Alert severity="info" sx={{ mb: 3 }}>
        <Typography variant="body2">
          <strong>Quick Tip:</strong> Not sure who to contact? Use the filters below or check the FAQs!
        </Typography>
      </Alert>

      {/* FAQ Section */}
      <Paper sx={{ p: 3, mb: 4, bgcolor: 'primary.lighter' }}>
        <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <HelpOutline />
          Frequently Asked Questions
        </Typography>
        {faqs.map((faq, idx) => (
          <Accordion key={idx} sx={{ mb: 1, '&:before': { display: 'none' } }}>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {faq.question}
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="text.secondary">
                {faq.answer}
              </Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </Paper>

      {/* Search & Issue Filters */}
      <Box sx={{ mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Search by name, role, or issue..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
            endAdornment: searchQuery && (
              <InputAdornment position="end">
                <IconButton size="small" onClick={() => setSearchQuery('')}>
                  <Close fontSize="small" />
                </IconButton>
              </InputAdornment>
            )
          }}
          sx={{ mb: 2 }}
        />

        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, alignSelf: 'center', mr: 1 }}>
            I need help with:
          </Typography>
          {issueFilters.map((filter) => (
            <Chip
              key={filter.value}
              label={`${filter.icon} ${filter.label}`}
              onClick={() => setSelectedIssue(filter.value)}
              color={selectedIssue === filter.value ? 'primary' : 'default'}
              variant={selectedIssue === filter.value ? 'filled' : 'outlined'}
            />
          ))}
        </Box>
      </Box>

      {/* Contact Cards */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 600, display: 'inline' }}>
            {selectedIssue === 'all' ? 'All Contacts' : `Contacts for ${issueFilters.find(f => f.value === selectedIssue)?.label}`}
          </Typography>
          <Chip label={filteredContacts.length} size="small" sx={{ ml: 1 }} />
        </Box>
        <Stack direction="row" spacing={0.5}>
          <IconButton 
            onClick={() => setViewMode('grid')} 
            color={viewMode === 'grid' ? 'primary' : 'default'}
            size="small"
          >
            <ViewModule />
          </IconButton>
          <IconButton 
            onClick={() => setViewMode('list')} 
            color={viewMode === 'list' ? 'primary' : 'default'}
            size="small"
          >
            <ViewList />
          </IconButton>
          <IconButton 
            onClick={() => setViewMode('table')} 
            color={viewMode === 'table' ? 'primary' : 'default'}
            size="small"
          >
            <TableRows />
          </IconButton>
        </Stack>
      </Box>

      {filteredContacts.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            No contacts found. Try adjusting your filters or search query.
          </Typography>
        </Paper>
      ) : (
        <Box>
          {/* Grid View */}
          {viewMode === 'grid' && (
            <Grid container spacing={3}>
              {filteredContacts.map((contact) => (
                <Grid size={{ xs: 12, md: 6 }} key={contact.id}>
                  <Card sx={{ height: '100%', '&:hover': { boxShadow: 4 } }}>
                    <CardContent>
                      {/* Header with Avatar */}
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
                        <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56, fontSize: '1.5rem' }}>
                          {getRoleIcon(contact.role)}
                        </Avatar>
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            {contact.name}
                          </Typography>
                          <Chip
                            label={contact.role}
                            size="small"
                            color={getRoleColor(contact.role)}
                            sx={{ mt: 0.5 }}
                          />
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                            {contact.department}
                          </Typography>
                        </Box>
                      </Box>

                      <Divider sx={{ my: 2 }} />

                      {/* Contact Information */}
                      <List dense>
                        <ListItem>
                          <ListItemIcon sx={{ minWidth: 40 }}>
                            <Email color="action" />
                          </ListItemIcon>
                          <ListItemText
                            primary={
                              <a href={`mailto:${contact.email}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                {contact.email}
                              </a>
                            }
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemIcon sx={{ minWidth: 40 }}>
                            <Phone color="action" />
                          </ListItemIcon>
                          <ListItemText
                            primary={
                              <a href={`tel:${contact.phone}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                {contact.phone}
                              </a>
                            }
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemIcon sx={{ minWidth: 40 }}>
                            <Schedule color="action" />
                          </ListItemIcon>
                          <ListItemText primary={contact.officeHours} />
                        </ListItem>
                      </List>

                      {/* Responsibilities */}
                      {contact.responsibilities && contact.responsibilities.length > 0 && (
                        <Box sx={{ mt: 2, p: 1.5, bgcolor: 'action.selected', borderRadius: 1 }}>
                          <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 1 }}>
                            Can help with:
                          </Typography>
                          <Stack spacing={0.5}>
                            {contact.responsibilities.map((resp, idx) => (
                              <Typography key={idx} variant="caption" color="text.secondary">
                                • {resp}
                              </Typography>
                            ))}
                          </Stack>
                        </Box>
                      )}

                      {/* Action Buttons */}
                      <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                        <Button
                          variant="contained"
                          size="small"
                          startIcon={<WhatsApp />}
                          href={`https://wa.me/${contact.phone.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          sx={{ 
                            flex: 1,
                            bgcolor: '#25D366',
                            '&:hover': { bgcolor: '#128C7E' }
                          }}
                        >
                          WhatsApp
                        </Button>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<Email />}
                          href={`mailto:${contact.email}`}
                          sx={{ flex: 1 }}
                        >
                          Email
                        </Button>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<Phone />}
                          href={`tel:${contact.phone}`}
                          sx={{ flex: 1 }}
                        >
                          Call
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}

          {/* List View */}
          {viewMode === 'list' && (
            <Stack spacing={2}>
              {filteredContacts.map((contact) => (
                <Card key={contact.id} sx={{ '&:hover': { boxShadow: 4 } }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                      {/* Left - Avatar & Basic Info */}
                      <Box sx={{ display: 'flex', gap: 2, flex: '0 0 auto' }}>
                        <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56, fontSize: '1.5rem' }}>
                          {getRoleIcon(contact.role)}
                        </Avatar>
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            {contact.name}
                          </Typography>
                          <Chip
                            label={contact.role}
                            size="small"
                            color={getRoleColor(contact.role)}
                            sx={{ mt: 0.5 }}
                          />
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                            {contact.department}
                          </Typography>
                        </Box>
                      </Box>

                      {/* Middle - Contact Info */}
                      <Box sx={{ flex: '1 1 300px' }}>
                        <Stack spacing={1}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Email fontSize="small" color="action" />
                            <Typography variant="body2">
                              <a href={`mailto:${contact.email}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                {contact.email}
                              </a>
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Phone fontSize="small" color="action" />
                            <Typography variant="body2">
                              <a href={`tel:${contact.phone}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                                {contact.phone}
                              </a>
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Schedule fontSize="small" color="action" />
                            <Typography variant="body2">{contact.officeHours}</Typography>
                          </Box>
                        </Stack>
                      </Box>

                      {/* Right - Actions */}
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, flex: '0 0 auto' }}>
                        <Button
                          variant="contained"
                          size="small"
                          startIcon={<WhatsApp />}
                          href={`https://wa.me/${contact.phone.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          sx={{ 
                            bgcolor: '#25D366',
                            '&:hover': { bgcolor: '#128C7E' }
                          }}
                        >
                          WhatsApp
                        </Button>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<Email />}
                          href={`mailto:${contact.email}`}
                        >
                          Email
                        </Button>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<Phone />}
                          href={`tel:${contact.phone}`}
                        >
                          Call
                        </Button>
                      </Box>
                    </Box>

                    {/* Responsibilities below */}
                    {contact.responsibilities && contact.responsibilities.length > 0 && (
                      <Box sx={{ mt: 2, p: 1.5, bgcolor: 'action.selected', borderRadius: 1 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 1 }}>
                          Can help with:
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                          {contact.responsibilities.map((resp, idx) => (
                            <Chip key={idx} label={resp} size="small" variant="outlined" />
                          ))}
                        </Box>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}

          {/* Table View */}
          {viewMode === 'table' && (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Contact</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Phone</TableCell>
                    <TableCell>Office Hours</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredContacts.map((contact) => (
                    <TableRow key={contact.id} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar sx={{ bgcolor: 'primary.main', width: 40, height: 40 }}>
                            {getRoleIcon(contact.role)}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {contact.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {contact.department}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={contact.role}
                          size="small"
                          color={getRoleColor(contact.role)}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          <a href={`mailto:${contact.email}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                            {contact.email}
                          </a>
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          <a href={`tel:${contact.phone}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                            {contact.phone}
                          </a>
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption">{contact.officeHours}</Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
                          <IconButton
                            size="small"
                            href={`https://wa.me/${contact.phone.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            sx={{ color: '#25D366' }}
                          >
                            <WhatsApp fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            href={`mailto:${contact.email}`}
                          >
                            <Email fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            href={`tel:${contact.phone}`}
                          >
                            <Phone fontSize="small" />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      )}

      {/* Hierarchy Section - Collapsible */}
      <Box sx={{ mt: 4 }}>
        <Button
          onClick={() => setShowHierarchy(!showHierarchy)}
          endIcon={<ExpandMore sx={{ transform: showHierarchy ? 'rotate(180deg)' : 'none', transition: '0.3s' }} />}
          sx={{ mb: 2 }}
        >
          {showHierarchy ? 'Hide' : 'Show'} Organizational Chart
        </Button>
        
        <Collapse in={showHierarchy}>
          {hierarchy && (
            <Paper sx={{ p: 4, bgcolor: 'action.selected', overflow: 'auto' }}>
              <Typography variant="h6" sx={{ mb: 3, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                <TrendingUp />
                Placement Team Organizational Chart
              </Typography>

              {/* Visual Hierarchy Tree */}
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                {/* Level 1 - Dean */}
                <Box sx={{ textAlign: 'center' }}>
                  <Paper sx={{ 
                    p: 2, 
                    bgcolor: 'primary.main', 
                    color: 'primary.contrastText',
                    minWidth: 280,
                    boxShadow: 3,
                    borderRadius: 2
                  }}>
                    <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5, color: 'inherit' }}>
                      🎓 Dean
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.9, color: 'inherit' }}>
                      Level 1 - Highest Authority
                    </Typography>
                  </Paper>
                  {/* Connector Line Down */}
                  <Box sx={{ width: 3, height: 30, bgcolor: 'text.secondary', mx: 'auto', opacity: 0.5 }} />
                </Box>

                {/* Level 2 - Head of Placements */}
                <Box sx={{ textAlign: 'center' }}>
                  <Paper sx={{ 
                    p: 2, 
                    bgcolor: 'info.main', 
                    color: 'info.contrastText',
                    minWidth: 280,
                    boxShadow: 3,
                    borderRadius: 2
                  }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5, color: 'inherit' }}>
                      👔 Head of Placements
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.9, color: 'inherit' }}>
                      Level 2 - Leadership
                    </Typography>
                  </Paper>
                  {/* Connector Line Down */}
                  <Box sx={{ width: 3, height: 30, bgcolor: 'text.secondary', mx: 'auto', opacity: 0.5 }} />
                </Box>

                {/* Level 3 - Central Incharge & Trainer */}
                <Box sx={{ textAlign: 'center' }}>
                  <Box sx={{ display: 'flex', gap: 3, justifyContent: 'center', position: 'relative' }}>
                    {/* Horizontal connector line */}
                    <Box sx={{ 
                      position: 'absolute', 
                      top: -15, 
                      left: '20%', 
                      right: '20%', 
                      height: 3, 
                      bgcolor: 'text.secondary',
                      opacity: 0.5
                    }} />
                    {/* Vertical connectors */}
                    <Box sx={{ position: 'absolute', top: -15, left: '30%', width: 3, height: 15, bgcolor: 'text.secondary', opacity: 0.5 }} />
                    <Box sx={{ position: 'absolute', top: -15, right: '30%', width: 3, height: 15, bgcolor: 'text.secondary', opacity: 0.5 }} />
                    
                    <Paper sx={{ 
                      p: 2, 
                      bgcolor: 'success.main', 
                      color: 'success.contrastText',
                      minWidth: 220,
                      boxShadow: 3,
                      borderRadius: 2
                    }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5, color: 'inherit' }}>
                        📋 Central Incharge
                      </Typography>
                      <Typography variant="caption" sx={{ opacity: 0.9, color: 'inherit' }}>
                        Level 3 - Internship
                      </Typography>
                    </Paper>

                    <Paper sx={{ 
                      p: 2, 
                      bgcolor: 'success.main', 
                      color: 'success.contrastText',
                      minWidth: 220,
                      boxShadow: 3,
                      borderRadius: 2
                    }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5, color: 'inherit' }}>
                        🎯 Trainer
                      </Typography>
                      <Typography variant="caption" sx={{ opacity: 0.9, color: 'inherit' }}>
                        Level 3 - Training
                      </Typography>
                    </Paper>
                  </Box>
                  {/* Connector Lines Down */}
                  <Box sx={{ display: 'flex', gap: 3, justifyContent: 'center', mt: 0 }}>
                    <Box sx={{ width: 3, height: 30, bgcolor: 'text.secondary', opacity: 0.5 }} />
                    <Box sx={{ width: 3, height: 30, bgcolor: 'text.secondary', opacity: 0.5 }} />
                  </Box>
                </Box>

                {/* Level 4 - Incharge & Operations Coordinator */}
                <Box sx={{ textAlign: 'center' }}>
                  <Box sx={{ display: 'flex', gap: 3, justifyContent: 'center', position: 'relative' }}>
                    {/* Horizontal connector line */}
                    <Box sx={{ 
                      position: 'absolute', 
                      top: -15, 
                      left: '20%', 
                      right: '20%', 
                      height: 3, 
                      bgcolor: 'text.secondary',
                      opacity: 0.5
                    }} />
                    {/* Vertical connectors */}
                    <Box sx={{ position: 'absolute', top: -15, left: '30%', width: 3, height: 15, bgcolor: 'text.secondary', opacity: 0.5 }} />
                    <Box sx={{ position: 'absolute', top: -15, right: '30%', width: 3, height: 15, bgcolor: 'text.secondary', opacity: 0.5 }} />
                    
                    <Paper sx={{ 
                      p: 2, 
                      bgcolor: 'warning.main', 
                      color: 'warning.contrastText',
                      minWidth: 220,
                      boxShadow: 2,
                      borderRadius: 2
                    }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5, color: 'inherit' }}>
                        🔧 Incharge
                      </Typography>
                      <Typography variant="caption" sx={{ opacity: 0.85, fontSize: '0.65rem', color: 'inherit' }}>
                        Level 4 - Management
                      </Typography>
                    </Paper>

                    <Paper sx={{ 
                      p: 2, 
                      bgcolor: 'warning.main', 
                      color: 'warning.contrastText',
                      minWidth: 220,
                      boxShadow: 2,
                      borderRadius: 2
                    }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5, color: 'inherit' }}>
                        ⚙️ Operations Coordinator
                      </Typography>
                      <Typography variant="caption" sx={{ opacity: 0.85, fontSize: '0.65rem', color: 'inherit' }}>
                        Level 4 - Operations
                      </Typography>
                    </Paper>
                  </Box>
                  {/* Connector Lines Down */}
                  <Box sx={{ display: 'flex', gap: 3, justifyContent: 'center', mt: 0 }}>
                    <Box sx={{ width: 3, height: 30, bgcolor: 'text.secondary', opacity: 0.5 }} />
                    <Box sx={{ width: 3, height: 30, bgcolor: 'text.secondary', opacity: 0.5 }} />
                  </Box>
                </Box>

                {/* Level 5 - Department Placement Coordinators */}
                <Box sx={{ textAlign: 'center' }}>
                  <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', position: 'relative' }}>
                    {/* Horizontal connector line */}
                    <Box sx={{ 
                      position: 'absolute', 
                      top: -15, 
                      left: '10%', 
                      right: '10%', 
                      height: 3, 
                      bgcolor: 'text.secondary',
                      opacity: 0.5
                    }} />
                    {/* Vertical connectors */}
                    {[15, 35, 50, 65, 85].map((pos, idx) => (
                      <Box key={idx} sx={{ position: 'absolute', top: -15, left: `${pos}%`, width: 3, height: 15, bgcolor: 'text.secondary', opacity: 0.5 }} />
                    ))}
                    
                    {['CSE', 'ECE', 'Mech', 'Civil', 'EEE'].map((dept, idx) => (
                      <Paper key={idx} sx={{ 
                        p: 1.5, 
                        bgcolor: 'secondary.main', 
                        color: 'secondary.contrastText',
                        minWidth: 140,
                        boxShadow: 2,
                        borderRadius: 2
                      }}>
                        <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5, fontSize: '0.85rem', color: 'inherit' }}>
                          📌 Dept. Coordinator
                        </Typography>
                        <Typography variant="caption" sx={{ opacity: 0.9, fontSize: '0.65rem', color: 'inherit' }}>
                          {dept} - Level 5
                        </Typography>
                      </Paper>
                    ))}
                  </Box>
                </Box>
              </Box>

              {/* Escalation Path Info */}
              <Box sx={{ mt: 4, p: 2, bgcolor: 'action.hover', borderRadius: 2, textAlign: 'center' }}>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                  📈 Escalation Path
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Chip label="Dept. Coordinator" size="small" color="info" />
                  <Typography variant="h6">→</Typography>
                  <Chip label="Operations Coordinator" size="small" color="warning" />
                  <Typography variant="h6">→</Typography>
                  <Chip label="Incharge" size="small" color="warning" />
                  <Typography variant="h6">→</Typography>
                  <Chip label="Head of Placements" size="small" color="secondary" />
                  <Typography variant="h6">→</Typography>
                  <Chip label="Dean" size="small" color="primary" />
                </Box>
              </Box>
            </Paper>
          )}
        </Collapse>
      </Box>
    </Container>
  );
};

export default SupportDirectory;
