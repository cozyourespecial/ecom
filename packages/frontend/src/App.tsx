import { useState, type FC, type ReactElement } from 'react'
import Container from 'react-bootstrap/Container';
import Navbar from 'react-bootstrap/Navbar';
import Nav from 'react-bootstrap/Nav';
import Form from 'react-bootstrap/Form';
import Badge from 'react-bootstrap/Badge';
import Card from 'react-bootstrap/Card';
import Button from 'react-bootstrap/Button';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './index.css'
import ProductPage from './ProductPage'
import ProductDetailsPage from './ProductDetailsPage';
import BagPage from './BagPage';
import CheckoutPage from './CheckoutPage';
import SuccessPage from './SuccessPage';
import LoginPage from './LoginPage';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { useShoppingBag } from './ShoppingBagContext';
import { LoggedInUserProvider, useLoggedInUser } from './LoggedInUserContext';
import { LinkContainer } from 'react-router-bootstrap'

const App: FC = (): ReactElement => {
  const [count, setCount] = useState(0)
  const [search, setSearch] = useState('')
  const { items } = useShoppingBag();
  const { username } = useLoggedInUser();

  const totalQuantity = items.reduce((total, item) => total + item.quantity, 0);

  const categories = [
    'T-Shirts & Apparel',
    'Mugs & Drinkware',
    'Mobile Phone Cases',
    'Wall Art & Prints',
    'Customised Jewellery',
    'Photo Gifts',
    'Home Décor',
    'Stationery',
    'Keyrings',
    'Canvas Prints',
    'Cushions & Pillows',
    'Personalised Signs'
  ]

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Searching for:', search)
  }

  return (
    <Router>
      <div className="main-container">
        <Navbar expand="lg" className="navbar-transparent position-relative">
          <Container fluid>
            <LinkContainer to="/home"><Navbar.Brand className="me-4">CozYoureSpecial.com</Navbar.Brand></LinkContainer>
            <Navbar.Toggle aria-controls="basic-navbar-nav" />
            <Navbar.Collapse id="basic-navbar-nav">
              <Nav className="me-auto">
                <LinkContainer to="/home"><Nav.Link>Home</Nav.Link></LinkContainer>
                <LinkContainer to="/about"><Nav.Link>About</Nav.Link></LinkContainer>
              </Nav>
              <Form className="d-flex flex-grow-1" onSubmit={handleSearch}>
                <div className="d-flex w-100">
                  <Form.Control
                    type="search"
                    placeholder="Search for personalised gifts..."
                    className="me-2"
                    aria-label="Search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                      backgroundColor: 'white',
                      color: '#333',
                      border: '1px solid rgba(255,255,255,0.3)',
                      '::placeholder': { color: 'rgba(0,0,0,0.5)' }
                    }}
                  />
                  <Button variant="outline-light" type="submit">Search</Button>
                </div>
              </Form>
              <Nav className="ms-3">
                <LinkContainer to="/bag"><Nav.Link>
                  <span style={{ display: 'inline-block', position: 'relative', padding: '0 6px' }}>
                    <i className="fa-solid fa-bag-shopping"></i>
                    {totalQuantity > 0 && (
                      <Badge bg="danger" pill style={{ position: 'absolute', top: '-8px', right: '-5px', fontSize: '0.75em', minWidth: '16px' }}>
                        {totalQuantity}
                      </Badge>
                    )}
                  </span>
                </Nav.Link></LinkContainer>
              </Nav>
              <Nav className="ms-auto">
                <LinkContainer to={username === 'Guest' ? '/login' : '/user'}><Nav.Link style={{ display: 'flex', alignItems: 'center' }}>
                  <i className="fa-solid fa-user me-2"></i> {username}
                </Nav.Link></LinkContainer>
              </Nav>
            </Navbar.Collapse>
          </Container>
        </Navbar>

        <Navbar expand="lg" className="navbar-transparent mb-4">
          <Container fluid>
            <Navbar.Toggle aria-controls="category-navbar" className="ms-auto d-lg-none text-white">
              Gift Categories
            </Navbar.Toggle>
            <Navbar.Collapse id="category-navbar">
              <Nav className="mx-auto">
                {categories.map((category) => (
                  <LinkContainer key={category} to={`${category.toLowerCase().replace(/\s+&\s+|\s+/g, '-')}`}><Nav.Link className="px-3">
                    {category}
                  </Nav.Link></LinkContainer>
                ))}
              </Nav>
            </Navbar.Collapse>
          </Container>
        </Navbar>

        <Container fluid className="content-container">
            <Routes>
              <Route path="/" element={
                <Row className="justify-content-center">
                  <Col xs={12} md={8} lg={6}>
                    <Card className="shadow-lg text-white border-0" style={{ backdropFilter: 'blur(10px)', backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>
                      <Card.Header className="bg-transparent border-bottom border-secondary" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}>Welcome to CozYoureSpecial.com</Card.Header>
                      <Card.Body>
                        <Card.Title className="mb-4" style={{ color: 'white', fontSize: '4rem' }}>Make Your Gift Truly Special</Card.Title>
                        <Card.Text>
                          Create unique, personalised gifts that show how much you care. 
                          Because you're special, every gift should be too!
                        </Card.Text>
                        <Button 
                          variant="primary" 
                          onClick={() => setCount((count) => count + 1)}
                          className="px-4"
                        >
                          Start Customising
                        </Button>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              } />
              <Route path="/home" element={<Navigate to="/" />} />
              <Route path="/products" element={
                <Row className="justify-content-center mt-5">
                  <Col xs={12}>
                    <ProductPage />
                  </Col>
                </Row>
              } />
              <Route path="/mugs-drinkware" element={
                <Row className="justify-content-center mt-5">
                  <Col xs={12}>
                    <ProductPage />
                  </Col>
                </Row>
              } />
              <Route path="/products/:productId" element={<ProductDetailsPage />} />
              <Route path="/bag" element={<BagPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/success" element={<SuccessPage />} />
              <Route path="/login" element={<LoginPage />} />
            </Routes>
        </Container>
      </div>
    </Router>
  );
};

export default App;
