import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import * as uuid from 'uuid';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, GetCommand } from '@aws-sdk/lib-dynamodb';

interface Bag {
    bagId: string;
    productLines: ProductLines[];
    bagVersion: number;
}

interface ProductLines {
    lineId: string;
    product: Product;
}

interface Product {
    id: string;
    name: string;
    price: number;
    quantity: number;
}

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
    try {

        const client = new DynamoDBClient({});
        const docClient = DynamoDBDocumentClient.from(client);

        const body = JSON.parse(event.body || '{}');
        let { bagId, id, name, price, quantity } = body;

        if (!id || !name || !price || !quantity) {
            return {
                statusCode: 400,
                headers: {
                    'Access-Control-Allow-Origin': '*', // Allow from all origins
                    'Access-Control-Allow-Headers': 'Content-Type',
                    'Access-Control-Allow-Methods': 'OPTIONS,POST,GET'
                },
                body: JSON.stringify({ message: 'Missing product information' }),
            };
        }

        let data: Bag = {
            bagId,
            productLines: [],
            bagVersion: 0
        }

        if (!bagId) {
            bagId = uuid.v4();
            console.log('Generated new bagId:', bagId);
        }
        // Simulate retrieving the bag
        const getBagParams = {
            TableName: 'bag',
            Key: { bagId: bagId },
            ProjectionExpression: 'bagId, productLines, bagVersion',
        };

        const result = await docClient.send(new GetCommand(getBagParams));
        data = result.Item as Bag;

        if (!data) {
            data = {
                bagId,
                productLines: [],
                bagVersion: 0
            }
        }

        // Simulate adding the product to the bag (e.g., database operation)
        const product: Product = { id, name, price, quantity };
        console.log('Product added to bag:', product);

        const existingLine = data.productLines.find(line => line.product.id === id);
        if (!existingLine) {
            data.productLines.push({ lineId: uuid.v4(), product });
        } else {
            existingLine.product.quantity += quantity;
        }

        // Increment version
        const newVersion = data.bagVersion + 1;

        const params = {
            TableName: 'bag',
            Item: { ...data, bagVersion: newVersion },
            ...(data.bagVersion > 0 && {
                ConditionExpression: 'bagVersion = :currentVersion',
                ExpressionAttributeValues: {
                    ':currentVersion': data.bagVersion
                }
            })
        };

        await docClient.send(new PutCommand(params));

        return {
            statusCode: 200,
            headers: {
                'Access-Control-Allow-Origin': '*', // Allow from all origins
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'OPTIONS,POST,GET'
            },
            body: JSON.stringify({
                message: 'Product added to bag successfully',
                bag: { ...data, version: newVersion }
            })
        };
    } catch (error) {
        console.error('Error adding product to bag:', error);
        return {
            statusCode: 500,
            headers: {
                'Access-Control-Allow-Origin': '*', // Allow from all origins
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'OPTIONS,POST,GET'
            },
            body: JSON.stringify({ message: 'Internal server error' }),
        };
    }
};
