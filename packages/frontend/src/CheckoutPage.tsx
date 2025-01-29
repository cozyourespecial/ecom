import React from 'react';
import { Container, Row, Col, Card, Button, Form } from 'react-bootstrap';
import { useShoppingBag } from './ShoppingBagContext';
import { useConfig } from './ConfigContext';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe('pk_test_51QlSOBICBszEz53NhsdTLkEJevL7gEEp5yunMyMtmXt5Oya0GOpqyNesj7Kw8q2tyCygX3Rhi9EnjEK47bNbg4Te00xpa5TjvH');

const CheckoutPage: React.FC = () => {
    const { items } = useShoppingBag();
    const { config } = useConfig();

    const calculateTotal = () => {
        return items.reduce((total, item) => total + item.price * item.quantity, 0).toFixed(2);
    };

    const { protocol, host } = window.location;
    const successUrl = `${protocol}//${host}/#/success`;
    const cancelUrl = `${protocol}//${host}/#/checkout`;

    const handleCheckout = async () => {
        if (!config) return;
        
        try {
            const response = await fetch(`${config.apiGatewayUrl}/create-checkout-session`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    items,
                    successUrl,
                    cancelUrl,
                }),
            });
            const session = await response.json();
            const stripe = await stripePromise;
            stripe?.redirectToCheckout({ sessionId: session.id });
        } catch (error) {
            console.error('Error during checkout:', error);
        }
    };

    if (!config) {
        return (
            <Container className="mt-5">
                <Row className="justify-content-center">
                    <Col xs={12} md={8} lg={6}>
                        <Card className="shadow-lg">
                            <Card.Body>
                                <div className="text-center">Loading...</div>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Container>
        );
    }

    return (
        <Elements stripe={stripePromise}>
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
        </Elements>
    );
};

export default CheckoutPage;
