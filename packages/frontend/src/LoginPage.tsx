import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import { PublicClientApplication, InteractionRequiredAuthError } from '@azure/msal-browser';
import { useConfig } from './ConfigContext';
import { useSession } from './SessionContext';
import { useNavigate } from 'react-router-dom';

const LoginPage: React.FC = () => {
  const { config } = useConfig();
  const { login, loginWithGoogle, loginWithMicrosoft, isAuthenticated, error: sessionError } = useSession();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const msalConfig = {
    auth: {
      clientId: config?.auth.microsoftClientId ?? '',
      authority: 'https://login.microsoftonline.com/common',
      redirectUri: window.location.origin,
    }
  };

  const msalInstance = new PublicClientApplication(msalConfig);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await login(email, password);
      // Navigation will be handled by the useEffect above
    } catch (err) {
      setError('Invalid email or password');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: any) => {
    setError(null);
    try {
      await loginWithGoogle(credentialResponse);
      // Navigation will be handled by the useEffect above
    } catch (err) {
      setError('Google login failed. Please try again.');
    }
  };

  const handleGoogleError = () => {
    setError('Google login failed. Please try again.');
  };

  const handleMicrosoftLogin = async () => {
    setError(null);
    try {
      const response = await msalInstance.loginPopup({
        scopes: ['user.read'],
      });
      await loginWithMicrosoft(response);
      // Navigation will be handled by the useEffect above
    } catch (error) {
      if (error instanceof InteractionRequiredAuthError) {
        setError('Microsoft login interaction required');
      } else {
        setError('Microsoft login failed. Please try again.');
      }
    }
  };

  if (!config) {
    return null; // The ConfigProvider will show loading or error state
  }

  return (
    <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
      <Row className="w-100">
        <Col md={5} className="d-flex justify-content-center">
          <Card className="shadow-lg p-3 mb-5 bg-white rounded" style={{ width: '100%' }}>
            <Card.Body>
              <Card.Title className="mb-4">Login</Card.Title>
              {(error || sessionError) && (
                <Alert variant="danger">
                  {error || sessionError?.message}
                </Alert>
              )}
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3" controlId="formBasicEmail">
                  <Form.Label>Email address</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="Enter email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isSubmitting}
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="formBasicPassword">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isSubmitting}
                  />
                </Form.Group>

                <Button
                  variant="primary"
                  type="submit"
                  className="w-100 mb-3"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Logging in...' : 'Login'}
                </Button>

                <div className="text-center mb-3">
                  <small className="text-muted">Or continue with</small>
                </div>

                <div className="d-grid gap-2">
                  <GoogleOAuthProvider clientId={config.auth.googleClientId}>
                    <GoogleLogin
                      onSuccess={handleGoogleSuccess}
                      onError={handleGoogleError}
                      useOneTap
                    />
                  </GoogleOAuthProvider>

                  <Button 
                    variant="outline-secondary" 
                    onClick={handleMicrosoftLogin}
                    className="d-flex align-items-center justify-content-center gap-2"
                    disabled={isSubmitting}
                  >
                    <img 
                      src="https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Microsoft_logo.svg/20px-Microsoft_logo.svg.png" 
                      alt="Microsoft logo" 
                      style={{ width: '20px', height: '20px' }}
                    />
                    Continue with Microsoft
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
        <Col md={5} className="d-flex justify-content-center">
          <Card className="shadow-lg p-3 mb-5 bg-white rounded" style={{ width: '100%' }}>
            <Card.Body>
              <Card.Title className="mb-4">Register</Card.Title>
              <Form>
                <Form.Group className="mb-3" controlId="formBasicFirstName">
                  <Form.Label>First Name</Form.Label>
                  <Form.Control type="text" placeholder="Enter your first name" />
                </Form.Group>

                <Form.Group className="mb-3" controlId="formBasicLastName">
                  <Form.Label>Last Name</Form.Label>
                  <Form.Control type="text" placeholder="Enter your last name" />
                </Form.Group>

                <Form.Group className="mb-3" controlId="formBasicEmail">
                  <Form.Label>Email address</Form.Label>
                  <Form.Control type="email" placeholder="Enter email" />
                </Form.Group>

                <Form.Group className="mb-3" controlId="formBasicPassword">
                  <Form.Label>Password</Form.Label>
                  <Form.Control type="password" placeholder="Password" />
                </Form.Group>

                <Form.Group className="mb-3" controlId="formBasicConfirmPassword">
                  <Form.Label>Confirm Password</Form.Label>
                  <Form.Control type="password" placeholder="Confirm Password" />
                </Form.Group>

                <Button variant="success" type="submit">
                  Register
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default LoginPage;
