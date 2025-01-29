import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useConfig } from './ConfigContext';
import { useShoppingBag } from './ShoppingBagContext';
import { Card, Button } from 'react-bootstrap';

const ProductDetailsPage: React.FC = () => {
    const { productId } = useParams<{ productId: string }>();
    const [personalMessage, setPersonalMessage] = useState('');
    const { bagId, setBagId, setItems } = useShoppingBag();
    const { config } = useConfig();
    const [loading, setLoading] = useState(false);

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setPersonalMessage(event.target.value);
    };

    const handleAddToBag = async () => {
        if (!config) return;
        
        setLoading(true);
        try {
            const response = await axios.post(`${config.apiGatewayUrl}/addToBag`, {
                id: productId,
                name: product.name,
                price: parseFloat(product.price.replace('$', '')),
                quantity: 1, // Assuming a default quantity of 1 for simplicity
                bagId: bagId, // Include bagId in the request
                personalMessage: personalMessage // Include personal message in the request
            });
            console.log('Product added to bag:', response.data);
            setBagId(response.data.bag.bagId); // Store bagId in context
            setItems(response.data.bag.productLines.map(line => line.product)); // Update items in context
        } catch (error) {
            console.error('Error adding product to bag:', error);
        } finally {
            setLoading(false);
        }
    };

    // Sample data for demonstration
    const productData = {
        'mug1': {
            name: 'Classic Mug',
            price: '$10.00',
            description: 'A classic mug for your favorite beverages.',
            image: '/images/mug1.jpg'
        }
    };

    const product = productData[productId];

    if (!config) {
        return (
            <div className="product-details" style={{ margin: '20px' }}>
                <Card className="shadow-lg">
                    <Card.Body>
                        <div className="text-center">Loading...</div>
                    </Card.Body>
                </Card>
            </div>
        );
    }

    if (!product) {
        return <div>Product not found</div>;
    }

    return (
        <div className="product-details" style={{ margin: '20px' }}>
            <h1 style={{ color: 'white', textAlign: 'center', marginBottom: '20px' }}>{product.name}</h1>
            <Card className="product-container" style={{ display: 'flex', flexDirection: 'row' }}>
                <div style={{ position: 'relative', width: '50%' }}>
                    <Card.Img variant="top" src={product.image} alt={product.name} style={{ width: '100%' }} />
                    <div className="overlay-text" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'white', textAlign: 'center', backgroundColor: 'rgba(0, 0, 0, 0.5)', padding: '10px', borderRadius: '5px' }}>
                        {personalMessage}
                    </div>
                </div>
                <Card.Body style={{ width: '50%' }}>
                    <Card.Text>{product.description}</Card.Text>
                    <Card.Text>Price: {product.price}</Card.Text>
                    <div className="personal-message" style={{ marginBottom: '20px' }}>
                        <label htmlFor="personalMessage">Personalized Message:</label>
                        <textarea
                            id="personalMessage"
                            value={personalMessage}
                            onChange={handleInputChange}
                            placeholder="Enter your message here"
                            rows={4}
                            style={{ width: '100%' }}
                        />
                    </div>
                    <Button onClick={handleAddToBag} disabled={loading}>
                        {loading ? 'Adding...' : 'Add to Bag'}
                    </Button>
                </Card.Body>
            </Card>
        </div>
    );
};

export default ProductDetailsPage;
