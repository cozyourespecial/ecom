import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useShoppingBag } from './ShoppingBagContext';
import { useConfig } from './ConfigContext';
import { Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

interface Product {
    id: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
}

const BagPage: React.FC = () => {
    const { bagId } = useShoppingBag();
    const { config } = useConfig();
    const [productLines, setProductLines] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const handleCheckout = () => {
        navigate('/checkout');
    };

    const handleQuantityChange = (lineId: string, quantity: number) => {
        const updatedProductLines = productLines.map(line => {
            if (line.lineId === lineId) {
                return { ...line, product: { ...line.product, quantity } };
            }
            return line;
        });
        setProductLines(updatedProductLines);
    };

    useEffect(() => {
        const fetchBagItems = async () => {
            if (!bagId || !config) return;
            try {
                const response = await axios.get(`${config.apiGatewayUrl}/getBag`, {
                    params: { bagId }
                });
                setProductLines(response.data.bag.productLines || []);
            } catch (error) {
                console.error('Error fetching bag:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchBagItems();
    }, [bagId, config]);

    const calculateTotal = () => {
        return productLines.reduce((total, line) => total + line.product.price * line.product.quantity, 0).toFixed(2);
    };

    const getProductImage = (productId: string) => {
        const imageMap: { [key: string]: string } = {
            'mug1': '/images/mug1.jpg',
            'mug2': '/images/mug2.jpg',
            // Add more mappings as needed
        };
        return imageMap[productId] || '/images/default.jpg';
    };

    if (!config || loading) {
        return <div>Loading...</div>;
    }

    return (
        <div className="bag-page" style={{ margin: '20px' }}>
            <h1 style={{ color: 'white', display: 'flex', alignItems: 'center' }}>
                <i className="fa-solid fa-bag-shopping" style={{ marginRight: '10px' }}></i> Your Bag
            </h1>
            <Card className="mb-3">
                <Card.Body>
                    <div className="bag-items">
                        {productLines.map(line => (
                            <div key={line.lineId} className="bag-item" style={{ display: 'flex', marginBottom: '10px' }}>
                                <img src={getProductImage(line.product.id)} alt={line.product.name} style={{ width: '150px', height: '150px', objectFit: 'cover', marginRight: '10px' }} />
                                <div>
                                    <h2>{line.product.name}</h2>
                                    <p>Price: ${line.product.price.toFixed(2)}</p>
                                    <div style={{ display: 'flex', alignItems: 'center' }}>
                                        <label htmlFor={`quantity-${line.lineId}`} style={{ marginRight: '10px' }}>Quantity:</label>
                                        <input
                                            type="number"
                                            id={`quantity-${line.lineId}`}
                                            value={line.product.quantity}
                                            min="1"
                                            style={{ width: '60px', marginRight: '10px' }}
                                            onChange={(e) => handleQuantityChange(line.lineId, parseInt(e.target.value, 10))}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card.Body>
            </Card>
            <Card className="mb-3" style={{ textAlign: 'right' }}>
                <Card.Body>
                    <h2>Total: ${calculateTotal()}</h2>
                    <Button variant="primary" onClick={handleCheckout}>Proceed to Checkout</Button>
                </Card.Body>
            </Card>
        </div>
    );
};

export default BagPage;
