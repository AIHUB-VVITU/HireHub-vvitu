import { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  Paper,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material';
import { Add, CheckCircle, Cancel } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentService } from '../../services/documentService';
import DocumentCard from '../../components/documents/DocumentCard';
import DocumentUpload from '../../components/documents/DocumentUpload';
import DocumentPreview from '../../components/documents/DocumentPreview';
import Loading from '../../components/common/Loading';
import EmptyState from '../../components/common/EmptyState';
import toast from 'react-hot-toast';

const DocumentLibrary = () => {
  const queryClient = useQueryClient();
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [previewDocument, setPreviewDocument] = useState(null);

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['documents'],
    queryFn: documentService.getMyDocuments
  });

  const uploadMutation = useMutation({
    mutationFn: documentService.uploadDocument,
    onSuccess: () => {
      queryClient.invalidateQueries(['documents']);
      toast.success('Document uploaded successfully');
      setUploadDialogOpen(false);
    },
    onError: () => {
      toast.error('Failed to upload document');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: documentService.deleteDocument,
    onSuccess: () => {
      queryClient.invalidateQueries(['documents']);
      toast.success('Document deleted');
    },
    onError: () => {
      toast.error('Failed to delete document');
    }
  });

  const requiredDocuments = [
    { name: 'Resume', key: 'Resume' },
    { name: '10th Marksheet', key: '10th Marksheet' },
    { name: '12th Marksheet', key: '12th Marksheet' },
    { name: 'Graduation Marksheet', key: 'Graduation Marksheet' },
    { name: 'Aadhar Card', key: 'Aadhar Card' }
  ];

  const getDocumentStatus = (docKey) => {
    const exists = documents.some(d => d.documentType === docKey);
    return exists
      ? { icon: <CheckCircle color="success" />, text: 'Uploaded' }
      : { icon: <Cancel color="error" />, text: 'Not Uploaded' };
  };

  const handleDownload = async (document) => {
    try {
      const res = await documentService.downloadDocument(document.id);
      const blob = await res.blob();

      const url = window.URL.createObjectURL(blob);
      const a = window.document.createElement('a');

      a.href = url;
      a.download = document.name;

      window.document.body.appendChild(a);
      a.click();

      a.remove();
      window.URL.revokeObjectURL(url);

      toast.success('Download started');
    } catch (err) {
        console.error(err);
        toast.error('Failed to download document');
    }
  };




  if (isLoading) return <Loading />;

  return (
    <Box>
      {/* HEADER */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Document Library
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setUploadDialogOpen(true)}
        >
          Upload Document
        </Button>
      </Box>

      {/* REQUIRED DOCUMENTS */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
          Required Documents
        </Typography>
        <Alert severity="info" sx={{ mb: 2 }}>
          Upload all required documents before applying to drives
        </Alert>
        <List>
          {requiredDocuments.map((doc) => {
            const status = getDocumentStatus(doc.key);
            return (
              <ListItem key={doc.key}>
                <ListItemIcon>{status.icon}</ListItemIcon>
                <ListItemText
                  primary={doc.name}
                  secondary={status.text}
                />
              </ListItem>
            );
          })}
        </List>
      </Paper>

      {/* DOCUMENT GRID */}
      {documents.length === 0 ? (
        <EmptyState
          title="No Documents Found"
          message="Upload your first document to get started"
        />
      ) : (
        <Grid container spacing={3}>
          {documents.map((doc) => (
            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={doc.id}>
              <DocumentCard
                document={doc}
                onView={(doc) => setPreviewDocument(doc)}
                onDownload={handleDownload}
                onDelete={deleteMutation.mutate}
              />
            </Grid>
          ))}
        </Grid>
      )}

      {/* DIALOGS */}
      <DocumentUpload
        open={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
        onUpload={uploadMutation.mutate}
        isLoading={uploadMutation.isPending}
      />

      <DocumentPreview
        open={!!previewDocument}
        onClose={() => setPreviewDocument(null)}
        document={previewDocument}
      />
    </Box>
  );
};

export default DocumentLibrary;
