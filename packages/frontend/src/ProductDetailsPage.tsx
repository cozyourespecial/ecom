import React, { useState } from 'react';
import { useParams } from 'react-router-dom';

const ProductDetailsPage: React.FC = () => {
    const { productId } = useParams<{ productId: string }>();
    const [personalMessage, setPersonalMessage] = useState('');

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setPersonalMessage(event.target.value);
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
        <div className="product-details">
            <h1>{product.name}</h1>
            <div className="image-container">
                <img src={product.image} alt={product.name} />
                <div className="overlay-text">{personalMessage}</div>
            </div>
            <p>{product.description}</p>
            <p>{product.price}</p>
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
            <button className="buy-button">Buy Now</button>
        </div>
    );
};

export default ProductDetailsPage;
