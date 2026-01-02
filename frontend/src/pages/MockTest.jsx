import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  LinearProgress,
  Chip,
  Paper,
  Divider,
  Stack,
  Alert
} from '@mui/material';
import {
  Timer,
  CheckCircle,
  Cancel,
  EmojiEvents,
  TrendingUp,
  Assessment
} from '@mui/icons-material';
import { mockTestService } from '../services/mockTestService';
import { Loading } from '../components/common/Loading';
import toast from 'react-hot-toast';

const MockTest = () => {
  const { testId } = useParams();
  const navigate = useNavigate();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [testStarted, setTestStarted] = useState(false);
  const [testCompleted, setTestCompleted] = useState(false);
  const [result, setResult] = useState(null);

  const { data: test, isLoading } = useQuery({
    queryKey: ['mockTest', testId],
    queryFn: () => mockTestService.getTestById(testId),
    enabled: !!testId
  });

  const submitTestMutation = useMutation({
    mutationFn: (answers) => mockTestService.submitTest(testId, answers),
    onSuccess: (data) => {
      setResult(data);
      setTestCompleted(true);
      toast.success('Test submitted successfully!');
    },
    onError: () => {
      toast.error('Failed to submit test');
    }
  });

  const handleSubmitTest = useCallback(() => {
    submitTestMutation.mutate(answers);
  }, [answers, submitTestMutation]);

  // Timer countdown
  useEffect(() => {
    if (testStarted && !testCompleted && timeRemaining > 0) {
      const timer = setTimeout(() => {
        setTimeRemaining(timeRemaining - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeRemaining === 0 && testStarted && !testCompleted) {
      handleSubmitTest();
    }
  }, [timeRemaining, testStarted, testCompleted, handleSubmitTest]);

  const handleStartTest = () => {
    setTimeRemaining(test.duration * 60); // Convert minutes to seconds
    setTestStarted(true);
  };

  const handleAnswerChange = (questionId, answer) => {
    setAnswers({
      ...answers,
      [questionId]: answer
    });
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) return <Loading />;
  if (!test) return <Alert severity="error">Test not found</Alert>;

  const currentQuestion = test.questions?.[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / test.questions.length) * 100;
  const answeredCount = Object.keys(answers).length;

  // Test not started - Show instructions
  if (!testStarted) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Card>
          <CardContent>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
              {test.title}
            </Typography>
            <Divider sx={{ mb: 3 }} />

            <Stack spacing={2} sx={{ mb: 4 }}>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Chip icon={<Timer />} label={`${test.duration} minutes`} />
                <Chip label={`${test.questions.length} questions`} />
                <Chip label={test.category} color="primary" />
                <Chip label={test.difficulty} color={
                  test.difficulty === 'Beginner' ? 'success' :
                  test.difficulty === 'Advanced' ? 'error' : 'warning'
                } />
              </Box>

              <Typography variant="body1">
                {test.description}
              </Typography>
            </Stack>

            <Paper sx={{ p: 2, bgcolor: 'action.selected', mb: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>Instructions:</Typography>
              <ul>
                <li>You have {test.duration} minutes to complete this test</li>
                <li>The test contains {test.questions.length} questions</li>
                <li>Each question has only one correct answer</li>
                <li>You can navigate between questions using Next/Previous buttons</li>
                <li>The timer will start when you click "Start Test"</li>
                <li>The test will auto-submit when time expires</li>
                <li>Make sure to answer all questions before submitting</li>
              </ul>
            </Paper>

            <Button
              variant="contained"
              size="large"
              fullWidth
              onClick={handleStartTest}
              sx={{ py: 1.5 }}
            >
              Start Test
            </Button>
          </CardContent>
        </Card>
      </Container>
    );
  }

  // Test completed - Show results
  if (testCompleted && result) {
    const percentage = (result.score / result.totalQuestions) * 100;
    const passed = percentage >= 60;

    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Card>
          <CardContent>
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              {passed ? (
                <EmojiEvents sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
              ) : (
                <Assessment sx={{ fontSize: 80, color: 'error.main', mb: 2 }} />
              )}
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                {passed ? 'Congratulations!' : 'Test Complete'}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {passed ? 'You passed the test!' : 'Keep practicing to improve'}
              </Typography>
            </Box>

            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'primary.lighter' }}>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    {result.score}/{result.totalQuestions}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">Score</Typography>
                </Paper>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'success.lighter' }}>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: 'success.main' }}>
                    {percentage.toFixed(0)}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">Percentage</Typography>
                </Paper>
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'info.lighter' }}>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: 'info.main' }}>
                    {result.timeTaken}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">Time Taken</Typography>
                </Paper>
              </Grid>
            </Grid>

            <Paper sx={{ p: 2, mb: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>Performance Breakdown</Typography>
              <Stack spacing={2}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CheckCircle color="success" />
                    <Typography>Correct Answers</Typography>
                  </Box>
                  <Typography fontWeight={600}>{result.correct}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Cancel color="error" />
                    <Typography>Wrong Answers</Typography>
                  </Box>
                  <Typography fontWeight={600}>{result.wrong}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Timer color="action" />
                    <Typography>Unattempted</Typography>
                  </Box>
                  <Typography fontWeight={600}>{result.unattempted}</Typography>
                </Box>
              </Stack>
            </Paper>

            <Stack direction="row" spacing={2}>
              <Button
                variant="outlined"
                fullWidth
                onClick={() => navigate('/resources')}
              >
                Back to Resources
              </Button>
              <Button
                variant="contained"
                fullWidth
                onClick={() => window.location.reload()}
              >
                Retake Test
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    );
  }

  // Test in progress - Show questions
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header with timer and progress */}
      <Paper sx={{ p: 2, mb: 3, position: 'sticky', top: 0, zIndex: 10 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {test.title}
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Chip
              icon={<Timer />}
              label={formatTime(timeRemaining)}
              color={timeRemaining < 60 ? 'error' : timeRemaining < 300 ? 'warning' : 'primary'}
              sx={{ fontWeight: 600, fontSize: '1rem' }}
            />
            <Typography variant="body2" color="text.secondary">
              {answeredCount}/{test.questions.length} answered
            </Typography>
          </Box>
        </Box>
        <LinearProgress variant="determinate" value={progress} sx={{ height: 8, borderRadius: 4 }} />
      </Paper>

      <Grid container spacing={3}>
        {/* Question Panel */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Question {currentQuestionIndex + 1} of {test.questions.length}
              </Typography>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                {currentQuestion.question}
              </Typography>

              <FormControl component="fieldset" fullWidth>
                <RadioGroup
                  value={answers[currentQuestion.id] || ''}
                  onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                >
                  {currentQuestion.options.map((option, idx) => (
                    <Paper
                      key={idx}
                      sx={{
                        p: 2,
                        mb: 1,
                        border: 1,
                        borderColor: answers[currentQuestion.id] === option ? 'primary.main' : 'divider',
                        bgcolor: answers[currentQuestion.id] === option ? 'primary.lighter' : 'background.paper',
                        cursor: 'pointer'
                      }}
                      onClick={() => handleAnswerChange(currentQuestion.id, option)}
                    >
                      <FormControlLabel
                        value={option}
                        control={<Radio />}
                        label={option}
                        sx={{ width: '100%', m: 0 }}
                      />
                    </Paper>
                  ))}
                </RadioGroup>
              </FormControl>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                <Button
                  variant="outlined"
                  onClick={() => setCurrentQuestionIndex(currentQuestionIndex - 1)}
                  disabled={currentQuestionIndex === 0}
                >
                  Previous
                </Button>
                {currentQuestionIndex === test.questions.length - 1 ? (
                  <Button
                    variant="contained"
                    onClick={handleSubmitTest}
                    color="success"
                  >
                    Submit Test
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)}
                  >
                    Next
                  </Button>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Question Navigator */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ position: 'sticky', top: 100 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Question Navigator</Typography>
              <Grid container spacing={1}>
                {test.questions.map((q, idx) => (
                  <Grid size={{ xs: 3 }} key={q.id}>
                    <Button
                      variant={currentQuestionIndex === idx ? 'contained' : 'outlined'}
                      color={answers[q.id] ? 'success' : 'inherit'}
                      onClick={() => setCurrentQuestionIndex(idx)}
                      sx={{ width: '100%', minWidth: 0 }}
                    >
                      {idx + 1}
                    </Button>
                  </Grid>
                ))}
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Stack spacing={1}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 20, height: 20, bgcolor: 'success.main', borderRadius: 1 }} />
                  <Typography variant="body2">Answered</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 20, height: 20, border: 1, borderColor: 'divider', borderRadius: 1 }} />
                  <Typography variant="body2">Not Answered</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box sx={{ width: 20, height: 20, bgcolor: 'primary.main', borderRadius: 1 }} />
                  <Typography variant="body2">Current</Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default MockTest;
