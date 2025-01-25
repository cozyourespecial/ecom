import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from 'react-bootstrap';

const ProductPage: React.FC = () => {
    return (
        <div className="product-page">
            <h1 style={{ color: 'white', fontSize: '2.5rem' }}>Mugs and Drinkware</h1>
            <div className="products">
                <Card className="product">
                    <Link to="/products/mug1">
                        <Card.Img variant="top" src="/images/mug1.jpg" alt="Mug 1" />
                        <Card.Body>
                            <Card.Title style={{ color: 'black', fontSize: '1.5rem' }}>Classic Mug</Card.Title>
                            <Card.Text>$10.00</Card.Text>
                        </Card.Body>
                    </Link>
                </Card>
                <Card className="product">
                    <Link to="/products/drinkware1">
                        <Card.Img variant="top" src="/images/drinkware1.jpg" alt="Drinkware 1" />
                        <Card.Body>
                            <Card.Title style={{ color: 'black', fontSize: '1.5rem' }}>Stylish Drinkware</Card.Title>
                            <Card.Text>$15.00</Card.Text>
                        </Card.Body>
                    </Link>
                </Card>
            </div>
        </div>
    );
};

export default ProductPage;
