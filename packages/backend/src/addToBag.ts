import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';

interface Product {
    id: string;
    name: string;
    price: number;
    quantity: number;
}

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {
        const body = JSON.parse(event.body || '{}');
        const { id, name, price, quantity } = body;

        if (!id || !name || !price || !quantity) {
            return {
                statusCode: 400,
                body: JSON.stringify({ message: 'Missing product information' }),
            };
        }

        // Simulate adding the product to the bag (e.g., database operation)
        const product: Product = { id, name, price, quantity };
        console.log('Product added to bag:', product);

        return {
            statusCode: 200,
            body: JSON.stringify({ message: 'Product added to bag successfully', product }),
        };
    } catch (error) {
        console.error('Error adding product to bag:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({ message: 'Internal server error' }),
        };
    }
};
