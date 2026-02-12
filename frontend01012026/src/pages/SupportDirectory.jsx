import React, { useState, useEffect, useRef } from 'react';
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

// Mermaid Chart Component
const MermaidChart = () => {
  const chartRef = useRef(null);
  const [chartLoaded, setChartLoaded] = useState(false);

  useEffect(() => {
    let script;
    
    const loadAndRenderMermaid = async () => {
      // Check if mermaid is already loaded
      if (window.mermaid) {
        renderChart();
        return;
      }

      // Load mermaid script
      script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js';
      script.async = true;
      
      script.onload = () => {
        setChartLoaded(true);
        renderChart();
      };
      
      script.onerror = () => {
        console.error('Failed to load Mermaid');
        if (chartRef.current) {
          chartRef.current.innerHTML = '<p style="color: gray; text-align: center;">Chart could not be loaded</p>';
        }
      };
      
      document.body.appendChild(script);
    };

    const renderChart = () => {
      if (!chartRef.current || !window.mermaid) return;

      // Create a unique ID for this chart instance
      const chartId = 'mermaid-chart-' + Date.now();
      
      // Create div with mermaid class and content
      chartRef.current.innerHTML = `<div class="mermaid" id="${chartId}">${chartDefinition}</div>`;
      
      // Initialize mermaid with config
      window.mermaid.initialize({ 
        startOnLoad: true,
        theme: 'default',
        securityLevel: 'loose',
        flowchart: { 
          useMaxWidth: true,
          htmlLabels: true,
          curve: 'basis'
        }
      });
      
      // Run mermaid on the specific element
      window.mermaid.run({
        querySelector: `#${chartId}`
      }).catch(err => {
        console.error('Mermaid render error:', err);
      });
    };

    loadAndRenderMermaid();

    return () => {
      // Cleanup: remove script if component unmounts
      if (script && script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  const chartDefinition = `
    graph TD
      A["👔 Director<br/>Training & Placement Officer<br/>Overall supervision & policy"]
      
      A --> B["🎓 Department HOD<br/>Academic Head<br/>Eligibility & department coordination"]
      A --> C["📋 Placement Coordinator<br/>Drive Management<br/>Scheduling & registration"]
      
      C --> D["👤 Student Coordinators<br/>Peer Support<br/>Resume help & resources"]
      
      B --> E["Students<br/>Final Year"]
      C --> E
      D --> E
      
      style A fill:#ff6b6b,stroke:#c92a2a,color:#fff
      style B fill:#fab005,stroke:#f08c00,color:#fff
      style C fill:#1971c2,stroke:#1864ab,color:#fff
      style D fill:#37b24d,stroke:#2b8a3e,color:#fff
      style E fill:#868e96,stroke:#495057,color:#fff
  `;

  return (
    <Box 
      ref={chartRef} 
      sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center',
        minHeight: 300,
        '& svg': {
          maxWidth: '100%',
          height: 'auto'
        }
      }}
    />
  );
};

const SupportDirectory = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIssue, setSelectedIssue] = useState('all');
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
          <strong>Quick Tip:</strong> Check the organizational chart below to understand who can help with your query!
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

      {/* Contact Cards Section */}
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

      {/* Organizational Chart Section - Mermaid */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600 }}>
          <Business />
          Placement Cell Organizational Chart
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Understanding the hierarchy helps you reach the right person faster
        </Typography>
        <MermaidChart />
      </Paper>
    </Container>
  );
};

export default SupportDirectory;
