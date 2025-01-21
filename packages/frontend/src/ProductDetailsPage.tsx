import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import config from './config.json';
import { useShoppingBag } from './ShoppingBagContext';

const ProductDetailsPage: React.FC = () => {
    const { productId } = useParams<{ productId: string }>();
    const [personalMessage, setPersonalMessage] = useState('');
    const { bagId, setBagId, setItems } = useShoppingBag();
    const [loading, setLoading] = useState(false);

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setPersonalMessage(event.target.value);
    };

    const handleAddToBag = async () => {
        setLoading(true);
        try {
            const response = await axios.post(`${config.apiGatewayUrl}/addToBag`, {
                id: productId,
                name: product.name,
                price: parseFloat(product.price.replace('$', '')),
                quantity: 1, // Assuming a default quantity of 1 for simplicity
                bagId: bagId // Include bagId in the request
            });
            console.log('Product added to bag:', response.data);
            setBagId(response.data.bag.bagId); // Store bagId in context
            setItems(response.data.bag.lines.map(line => line.product)); // Update items in context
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

    if (!product) {
        return <div>Product not found</div>;
    }

    return (
        <div className="product-details" style={{ margin: '20px' }}>
            <div className="product-container">
                <div className="image-container">
                    <img className="product-image" src={product.image} alt={product.name} />
                    <div className="overlay-text">{personalMessage}</div>
                </div>
                <div className="card-container">
                    <div className="product-card">
                        <h1>{product.name}</h1>
                        <p>{product.description}</p>
                        <p>{product.price}</p>
                    </div>
                    <div className="form-card">
                        <div className="personal-message">
                            <label htmlFor="personalMessage">Personalized Message:</label>
                            <input
                                type="text"
                                id="personalMessage"
                                value={personalMessage}
                                onChange={handleInputChange}
                                placeholder="Enter your message here"
                            />
                        </div>
                        <button onClick={handleAddToBag} disabled={loading}>
                            {loading ? <i className="fas fa-spinner fa-spin"></i> : 'Add to Bag'}
                        </button>
                    </div>
                </div>
            </div>
            <style>{`
                .product-container {
                    display: flex;
                    flex-direction: row;
                    align-items: flex-start;
                    margin-left: 0;
                }
                .product-card {
                    margin-left: 0;
                    padding: 10px;
                    border: 1px solid #ccc;
                    border-radius: 8px;
                    background-color: #f9f9f9;
                }
                .form-card {
                    margin-left: 0;
                    padding: 10px;
                    border: 1px solid #ccc;
                    border-radius: 8px;
                    background-color: #f9f9f9;
                }
                .card-container {
                    display: flex;
                    flex-direction: column;
                    margin-left: 20px;
                }
                .product-image {
                    width: 300px;
                    height: auto;
                }
            `}</style>
        </div>
    );
};

export default ProductDetailsPage;
