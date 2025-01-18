import React from 'react';

const BagPage: React.FC = () => {
    // Sample data for demonstration
    const bagItems = [
        {
            id: 'mug1',
            name: 'Classic Mug',
            price: '$10.00',
            quantity: 2,
            image: '/images/mug1.jpg'
        },
        {
            id: 'mug2',
            name: 'Travel Mug',
            price: '$15.00',
            quantity: 1,
            image: '/images/mug2.jpg'
        }
    ];

    const calculateTotal = () => {
        return bagItems.reduce((total, item) => {
            const price = parseFloat(item.price.replace('$', ''));
            return total + price * item.quantity;
        }, 0).toFixed(2);
    };

    return (
        <div className="bag-page" style={{ margin: '20px' }}>
            <h1>Your Bag</h1>
            <div className="bag-items">
                {bagItems.map(item => (
                    <div key={item.id} className="bag-item" style={{ display: 'flex', marginBottom: '10px' }}>
                        <img src={item.image} alt={item.name} style={{ width: '50px', height: 'auto', marginRight: '10px' }} />
                        <div>
                            <h2>{item.name}</h2>
                            <p>Price: {item.price}</p>
                            <p>Quantity: {item.quantity}</p>
                        </div>
                    </div>
                ))}
            </div>
            <h2>Total: ${calculateTotal()}</h2>
        </div>
    );
};

export default BagPage;
