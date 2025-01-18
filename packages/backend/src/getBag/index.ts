import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';

interface Product {
    id: string;
    name: string;
    price: number;
    quantity: number;
}

// Sample data to simulate a bag
const bag: Product[] = [
    { id: 'mug1', name: 'Classic Mug', price: 10, quantity: 2 },
    { id: 'drinkware1', name: 'Stylish Drinkware', price: 15, quantity: 1 },
];

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        // Simulate retrieving the bag
        return {
            statusCode: 200,
            body: JSON.stringify({ bag }),
        };
    } catch (error) {
        console.error('Error retrieving bag:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({ message: 'Internal server error' }),
        };
    }
};
