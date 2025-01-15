import React from 'react';
import { Link } from 'react-router-dom';

const ProductPage: React.FC = () => {
    return (
        <div className="product-page">
            <h1>Mugs and Drinkware</h1>
            <div className="products">
                <div className="product">
                    <Link to="/products/mug1">
                        <img src="/images/mug1.jpg" alt="Mug 1" />
                        <h2>Classic Mug</h2>
                        <p>$10.00</p>
                    </Link>
                </div>
                <div className="product">
                    <Link to="/products/drinkware1">
                        <img src="/images/drinkware1.jpg" alt="Drinkware 1" />
                        <h2>Stylish Drinkware</h2>
                        <p>$15.00</p>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ProductPage;
