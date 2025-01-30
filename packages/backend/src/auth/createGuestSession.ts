import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';

const ddbClient = new DynamoDBClient({});
const ddbDocClient = DynamoDBDocumentClient.from(ddbClient);

const SESSION_DURATION = 24 * 60 * 60; // 24 hours in seconds

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    const sessionId = uuidv4();
    const guestId = `guest_${uuidv4()}`;
    const now = Math.floor(Date.now() / 1000);
    const expiresAt = now + SESSION_DURATION;

    // Create a new guest session in DynamoDB
    await ddbDocClient.send(new PutCommand({
      TableName: process.env.SESSIONS_TABLE,
      Item: {
        sessionId,
        userId: guestId,
        isGuest: true,
        createdAt: now,
        expiresAt,
      }
    }));

    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Credentials': true,
      },
      body: JSON.stringify({
        sessionId,
        user: {
          id: guestId,
          isGuest: true
        },
        expiresAt
      })
    };
  } catch (error) {
    console.error('Error in createGuestSession handler:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Credentials': true,
      },
      body: JSON.stringify({ message: 'Internal server error' })
    };
  }
};
