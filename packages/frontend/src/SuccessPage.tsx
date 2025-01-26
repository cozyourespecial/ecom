import React, { useEffect } from 'react';
import { useShoppingBag } from './ShoppingBagContext';
import { Container, Row, Col } from 'react-bootstrap';

const SuccessPage: React.FC = () => {
    const { setItems, setBagId } = useShoppingBag();

    useEffect(() => {
        // Clear the shopping bag context
        setItems([]);
        setBagId(null);
    }, [setItems, setBagId]);

    return (
        <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
            <Row>
                <Col>
                    <h1 className="text-center">Thank You for Your Order!</h1>
                    <p className="text-center">Your order has been successfully placed. We appreciate your business!</p>
                </Col>
            </Row>
        </Container>
    );
};

export default SuccessPage;
