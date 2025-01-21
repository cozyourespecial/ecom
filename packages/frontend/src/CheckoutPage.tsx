import React from 'react';
import { Container, Row, Col, Card, Button, Form } from 'react-bootstrap';
import { useShoppingBag } from './ShoppingBagContext';

const CheckoutPage: React.FC = () => {
    const { items } = useShoppingBag();

    const calculateTotal = () => {
        return items.reduce((total, item) => total + item.price * item.quantity, 0).toFixed(2);
    };

    const handleCheckout = () => {
        // Handle checkout logic here
        console.log('Proceeding to checkout with items:', items);
    };

    return (
        <Container className="mt-5">
            <Row className="justify-content-center">
                <Col xs={12} md={8} lg={6}>
                    <Card className="shadow-lg">
                        <Card.Header className="bg-dark text-white">Checkout</Card.Header>
                        <Card.Body>
                            <h3>Your Order</h3>
                            <ul className="list-unstyled">
                                {items.map(item => (
                                    <li key={item.id} className="mb-2">
                                        {item.name} - ${item.price.toFixed(2)} x {item.quantity}
                                    </li>
                                ))}
                            </ul>
                            <h4>Total: ${calculateTotal()}</h4>
                            <Form>
                                <Form.Group className="mb-3" controlId="formName">
                                    <Form.Label>Name</Form.Label>
                                    <Form.Control type="text" placeholder="Enter your name" />
                                </Form.Group>
                                <Form.Group className="mb-3" controlId="formEmail">
                                    <Form.Label>Email address</Form.Label>
                                    <Form.Control type="email" placeholder="Enter your email" />
                                </Form.Group>
                                <Form.Group className="mb-3" controlId="formAddress">
                                    <Form.Label>Address</Form.Label>
                                    <Form.Control type="text" placeholder="Enter your address" />
                                </Form.Group>
                                <Button variant="primary" onClick={handleCheckout}>Proceed to Checkout</Button>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default CheckoutPage;
