import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useShoppingBag } from './ShoppingBagContext';
import config from './config.json';

interface Product {
    id: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
}

const BagPage: React.FC = () => {
    const { bagId } = useShoppingBag();
    const [bagItems, setBagItems] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBagItems = async () => {
            if (!bagId) return;
            try {
                const response = await axios.get(`${config.apiGatewayUrl}/getBag`, {
                    params: { bagId }
                });
                setBagItems(response.data.bag.items || []);
            } catch (error) {
                console.error('Error fetching bag:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchBagItems();
    }, [bagId]);

    const calculateTotal = () => {
        return bagItems.reduce((total, item) => total + item.price * item.quantity, 0).toFixed(2);
    };

    if (loading) {
        return <div>Loading...</div>;
    }

    return (
        <div className="bag-page" style={{ margin: '20px' }}>
            <h1>Your Bag</h1>
            <div className="bag-items">
                {bagItems.map(item => (
                    <div key={item.id} className="bag-item" style={{ display: 'flex', marginBottom: '10px' }}>
                        <img src={item.image} alt={item.name} style={{ width: '50px', height: 'auto', marginRight: '10px' }} />
                        <div>
                            <h2>{item.name}</h2>
                            <p>Price: ${item.price.toFixed(2)}</p>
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
